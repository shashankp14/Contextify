# SCHEMA.md

## 1. PostgreSQL Database Tables (Supabase)

### Table: `public.projects`
Stores each user's raw idea, LLM-generated intake options, and confirmed Step 1 specification.

```sql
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
```

## 2. Canonical TypeScript / Zod Contracts (`src/lib/schemas/intake.ts`)

```typescript
import { z } from "zod";

export const QuestionIdEnum = z.enum([
  "coding_agent",
  "tech_stack",
  "auth_and_roles",
  "database_and_payments",
  "visual_vibe",
]);

export const QuestionOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
  tag: z.string(),
});

export const Step1QuestionSchema = z.object({
  id: QuestionIdEnum,
  question: z.string(),
  whyItMatters: z.string(),
  options: z.array(QuestionOptionSchema).min(3).max(4),
  recommendedDefault: z.string(),
  allowCustomInput: z.boolean(),
});

export const Step1IntakeResponseSchema = z.object({
  appName: z.string(),
  summary: z.string(),
  proposedScope: z.object({
    mvpFeatures: z.array(z.string()).length(3),
    nonGoals: z.array(z.string()).length(3),
  }),
  questions: z.array(Step1QuestionSchema).length(5),
});

export type Step1IntakeResponse = z.infer<typeof Step1IntakeResponseSchema>;
```
