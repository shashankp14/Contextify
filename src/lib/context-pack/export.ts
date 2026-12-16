import { ordered, optional } from "../sequence/order";
import { adapters } from "../compilers/adapter-compiler";
import type { Blueprint, Bundle } from "../schemas/blueprint";
import type { Tool } from "./files";

export const toolNames: Record<Blueprint["targetAgent"], Tool | "All tools"> = {
  cursor: "Cursor",
  claude_code: "Claude Code",
  windsurf_copilot: "GitHub Copilot",
  all_universal: "All tools",
};
export type ExportTool = Tool | "All tools";
const targets: Record<ExportTool, Blueprint["targetAgent"]> = {
  "Claude Code": "claude_code",
  Cursor: "cursor",
  "GitHub Copilot": "windsurf_copilot",
  "Gemini CLI": "all_universal",
  "All tools": "all_universal",
};
// The preview and the ZIP must use exactly the same projection of a saved bundle.
// Reuse any user edits to shared files. Switching IDEs never runs the model again.
export function exportFiles(bundle: Bundle, tool: ExportTool) {
  if ("format" in bundle.blueprint) {
    const files = ordered(bundle.blueprint.features, bundle.files);
    const link =
      "Read AGENTS.md first. Follow its task-specific reading order and confirmed scope.";
    const extras = [
      "---\ndescription: Project context\nalwaysApply: true\n---\n\n" + link,
      link,
      link,
    ];
    optional.forEach((path, i) => {
      if (
        tool === "All tools" ||
        tool === ["Cursor", "GitHub Copilot", "Gemini CLI"][i]
      )
        files[path] ??= extras[i];
      else delete files[path];
    });
    return files;
  }
  const templates = adapters({
    ...bundle.blueprint,
    targetAgent: targets[tool],
  });
  const files: Record<string, string> = {};
  for (const doc of [
    "PRD",
    "SCHEMA",
    "ARCHITECTURE",
    "DESIGN_SYSTEM",
    "PLAN",
  ]) {
    const path = ".context/" + doc + ".md";
    files[path] = bundle.files[path];
  }
  for (const [path, value] of Object.entries(templates)) {
    if (
      tool === "Gemini CLI" &&
      !["AGENTS.md", "GEMINI.md", "KICKOFF_PROMPT.txt"].includes(path)
    )
      continue;
    files[path] = bundle.files[path] ?? value;
  }
  return files;
}
