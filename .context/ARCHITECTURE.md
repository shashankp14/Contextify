# ARCHITECTURE.md

## Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript strict mode)
- **Styling & UI:** Tailwind CSS v4 + Shadcn UI + `lucide-react`
- **Database & Auth:** Supabase (`@supabase/ssr`, PostgreSQL with RLS)
- **LLM Integration:** OpenAI SDK (`gpt-4o-mini` / `gpt-4o` with `zodResponseFormat`) or Gemini Structured Outputs
- **Validation:** `zod` (shared between frontend forms and backend API routes)

## Folder Structure
```text
src/
├── app/
│   ├── (auth)/login/page.tsx          # Email + Google sign-in page
│   ├── auth/callback/route.ts         # Supabase OAuth callback
│   ├── dashboard/
│   │   ├── page.tsx                   # Saved projects list
│   │   ├── new/page.tsx               # Step 1 Idea Input -> Interactive Intake UI
│   │   └── projects/[id]/page.tsx     # Saved Project Spec summary (Step 2 handoff)
│   └── api/
│       ├── intake/route.ts            # POST: raw idea -> LLM structured questions
│       └── projects/route.ts          # POST: save confirmed Step 1 spec to DB
├── components/
│   ├── ui/                            # Shadcn primitives
│   └── intake/
│       ├── IdeaInputForm.tsx          # Raw prompt textarea + example chips
│       ├── ScopeEditor.tsx            # Editable 3 MVP features + 3 Non-Goals
│       └── QuestionCardDeck.tsx       # 5 multiple-choice cards with defaults
└── lib/
    ├── supabase/
    │   ├── client.ts                  # Browser Supabase client
    │   └── server.ts                  # Server Component / Route Handler client
    ├── schemas/
    │   └── intake.ts                  # Canonical Zod schemas & TypeScript types
    └── llm/
        └── intake-generator.ts        # System prompt + Structured Output LLM call
```

## Architectural Boundaries
1. **Single Schema Source of Truth:** Define `Step1IntakeResponseSchema` and `ConfirmedProjectSpecSchema` once in `src/lib/schemas/intake.ts` and import everywhere.
2. **Server-Only LLM Calls:** All LLM SDK calls live strictly in `src/lib/llm/intake-generator.ts`.
3. **Protected Routes:** Middleware (`src/middleware.ts`) protects `/dashboard/*` and `/api/*`, redirecting unauthenticated users to `/login`.
