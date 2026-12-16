import type { Plan } from "./planner";
import type { ExportTool } from "../context-pack/export";
import {
  Step1IntakeResponseSchema,
  type Step1IntakeResponse,
} from "../schemas/intake";

export type Draft = {
  id: string;
  idea: string;
  step: number;
  question: number;
  answers: string[];
  edits: Partial<Plan>;
  tool: ExportTool;
  intake?: Step1IntakeResponse;
  serverId?: string;
};
export type Project = Draft & { updated: number };
export function historyKey(email: string) {
  return "contextify:projects:v1:" + email.trim().toLowerCase();
}
export function parseHistory(raw: string | null): Project[] {
  if (!raw) return [];
  const data: unknown = JSON.parse(raw);
  if (
    !Array.isArray(data) ||
    data.some(
      (p) =>
        !p ||
        typeof p.id !== "string" ||
        typeof p.idea !== "string" ||
        !Number.isInteger(p.step) ||
        p.step < 0 ||
        p.step > 3 ||
        !Number.isInteger(p.question) ||
        p.question < 0 ||
        p.question > 4 ||
        (p.serverId !== undefined &&
          (typeof p.serverId !== "string" || !p.intake)) ||
        (p.intake !== undefined &&
          (!Step1IntakeResponseSchema.safeParse(p.intake).success ||
            (p.step === 3 && !p.serverId))) ||
        !Array.isArray(p.answers) ||
        !p.answers.every((s: unknown) => typeof s === "string") ||
        !p.edits ||
        typeof p.edits !== "object" ||
        Object.values(p.edits).some((s) => typeof s !== "string") ||
        ![
          "Cursor",
          "Claude Code",
          "GitHub Copilot",
          "Gemini CLI",
          "All tools",
        ].includes(p.tool) ||
        !Number.isFinite(p.updated),
    )
  ) {
    throw new Error("Unreadable project history");
  }
  return data;
}
export function saveDraft(
  storage: Pick<Storage, "getItem" | "setItem">,
  email: string,
  draft: Draft,
) {
  if (!draft.idea.trim()) return;
  const key = historyKey(email);
  const projects = parseHistory(storage.getItem(key));
  const existing = projects.find((p) => p.id === draft.id);
  // Opening a project without changing it must not reorder the list.
  if (
    existing &&
    JSON.stringify({ ...existing, updated: 0 }) ===
      JSON.stringify({ ...draft, updated: 0 })
  )
    return;
  const next = [
    { ...draft, updated: Date.now() },
    ...projects.filter((p) => p.id !== draft.id),
  ];
  storage.setItem(key, JSON.stringify(next));
}
export function findProjects(projects: Project[], query: string) {
  const search = query.toLowerCase().trim();
  return projects.filter((p) =>
    [p.idea, p.step === 3 ? p.tool : "Draft"].some((value) =>
      value.toLowerCase().includes(search),
    ),
  );
}

// Keep browser access behind the same async boundary as a future remote store.
export async function persistProject(email: string, draft: Draft) {
  saveDraft(window.localStorage, email, draft);
  window.dispatchEvent(new Event("contextify:history"));
}
