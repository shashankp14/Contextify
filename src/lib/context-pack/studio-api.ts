import type { Bundle } from "../schemas/blueprint";
import type { Step1IntakeResponse, Spec } from "../schemas/intake";
import type { ExportTool } from "./export";
import type { Plan } from "../mocks/planner";

export type SavedBundle = Bundle & { projectId: string; version: number };
const errors: Record<string, string> = {
  SPEC_BLOCKED:
    "The generator found missing or conflicting project details. Review the confirmed choices.",
  SIGN_IN_REQUIRED:
    "Your session expired. Sign in again, then reopen your draft.",
  RATE_LIMITED: "Too many requests. Wait a minute and try again.",
  NO_FREE_PROVIDER_CONFIGURED:
    "AI generation is unavailable. Configure a free provider on the server.",
  FREE_PROVIDERS_EXHAUSTED:
    "Free AI providers are unavailable. Wait a moment and try again.",
  GENERATION_INTERRUPTED: "Generation timed out. Please try again.",
  DATABASE_UNAVAILABLE:
    "Couldn’t reach project storage. Check the Supabase migrations and retry.",
  VERSION_CONFLICT:
    "This project changed. Reload the page to use the latest version.",
  NOT_FOUND: "The saved project is unavailable. Check your account.",
  QUALITY_CHECK_FAILED:
    "The generated files didn’t pass validation. Please try again.",
  INVALID_INPUT: "Check the review fields and choices, then try again.",
};
export class StudioError extends Error {
  constructor(readonly code: string) {
    super(errors[code] ?? "Couldn’t complete the request. Please try again.");
  }
}
export function describe(e: unknown) {
  return e instanceof StudioError
    ? e.message
    : "Connection interrupted. Check your network and try again.";
}
async function request(path: string, body?: unknown, signal?: AbortSignal) {
  const res = await fetch("/api/" + path, {
    method: body ? "POST" : "GET",
    credentials: "same-origin",
    cache: "no-store",
    signal,
    ...(body
      ? {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
  if (res.redirected) throw new StudioError("SIGN_IN_REQUIRED");
  if (!res.ok) {
    const json = await res.json().catch(() => null);
    throw new StudioError(json?.error ?? "REQUEST_FAILED");
  }
  return res;
}
export async function shape(
  rawIdea: string,
  signal: AbortSignal,
): Promise<Step1IntakeResponse> {
  const result = await (await request("intake/", { rawIdea }, signal)).json();
  if (!Array.isArray(result?.questions) || result.questions.length !== 5)
    throw new StudioError("REQUEST_FAILED");
  return result;
}
export async function confirmProject(
  spec: Spec,
  signal: AbortSignal,
): Promise<string> {
  const data = await (await request("projects/", spec, signal)).json();
  if (!data?.projectId) throw new StudioError("REQUEST_FAILED");
  return data.projectId;
}
export async function loadBundle(
  projectId: string,
  generate: boolean,
  signal: AbortSignal,
): Promise<SavedBundle> {
  const response = generate
    ? await request("generate/", { projectId }, signal)
    : await request(
        "generate/?" + new URLSearchParams({ projectId }),
        undefined,
        signal,
      );
  const b = await response.json();
  if (
    b?.projectId !== projectId ||
    !b.files?.[".context/PRD.md"] ||
    !b.files["KICKOFF_PROMPT.txt"] ||
    !b.blueprint ||
    !b.version
  )
    throw new StudioError("REQUEST_FAILED");
  return b;
}
export async function downloadBundle(bundle: SavedBundle, tool: ExportTool) {
  const params = new URLSearchParams({
    projectId: bundle.projectId,
    version: String(bundle.version),
    tool,
  });
  const res = await request("generate/zip/?" + params);
  if (!res.headers.get("content-type")?.startsWith("application/zip"))
    throw new StudioError("REQUEST_FAILED");
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = bundle.blueprint.slug + "-context.zip";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function selections(intake: Step1IntakeResponse, answers: string[]) {
  return Object.fromEntries(
    intake.questions.map((q, i) => [q.id, answers[i] || q.recommendedDefault]),
  ) as Spec["selectedAnswers"];
}
export function review(intake: Step1IntakeResponse, answers: string[]): Plan {
  const q = intake.questions.find((q) => q.id === "tech_stack")!;
  const value = selections(intake, answers).tech_stack;
  return {
    features: intake.proposedScope.mvpFeatures.join("\n"),
    stack: q.options.find((o) => o.value === value)?.label ?? value,
    assumptions: intake.proposedScope.nonGoals.join("\n"),
  };
}
const lines = (v: string) =>
  v
    .split(/\r?\n/)
    .map((s) => s.trim().replace(/^[-*] +/, ""))
    .filter(Boolean);
export function confirmSpec(
  idea: string,
  intake: Step1IntakeResponse,
  answers: string[],
  plan: Plan,
): Spec {
  const selectedAnswers = selections(intake, answers);
  const q = intake.questions.find((q) => q.id === "tech_stack")!;
  const stack = lines(plan.stack).join(", ");
  if (stack !== review(intake, answers).stack)
    selectedAnswers.tech_stack =
      q.options.find((o) => o.label === stack)?.value ?? stack;
  return {
    appName: intake.appName,
    summary: intake.summary,
    questions: intake.questions,
    rawIdea: idea.trim(),
    selectedAnswers,
    mvpFeatures: lines(plan.features),
    nonGoals: lines(plan.assumptions),
  };
}
export function validationMessage(spec: Spec) {
  for (const items of [spec.mvpFeatures, spec.nonGoals]) {
    if (
      items.length < 1 ||
      items.length > 8 ||
      items.some((v) => v.length > 320)
    )
      return "Enter 1–8 items per list, up to 320 characters each.";
  }
  const items = [...spec.mvpFeatures, ...spec.nonGoals].map((v) =>
    v.toLowerCase(),
  );
  if (new Set(items).size !== items.length)
    return "Remove duplicate or overlapping features and non-goals.";
  if (
    !spec.selectedAnswers.tech_stack ||
    spec.selectedAnswers.tech_stack.length > 300
  )
    return "Enter a stack of up to 300 characters.";
  return "";
}
