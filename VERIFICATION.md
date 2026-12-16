# Studio integration checks

The Scenic Studio was tested against a production Next.js build on Node 24. TypeScript, lint, the production build and 30 automated tests passed. The project includes the automated tests. Run them with npm test.

## Browser run

Chromium exercised the actual Studio components, middleware, Next.js API handlers, model routing and ZIP compiler. A local test service simulated Supabase Auth and its HTTP interface. It ran the two supplied SQL migrations and the quota and bundle functions in PGlite, an isolated PostgreSQL database. A deterministic model fixture supplied responses and one temporary service failure. No live provider or hosted Supabase tenant was used.

| Action | Observed result |
|---|---|
| Request generation while signed out | HTTP 401 |
| Sign in and open Studio | Idea entry shown |
| Submit an empty idea | Validation displayed without an AI request |
| Submit valid idea | One intake request, five questions and a preselected default |
| Change the coding tool and reload on question five | Choice and position retained |
| Edit features and go back to the questions | Review kept the changes |
| Select Build files during simulated service failure | HTTP 503, review preserved, no success screen |
| Reload and retry Build files | One confirmed project across both attempts, saved version 1 |
| Inspect generated PRD and copy | Edited feature present and clipboard matched preview |
| Change the tool | Alternate instruction files shown without a new generation request |
| Open Dashboard history and select the saved pack | Saved bundle fetched, selected tool restored |
| Check browser console | No uncaught page errors |

## Downloads and presentation

Each archive passed its integrity check. Every downloaded file matched its preview with the ZIP writer's final newline. The full sequence produced 11 ordered model documents, followed by companion files. The Claude Code archive contained 17 files. Cursor, Gemini CLI and GitHub Copilot each contained 18. A browser run also exercised the stack selector and explicit hosting choice. Automated tests cover all eight combinations of API, UI and deployment flags.

The original and connected Studio were compared at 1366 × 900 and 390 × 844. The idea, questions, review and ready screens had no horizontal page overflow. The existing CSS, assets, navigation, stepper, card layout and animations were preserved. Labels and supporting text now reflect the actual backend data.

These checks establish integration behavior with controlled responses. They do not verify live provider availability, account quotas, real AI output quality or a deployed Supabase configuration.
