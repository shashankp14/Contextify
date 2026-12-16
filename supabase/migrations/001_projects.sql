create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  app_name text not null,
  raw_idea text not null,
  summary text not null,
  mvp_features jsonb not null default '[]'::jsonb,       -- string[]
  non_goals jsonb not null default '[]'::jsonb,          -- string[]
  intake_questions jsonb not null default '[]'::jsonb,   -- Step1Question[]
  selected_answers jsonb not null default '{}'::jsonb,   -- Record<QuestionId, string>
  status text not null default 'spec_confirmed' check (status in ('draft', 'spec_confirmed', 'generated')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

create policy "Users can view own projects"
  on public.projects for select using (auth.uid() = user_id);

create policy "Users can insert own projects"
  on public.projects for insert with check (auth.uid() = user_id);

create policy "Users can update own projects"
  on public.projects for update using (auth.uid() = user_id);

create policy "Users can delete own projects"
  on public.projects for delete using (auth.uid() = user_id);
