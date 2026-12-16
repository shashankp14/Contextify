# Contextify generation API

The Scenic Studio calls intake from Shape my idea. Build files confirms the edited specification and runs generation. Reopening a pack reads its saved files, and Download ZIP fetches the matching version. These routes require the Supabase session from the existing sign-in flow. No model keys go to the browser.

## Configure once

1. Follow README.md for Node 24 and Supabase Auth. Use `npm.cmd ci` on Windows. Copy .env.example to .env.local only if the local file does not exist.
2. Apply 001_projects.sql once. On an existing Phase 1 database skip that file. Run supabase/migrations/002_generated_bundles.sql once. It adds bundles, owner checks, the quota function and atomic versioned saves. Both migrations assume the standard Supabase auth schema and roles.
3. Start with only OPENROUTER_API_KEY, or enable any subset of the services below in .env.local. Restart the server after changes. Never paste keys into a prompt, chat or client code.
4. Run `npm.cmd run dev`. Sign in at http://localhost:3000/login/ before making requests. Deploy on a Next.js Node server that allows 600-second requests. Rebuild if the public Supabase values change.

| Service | Fixed selection | Access |
|---|---|---|
| [OpenRouter](https://openrouter.ai/openrouter/free) | openrouter/free with zero prompt and completion price caps | OPENROUTER_API_KEY |
| [NVIDIA hosted NIM](https://build.nvidia.com/meta/llama-3_3-70b-instruct) | meta/llama-3.3-70b-instruct | NVIDIA_API_KEY and NVIDIA_FREE_ONLY_CONFIRMED=true |
| [Groq](https://console.groq.com/docs/rate-limits) | openai/gpt-oss-120b | GROQ_API_KEY and GROQ_FREE_ONLY_CONFIRMED=true |
| [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) | @cf/meta/llama-3.3-70b-instruct-fp8-fast | CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and CLOUDFLARE_FREE_ONLY_CONFIRMED=true |

**Cost boundary.** The final three services offer account-dependent access. Enable a flag only if the account cannot incur overage charges and its terms permit your intended use. Leave it false if uncertain. A flag is an operator declaration. The app cannot read billing plans or prevent charges on a paid account. Recheck access if a plan changes. NVIDIA hosted trial access may be limited to evaluation. Use only OpenRouter if you want exclusively free model routing without these declarations. Infrastructure, hosting and database costs are separate.

The default order is OpenRouter → NVIDIA → Groq → Cloudflare. AI_PROVIDER_ORDER accepts a comma-separated subset of their lower-case names. Unknown entries are ignored. Failover can send the same project data to several providers. Only enable services authorized to receive it. Providers may have different retention rules. Do not submit sensitive personal data or secrets.

## Requests

Use trailing slashes and JSON bodies. Each call uses the current user's session. Owner IDs, model choices, prompts for the system role and destination URLs cannot be supplied through the API.

| Method | Path | Inputs and results |
|---|---|---|
| POST | /api/intake/ | rawIdea, 3–2000 characters. Returns name, summary, proposedScope and five questions with valid defaults. |
| POST | /api/projects/ | Confirmed spec shown below. Returns projectId and status. |
| GET | /api/projects/ | Latest 100 owned projects. Add ?projectId=UUID for the stored row. |
| POST | /api/generate/ | projectId. Returns cached or newly saved blueprint, files, kickoffPrompt, quality, version and sanitized attempts on fresh runs. |
| GET | /api/generate/?projectId=UUID | Read the current bundle without making AI requests. |
| PATCH | /api/generate/ | projectId, expectedVersion, path, content. Edit one existing file. The kickoff prompt is updated with its file. |
| POST | /api/generate/ | Use projectId, regenerate=true and expectedVersion to replace all existing edits. Download a copy first. |
| GET | /api/generate/zip/?projectId=UUID | ZIP attachment named from the project slug. Optional tool selects Claude Code, Cursor, GitHub Copilot, Gemini CLI or All tools. Optional version rejects a stale preview with 409. |

### Example using a signed-in same-origin JavaScript client

The first call consumes one intake request. Review the returned scope before running the second block.

```js
async function request(path, body, method = 'POST') {
  const r = await fetch('/api/' + path + '/', {
    method, headers: {'Content-Type':'application/json'},
    body: JSON.stringify(body)
  })
  const result = await r.json()
  if (!r.ok) throw Error(JSON.stringify(result))
  return result
}
const rawIdea = 'A study planner for students to schedule sessions and see weekly progress.'
const intake = await request('intake', {rawIdea})
console.log(intake)
```

Use one option value per question. Custom text is allowed only if allowCustomInput is true. Replace recommended defaults with reviewed choices as needed.

```js
const {appName,summary,questions,proposedScope} = intake
const selectedAnswers = Object.fromEntries(questions.map(q => [q.id,q.recommendedDefault]))
const {projectId} = await request('projects', {
  rawIdea,appName,summary,questions,...proposedScope,selectedAnswers
})
const bundle = await request('generate', {projectId})
console.log(bundle.quality, bundle.files, bundle.attempts)
const download = '/api/generate/zip/?projectId=' + projectId
console.log(download)
```

## Reliability and limits

- One intake call precedes confirmation. One classification call selects optional files. Generate 8–11 Markdown documents serially. The server creates the brief, IDE pointers, scratchpad, environment template and kickoff prompt without additional calls.
- The provider adapter uses native structured output when configured for it. NVIDIA gets the schema in its prompt. Strict Zod validation runs for every response. Malformed or inconsistent sections get one repair request per provider. HTTP failures, timeouts or failed repairs advance to the next eligible provider. Short process-local cooldowns handle rate limits and rejected credentials.
- Document calls have a 90-second timeout. Other calls have 30 seconds. The router budget is 560 seconds. Hosts may impose lower limits. No partial bundle is published. A failed regeneration leaves the last saved version intact. Simultaneous requests may use extra provider quota but cannot silently overwrite a newer version. Only the current version is stored.
- V2 returns format, slug, targetAgent, appName, features and tenancy in blueprint. Quality reports structural issues, document count and characters. Old bundles keep their old blueprint and quality fields. Schema checks cannot verify factual accuracy. Review generated instructions and commands before use.
- 401 means sign in again. 409 means reload the current version or confirm the spec. 422 means review the returned fields. 429 means the account reached five intakes or two generations per minute. 503 means check database migrations, allowed providers and quotas using the returned error code. 504 means the job was interrupted. Cached reads and ZIP downloads do not consume AI quota.
- Use `npm.cmd test`, `npm.cmd run lint`, `npx.cmd tsc --noEmit` and `npm.cmd run build` to verify locally. Tests use simulated model responses and isolated PostgreSQL. They do not spend provider quota.
