<div align="center">

[![Contextify Studio homepage showing a focus timer project](docs/contextify.jpg)](docs/examples/focus-timer.md)

# Contextify Studio

**Generate a PRD and AGENTS.md for your AI coding assistant.**

Describe an app, answer five questions and review the plan. Contextify turns your decisions into a ZIP of Markdown files covering product requirements, architecture, testing and coding instructions.

**[Explore a real sample](docs/examples/focus-timer.md)** · **[Download the sample ZIP](https://raw.githubusercontent.com/shashankp14/Contextify/main/docs/examples/focus-timer.zip)** · **[Run locally](#quick-start)**

![Next.js 15](https://img.shields.io/badge/Next.js-15-151515?style=flat-square&logo=nextdotjs) ![TypeScript](https://img.shields.io/badge/TypeScript-245998?style=flat-square&logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-17624C?style=flat-square&logo=supabase&logoColor=white) [![License MIT](https://img.shields.io/badge/License-MIT-17624C?style=flat-square)](LICENSE)

</div>

## What goes into a context pack?

The [focus timer sample](docs/examples/focus-timer.md) contains six files. Read the requirements, check how the app saves progress and follow the implementation checklist. No account or API key is needed to explore it.

**Studio** generates a custom pack for your idea. Here’s an example of how a single decision shapes several files.

> “I want a study planner that tells me what to revise before my next exam.”

A coding assistant might start by building user accounts and a cloud database. Say you choose **one student, one device, no login**.

| Inside the ZIP | Example instruction |
| --- | --- |
| `.context/PRD.md` | Show today’s revision tasks in order of exam date. Leave shared calendars out of v1. |
| `.context/ARCHITECTURE.md` | Store the schedule locally so the student can work offline. |
| `.context/TESTING.md` | Add a task, turn off the network, reload and check that the task is still there. |
| `AGENTS.md` | Read the plan before coding. Keep the first version account-free. |

## Studio exports for AI coding tools

Use the same approved plan across tools. Switching the export target updates the instruction files without another AI request.

| Coding assistant | Where to start |
| --- | --- |
| Codex and other agents that read AGENTS.md | `AGENTS.md` |
| Cursor | `.cursor/rules/core.mdc` |
| Claude Code | `CLAUDE.md` |
| GitHub Copilot | `.github/copilot-instructions.md` |
| Gemini CLI | `GEMINI.md` |

Select **All tools** for a mixed team. Review the ZIP before merging it into an existing repository, especially if you already have agent instructions. For a Studio export, start your first session with `KICKOFF_PROMPT.txt`.

[Inspect the export logic](src/lib/context-pack/export.ts) · [See which documents are generated](src/lib/sequence/order.ts)

## Quick start

Use **Node.js 24** and npm. These commands start the public landing page.

```bash
git clone https://github.com/shashankp14/Contextify.git
cd Contextify
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Under **How it works**, select **Export**, choose a coding tool and click **Download sample**. This built-in example works without an account or an API key.

To generate files from **your own idea**, complete the [Studio setup](#studio-setup). The configured AI providers receive your idea and answers. Keep secrets and private data out of the brief.

## Studio setup

<details>
<summary><strong>Set up Supabase, authentication and AI generation</strong></summary>

See [BACKEND.md](BACKEND.md) for provider configuration and the generation API. Email and Google accounts use Supabase Auth. The dashboard, Studio and API paths require a verified session. Run this version on a Next.js server with Node.js 24. Static hosting alone cannot run the authentication callback or middleware.

### Configure authentication and storage

For generation, set a server-side provider key such as `OPENROUTER_API_KEY` in `.env.local` before starting the server.

1. Open the project folder. On macOS or Linux, copy `.env.example` to `.env.local` if it does not exist, then skip to step 3.
2. On Windows, use PowerShell.

   ```powershell
   npm.cmd ci
   if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
   ```

3. Edit .env.local with the project URL and publishable key from your Supabase project. Use only the publishable key. Do not put a service role key, Google secret or database password here.

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_REPLACE_ME
   ```

4. In the Supabase SQL editor, run the contents of supabase/migrations/001_projects.sql and then supabase/migrations/002_generated_bundles.sql once on a fresh project. The migration assumes auth.users and auth.uid() exist. If public.projects already exists, compare the schema before applying changes.
5. Enable email/password sign-in and allow new signups. Set the local site URL to http://localhost:3000 and allow the exact redirect URL http://localhost:3000/auth/callback/ including the final slash. Keep the email confirmation template pointed to Supabase's confirmation URL. When confirmation is enabled, open the email link in the browser that started signup.
6. For Google, create a web OAuth client. In Google, register the redirect URI shown by the Supabase Google provider (typically https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback). In Supabase, enable Google and enter that client ID and secret. The Google redirect and the app redirect in step 5 serve different purposes.
7. Run `npm run dev` (or `npm.cmd run dev` on Windows) and visit http://localhost:3000. Restart after changing .env.local. Without those settings the landing page works, sign-in is disabled and private pages redirect to login.

</details>

<details>
<summary><strong>Testing and production deployment</strong></summary>


- In a private window, visit /dashboard/ and /studio/. Both should redirect to /login/.
- Sign up, confirm if requested, refresh the dashboard and log out. Confirm a wrong password fails. Try Continue with Google and check the return to /dashboard/.
- Run `npm.cmd test`, `npm.cmd run lint`, `npx.cmd tsc --noEmit` and `npm.cmd run build`. The database test uses isolated PostgreSQL via PGlite with a simulated auth schema. It never touches your project.
- For production, set both public variables before building, configure the HTTPS site URL and its /auth/callback/ redirect, then use `npm.cmd run start` or a Next.js hosting platform. Rebuild after any public variable change.

</details>

## Generate from Studio

1. Configure the Supabase settings and both migrations above. Set at least one eligible free provider key in .env.local using BACKEND.md. Restart the server after any change. Do not put provider keys in a browser or commit them.
2. Sign in, open Studio, enter your idea and choose **Shape my idea**. This sends the idea to the AI intake service. Answer the five questions or keep their recommended choices.
3. Choose **Review plan**. Review features, stack and non-goals. Stack can be edited directly when the question allows a custom choice. Otherwise use Back to select another option.
4. Select **Build files**. This saves the reviewed specification and requests the real generation pipeline. If the service is unavailable, keep the draft and retry. A retry of an unchanged confirmed plan uses the same project ID. Changes to a confirmed specification create a new project on the next build.
5. Preview, copy or download a ZIP. Switching coding tools changes the instruction files without a new model call. If another session changed the saved version, reload before exporting.

Drafts and project history links are private to this browser profile and still use browser storage. Reopen a completed AI pack from Dashboard → History on the same device. The app retrieves its files from Supabase. Clearing browser data removes local history links. The Supabase project and bundle records remain. Avoid personal or confidential data. The public sample and older completed local packs retain their offline template reader.

No credentials, live database connection or production build output are bundled.

The six shadcn/ui components use the New York v4 registry with local import paths and Scenic styling. The project instructions and original Step 1 specification are included in AGENTS.md and .context/.

<details>
<summary><strong>Generation order and validation</strong></summary>

The **Build files** button uses the sequential generator on new projects. Reopening a previously generated project preserves its files.

1. PRD.md
2. DECISIONS.md
3. ARCHITECTURE.md
4. DATA_MODEL.md
5. SECURITY.md
6. API_CONTRACT.md when the PRD specifies an API
7. TESTING.md
8. CONVENTIONS.md
9. DESIGN_SYSTEM.md for products with a UI
10. DEPLOYMENT.md for an explicit hosting choice in the confirmed Stack field
11. AGENTS.md last

The server infers API and UI flags from the reviewed project, then checks the PRD against the API flag. For a hosted project include the destination in Stack, for example “Next.js hosted on Vercel”. The four product questions plus reviewed scope form the decision card. The coding tool selects export adapters. Full direct dependencies and extracts from other accepted files go to each subsequent prompt. The ZIP stores specifications in .context/ with AGENTS.md in the root. Companion files follow the ordered specification list.

Structural validation and repair run automatically. Set CONTEXTIFY_AUDIT=true in .env.local to add a model review after each generated document. It is off by default to conserve free quota. A failed run does not save partial files. Retrying a failed build starts the sequence again. Keep an existing .env.local private. No additional database migrations are needed for an existing Connected Studio installation with both migrations applied.

</details>

## Contributing

[Report an export issue](https://github.com/shashankp14/Contextify/issues/new?template=export.yml) or suggest a fix. See the [contribution guide](CONTRIBUTING.md) for a quick way to reproduce it and the checks to run before a pull request.

## License

[MIT](LICENSE) · Copyright 2026 Contextify contributors
