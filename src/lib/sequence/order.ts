import catalog from "./catalog.json";
export type Target = keyof typeof catalog;
export type Flags = {
  has_api: boolean;
  has_ui: boolean;
  deployment_decision_id: string | null;
};
const pipeline: Target[] = [
  "PRD",
  "DECISIONS",
  "ARCHITECTURE",
  "DATA_MODEL",
  "SECURITY",
  "API_CONTRACT",
  "TESTING",
  "CONVENTIONS",
  "DESIGN_SYSTEM",
  "DEPLOYMENT",
  "AGENTS",
];
export function sequence(f: Flags) {
  return pipeline.filter((n) =>
    n === "API_CONTRACT"
      ? f.has_api
      : n === "DESIGN_SYSTEM"
        ? f.has_ui
        : n === "DEPLOYMENT"
          ? !!f.deployment_decision_id
          : true,
  );
}
export const pathFor = (n: Target) =>
  n === "AGENTS" ? "AGENTS.md" : ".context/" + n + ".md";
export const fixed = [
  ".context/IDEA.md",
  ".cursorrules",
  "CLAUDE.md",
  ".env.example",
  ".agents.local.md",
  "KICKOFF_PROMPT.txt",
];
export const optional = [
  ".cursor/rules/core.mdc",
  ".github/copilot-instructions.md",
  "GEMINI.md",
];
export function ordered(f: Flags, files: Record<string, string>) {
  const paths = [
    ...sequence(f).map(pathFor),
    ...fixed,
    ...optional.filter((p) => p in files),
  ];
  return Object.fromEntries(paths.map((p) => [p, files[p]])) as Record<
    string,
    string
  >;
}
