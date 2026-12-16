# PRD.md — Step 1: Idea Intake & Clarifying Engine

## Product Goal
Enable a user to log into our web platform, enter a raw app idea in plain English, and receive an intelligent, structured 5-question clarification card deck with smart pre-selected defaults—saving the confirmed project spec to the database ready for Step 2 context file generation.

## Target User Flow (Step 1)
1. **Landing & Auth:** User signs up / logs in via Email or Google OAuth (Supabase Auth).
2. **Idea Input:** User lands on `/dashboard/new` and enters a 1–5 sentence raw app idea (e.g., *"A Splitwise clone for roommates with receipt scanning"*).
3. **LLM Intake Processing:** Backend `/api/intake` calls the LLM with `step1-intake-prompt` and enforces `Step1IntakeSchema`.
4. **Interactive Spec Review:** Frontend displays:
   - Editable **App Name** & **2-Sentence Summary**.
   - Editable **3 MVP Features** and **3 Strict Non-Goals** (users can add/remove/edit pills).
   - **5 Pre-Selected Question Cards** (`coding_agent`, `tech_stack`, `auth_and_roles`, `database_and_payments`, `visual_vibe`) with `recommendedDefault` already highlighted.
5. **Confirm & Save Spec:** User clicks **"Lock Spec & Continue to Step 2"**, saving the confirmed `ProjectSpec` to Supabase (`projects` table) and redirecting to `/dashboard/projects/[id]`.

## Explicit Non-Goals (DO NOT BUILD IN STEP 1)
- Do NOT build the Step 2 multi-file Markdown generator (`AGENTS.md`, `SCHEMA.md` generator) yet.
- Do NOT build `.zip` export or GitHub repo push integration yet.
- Do NOT build Stripe billing, team workspaces, or public template galleries.
- Do NOT build multi-turn open-ended chat; Step 1 is a single structured intake pass + card confirmation.
