# PLAN.md — Step 1 Implementation Checklist

Execute phases sequentially. Run `npx tsc --noEmit` and `npm run build` after each phase.

## Phase 1: Project Scaffolding & Supabase Auth
- [x] Initialize Next.js 15 + TypeScript + Tailwind + Shadcn UI (`button`, `card`, `input`, `textarea`, `badge`, `skeleton`).
- [x] Create `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, and `src/middleware.ts` to protect `/dashboard/*`.
- [x] Build `/login` page with Email/Password + Google OAuth and `/auth/callback` route.
- [x] Create Supabase migration SQL file (`supabase/migrations/001_projects.sql`) matching `.context/SCHEMA.md`.

## Phase 2: Canonical Schemas & Step 1 LLM Intake API
- [x] Create `src/lib/schemas/intake.ts` with `Step1IntakeResponseSchema` and `ConfirmedProjectSpecSchema`.
- [x] Create `src/lib/llm/intake-generator.ts` using the Step 1 system prompt and strict JSON Schema structured output.
- [x] Build `POST /api/intake` route handler with auth check, Zod input validation, and structured LLM response.

## Phase 3: Step 1 Interactive Intake UI (`/dashboard/new`)
- [ ] Build `IdeaInputForm.tsx` with textarea, 3 clickable sample idea chips, and loading skeleton state.
- [ ] Build `ScopeEditor.tsx` allowing users to edit `appName`, `summary`, the 3 `mvpFeatures`, and the 3 `nonGoals`.
- [ ] Build `QuestionCardDeck.tsx` rendering the 5 multiple-choice cards with `recommendedDefault` pre-selected and optional custom text input where `allowCustomInput === true`.

## Phase 4: Persist Confirmed Spec & Dashboard Handoff
- [x] Build `POST /api/projects` to validate and insert the confirmed Step 1 spec into `public.projects`.
- [ ] Build `/dashboard` (list of user's projects) and `/dashboard/projects/[id]` (displays locked Step 1 spec with a placeholder CTA button for Step 2 Context File Generation).
- [ ] Run final `npx tsc --noEmit` and `npm run build` verification.
