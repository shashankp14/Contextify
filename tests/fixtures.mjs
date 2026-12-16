export const rawIdea = "A planner to track weekly study sessions.";
const ids = [
  "coding_agent",
  "tech_stack",
  "auth_and_roles",
  "database_and_payments",
  "visual_vibe",
];
const choices = [
  ["cursor", "claude_code", "windsurf_copilot", "all_universal"],
  ["Next.js", "Django", "Flutter"],
  ["Email", "Guest", "OAuth"],
  ["PostgreSQL", "SQLite", "Supabase"],
  ["Light", "Dark", "Minimal"],
];
export const intakeResult = {
  appName: "Study Plan",
  summary: "Track school sessions. Plan a weekly routine.",
  proposedScope: {
    mvpFeatures: ["Create a session", "View weekly totals", "Set a goal"],
    nonGoals: ["Payments", "Social feed", "Live chat"],
  },
  questions: ids.map((id, i) => ({
    id,
    question: "Which " + id + " do you prefer?",
    whyItMatters: "Controls the implementation.",
    options: choices[i].map((value) => ({
      value,
      label: value,
      tag: "Option",
    })),
    recommendedDefault: choices[i][0],
    allowCustomInput: i !== 0,
  })),
};
const { proposedScope, ...base } = intakeResult;
export const spec = {
  ...base,
  ...proposedScope,
  rawIdea,
  selectedAnswers: Object.fromEntries(ids.map((id, i) => [id, choices[i][0]])),
};
export const technical = {
  stack: {
    framework: "Next.js",
    language: "TypeScript",
    database: "PostgreSQL",
    auth: "Email",
    styling: "Tailwind",
    uiLibrary: "Shadcn",
    extraIntegrations: [],
  },
  commands: {
    install: "npm ci",
    dev: "npm run dev",
    typecheck: "npx tsc --noEmit",
    lint: "npm run lint",
    build: "npm run build",
  },
  folderStructure: ["src/app/", "src/lib/"],
  dataModels: [
    {
      tableName: "sessions",
      description: "Study records",
      columns: [{ name: "id", type: "uuid", constraints: "primary key" }],
      rlsPolicySummary: "Owner only",
    },
  ],
  apiEndpoints: [
    { method: "GET", path: "/sessions", purpose: "List sessions" },
  ],
  designTokens: {
    themeMode: "light",
    primaryColorHex: "#111111",
    accentColorHex: "#008800",
    fontSans: "Inter",
    fontMono: "JetBrains Mono",
    styleNotes: "Quiet workspace",
  },
  buildPhases: [
    { phaseNumber: 1, title: "Setup", tasks: ["Create project"] },
    { phaseNumber: 2, title: "Sessions", tasks: ["Build forms"] },
  ],
};
export const section = {
  guidance: [
    "Limit the session history to the current account.",
    "Show a useful empty week message.",
  ],
  verification: [
    "Create a session and confirm it appears once.",
    "Check that an empty week shows zero sessions.",
  ],
};
export const response = (value) =>
  Response.json({ choices: [{ message: { content: JSON.stringify(value) } }] });
