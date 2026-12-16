# AGENTS.md

## Project Overview
- **App:** Contextify Studio turns confirmed project ideas into the V2 manifest in src/lib/sequence/order.ts and companion files.
- **Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS, Shadcn UI, Supabase (Auth + PostgreSQL), free-provider router, JSZip.
- **Current Phase:** Backend for Steps 1 and 2. See BACKEND.md for current API contracts and deployment.

## Commands (Run Before Finishing Any Task)
- **Install:** `npm install`
- **Dev server:** `npm run dev`
- **Typecheck:** `npx tsc --noEmit`
- **Lint:** `npm run lint`
- **Build:** `npm run build`

## Context Map (Read On Demand — Do Not Guess)
- `.context/PRD.md` — Step 1 user flow, MVP features, and strict Non-Goals.
- `.context/ARCHITECTURE.md` — Folder structure, API route contracts, and LLM orchestration rules.
- `.context/SCHEMA.md` — Supabase database tables, RLS policies, and `Step1IntakeResponse` JSON schema.
- `.context/DESIGN_SYSTEM.md` — Color palette, typography, and Shadcn UI component rules.
- `.context/PLAN.md` — Sequential build checklist for Step 1.

## Hard Rules (Never Violate)
1. **Scope:** Maintain the authenticated intake and generation backend. Preserve the existing Scenic frontend. Never use paid fallback models.
2. **Database:** Never invent table or column names; strictly follow `.context/SCHEMA.md`.
3. **Structured Outputs:** All LLM calls in `/api/intake` MUST enforce strict JSON Schema validation—never parse raw unstructured markdown.
4. **Execution:** Complete one phase at a time from `.context/PLAN.md`, run `npx tsc --noEmit` and `npm run build`, and fix all errors before stopping.
5. **Secrets:** Never expose `OPENAI_API_KEY`, `GEMINI_API_KEY`, or `SUPABASE_SERVICE_ROLE_KEY` in client components.
