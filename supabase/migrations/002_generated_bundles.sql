create table public.generated_bundles (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  blueprint jsonb not null,                        -- ProjectBlueprint JSON
  files jsonb not null default '{}'::jsonb,        -- Record<string, string> e.g. { "AGENTS.md": "...", ".context/PRD.md": "..." }
  kickoff_prompt text not null,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(project_id)
);

alter table public.generated_bundles enable row level security;

create policy "Users can view own bundles"
  on public.generated_bundles for select using (auth.uid() = user_id);

create policy "Users can insert own bundles"
  on public.generated_bundles for insert with check (auth.uid() = user_id);

create policy "Users can update own bundles"
  on public.generated_bundles for update using (auth.uid() = user_id);

-- A bundle must reference a project owned by the same user even via direct REST writes.
alter table public.projects add unique(id,user_id);
alter table public.generated_bundles add foreign key(project_id,user_id)
  references public.projects(id,user_id) on delete cascade;
alter table public.generated_bundles add check(version > 0);

create function public.save_context_bundle(
  p_project uuid, p_expected integer, p_blueprint jsonb, p_files jsonb
) returns integer language plpgsql security invoker set search_path = '' as $$
declare
  owner_id uuid := auth.uid();
  next_version integer;
begin
  perform 1 from public.projects where id=p_project and user_id=owner_id
    and status in ('spec_confirmed','generated') for update;
  if not found then return 0; end if;
  if p_expected=0 then
    insert into public.generated_bundles(project_id,user_id,blueprint,files,kickoff_prompt)
    values(p_project,owner_id,p_blueprint,p_files,p_files->>'KICKOFF_PROMPT.txt')
    on conflict(project_id) do nothing returning version into next_version;
  else
    update public.generated_bundles set blueprint=p_blueprint,files=p_files,
      kickoff_prompt=p_files->>'KICKOFF_PROMPT.txt',version=version+1,updated_at=now()
      where project_id=p_project and user_id=owner_id and version=p_expected
      returning version into next_version;
  end if;
  if next_version is null then return 0; end if;
  update public.projects set status='generated', updated_at=now() where id=p_project and user_id=owner_id;
  return next_version;
end $$;
revoke all on function public.save_context_bundle(uuid,integer,jsonb,jsonb) from public;
grant execute on function public.save_context_bundle(uuid,integer,jsonb,jsonb) to authenticated;
grant select,insert,update on public.generated_bundles to authenticated;
grant select,insert,update,delete on public.projects to authenticated;

-- Fixed UTC minute buckets. Only the caller's own quota can be consumed.
create schema if not exists contextify_private;
create table contextify_private.ai_limits(
  user_id uuid references auth.users(id) on delete cascade,
  operation text, bucket bigint not null, used integer not null,
  primary key(user_id,operation)
);
revoke all on contextify_private.ai_limits from public, anon, authenticated;
create function public.reserve_ai(p_operation text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  period bigint := floor(extract(epoch from now())/60);
  ceiling integer := case p_operation when 'intake' then 5 when 'generate' then 2 else 0 end;
begin
  if uid is null or ceiling=0 then return false; end if;
  insert into contextify_private.ai_limits as l values(uid,p_operation,period,1)
  on conflict(user_id,operation) do update set bucket=period,
    used=case when l.bucket=period then l.used+1 else 1 end
    where l.bucket<>period or l.used<ceiling;
  return found;
end $$;
revoke all on function public.reserve_ai(text) from public;
grant execute on function public.reserve_ai(text) to authenticated;
