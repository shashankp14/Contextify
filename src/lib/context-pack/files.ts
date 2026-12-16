import type { Plan } from "../mocks/planner";

export const tools = [
  "Claude Code",
  "Cursor",
  "GitHub Copilot",
  "Gemini CLI",
] as const;
export type Tool = (typeof tools)[number];
export type Pack = Record<string, string>;
function lines(input: string) {
  return input
    .split(/\r?\n/)
    .map((s) => s.trim().replace(/^[-*] +/, ""))
    .filter(Boolean);
}
function bullets(input: string) {
  return lines(input)
    .map((s) => "- " + s)
    .join("\n");
}
export function makePack(
  idea: string,
  answers: string[],
  plan: Plan,
  tool: Tool,
): Pack {
  const [audience, platform, storage, style] = answers;
  const brief = idea.trim();
  const tasks = lines(plan.features)
    .map((s) => "- [ ] " + s)
    .join("\n");
  const instructions =
    "# Project instructions\n\n" +
    brief +
    "\n\n" +
    "Read PRD.md, ARCHITECTURE.md and DESIGN.md before starting. Work through TASKS.md in order. Confirm ambiguous assumptions before changing scope. Keep changes focused and preserve existing work.\n\n" +
    "## Working agreement\n\n- Use the project’s existing package manager.\n- Add tests for each feature and its error states.\n- Run the available lint, type checks and tests before marking tasks complete.\n- Report any checks you could not run.\n";
  const pack: Pack = {
    "AGENTS.md": instructions,
    "PRD.md":
      [
        "# Product requirements",
        brief,
        "## Audience",
        audience,
        "## Target",
        platform,
        "## Features",
        bullets(plan.features),
        "## Assumptions to verify",
        bullets(plan.assumptions),
        "## Acceptance criteria",
        "A user can complete the main flow on " +
          platform.toLowerCase() +
          ". Invalid input explains how to recover without losing progress.",
      ].join("\n\n") + "\n",
    "ARCHITECTURE.md":
      [
        "# Architecture",
        "## Stack",
        bullets(plan.stack),
        "## Data preference",
        storage,
        "## Flow",
        "Keep presentation, feature logic and data access separate. Validate input at the boundary and update the view only after a successful operation.",
        storage === "Cloud sync"
          ? "Scope records by user. Test offline retries, conflicts and permission errors."
          : storage === "No saved data"
            ? "Keep state in memory and clear it when the session ends."
            : "Read from device storage on launch. Handle unavailable storage and failed writes.",
        "## Constraints",
        bullets(plan.assumptions),
      ].join("\n\n") + "\n",
    "DESIGN.md":
      [
        "# Interface design",
        "Direction — " + style + ".",
        "Audience — " + audience + ". Target — " + platform + ".",
        (
          {
            "Clean and minimal":
              "Use generous whitespace, a short navigation and one primary action per screen.",
            "Bold and playful":
              "Use expressive headings, strong contrast and short feedback animations.",
            "Calm and focused":
              "Keep secondary controls quiet and avoid unnecessary motion.",
            "Dense and practical":
              "Group controls by task and make lists easy to scan.",
          } as Record<string, string>
        )[style],
        "## Interaction checklist",
        "- Label every control and preserve visible keyboard focus.\n- Support reduced motion and large text.\n- Design empty, loading, error and success states.\n- Pair status icons with text.",
        "## Flows to design",
        bullets(plan.features),
      ].join("\n\n") + "\n",
    "TASKS.md":
      [
        "# Implementation checklist",
        "- [ ] Confirm the assumptions in PRD.md.\n- [ ] Set up the " +
          platform.toLowerCase() +
          " project using ARCHITECTURE.md.",
        tasks,
        "- [ ] Verify data handling — " +
          storage +
          ".\n- [ ] Test keyboard navigation and small screens.\n- [ ] Run lint, tests and production build.",
      ].join("\n\n") + "\n",
  };
  const extra = {
    "Claude Code": "CLAUDE.md",
    Cursor: ".cursor/rules/context.mdc",
    "GitHub Copilot": ".github/copilot-instructions.md",
    "Gemini CLI": "GEMINI.md",
  }[tool];
  pack[extra] =
    (tool === "Cursor"
      ? "---\ndescription: Project context\nalwaysApply: true\n---\n\n"
      : "") +
    "# " +
    tool +
    " instructions\n\nFollow AGENTS.md in the project root. Read PRD.md and ARCHITECTURE.md, then implement the first unchecked item in TASKS.md using DESIGN.md.\n";
  return pack;
}
