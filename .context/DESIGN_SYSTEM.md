# DESIGN_SYSTEM.md

## Aesthetic Direction
- **Vibe:** Crisp, high-trust developer tool (inspired by Linear and Vercel).
- **Theme:** Clean light mode default with high-contrast slate typography and emerald/indigo accents.

## Color Tokens (Tailwind)
- **Page Background:** `bg-zinc-50` (`#FAFAFA`)
- **Card Surface:** `bg-white border border-zinc-200 shadow-xs`
- **Primary Text:** `text-zinc-900`
- **Muted / Helper Text:** `text-zinc-500`
- **Primary Action Button:** `bg-zinc-900 hover:bg-zinc-800 text-white`
- **Selected Option / Recommended Badge:** `border-emerald-600 bg-emerald-50/60 text-emerald-950` with badge `bg-emerald-100 text-emerald-800`
- **Non-Goal Warning Tag:** `bg-amber-50 text-amber-800 border-amber-200`

## Typography & Spacing
- **Font:** `Inter` for UI prose, `JetBrains Mono` (`font-mono`) for file names (`AGENTS.md`, `SCHEMA.md`) and stack tags.
- **Container Width:** Max width `max-w-4xl mx-auto px-4 py-8` for the Step 1 intake wizard so cards remain focused and scannable.

## Component Rules
1. Always use Shadcn UI primitives (`Button`, `Card`, `Input`, `Textarea`, `Badge`, `Skeleton`).
2. During the LLM intake call (`/api/intake`), show a 3-step animated loading skeleton (*"Analyzing idea..."* -> *"Drafting MVP boundaries..."* -> *"Selecting stack defaults..."*).
3. Pre-select `recommendedDefault` on all 5 question cards on mount so the user never faces an empty form.
