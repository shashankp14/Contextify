import { z } from "zod";
import { docs, type Blueprint, type Doc } from "../schemas/blueprint";
import { text } from "../schemas/intake";
import { facts, references } from "../compilers/quality";
import type { Router } from "./free-router";
const section = z.strictObject({
  guidance: z.array(text(360)).min(2).max(5),
  verification: z.array(text(300)).min(2).max(5),
});
const focus: Record<Doc, string> = {
  PRD: "User journeys and measurable acceptance criteria, including an edge case",
  SCHEMA: "Data integrity, lifecycle, ownership and invalid input handling",
  ARCHITECTURE:
    "Control flow, module boundaries, error recovery and trust boundaries",
  DESIGN_SYSTEM:
    "Interaction states, typography, responsive layout and keyboard access",
  PLAN: "Milestone dependencies, release risks and test gates",
};
function optimize(values: string[]) {
  const seen = new Set<string>();
  return values
    .map((v) => v.replace(/\s+/g, " ").trim())
    .filter((v) => {
      const k = v.toLowerCase().replace(/[.!]$/, "");
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
}
export async function generateDocuments(router: Router, b: Blueprint) {
  const compact = {
    appName: b.appName,
    summary: b.summary,
    mvpFeatures: b.mvpFeatures,
    nonGoals: b.nonGoals,
    stack: b.stack,
    tables: b.dataModels.map((t) => t.tableName),
    routes: b.apiEndpoints.map((e) => e.method + " " + e.path),
  };
  async function worker(doc: Doc) {
    const source = facts(b, doc);
    const result = await router.ask(
      doc,
      section,
      `Write supplementary guidance for ${doc}. Focus on ${focus[doc]}. Provide 2-5 unique, concrete guidance items and 2-5 unique verification steps with expected outcomes. Each item must be at least 20 characters. Do not repeat supplied facts. Do not add new technology, features, routes, colors or tables. No headings, bullets or placeholders. Prefix table names with table and wrap names in backticks.`,
      {
        ...compact,
        ...(doc === "PRD" ? {} : { documentFacts: source }),
        ...(doc === "ARCHITECTURE"
          ? { stack: undefined, routes: undefined }
          : {}),
        ...(doc === "SCHEMA" ? { tables: undefined } : {}),
      },
      (v) => {
        const lines = [...v.guidance, ...v.verification];
        return [
          ...references(b, lines.join("\n")),
          ...(optimize(lines).length !== lines.length ||
          lines.some((l) => l.length < 20)
            ? ["Use distinct, actionable steps of at least 20 characters"]
            : []),
        ];
      },
    );
    const body = [
      "# " + b.appName + " — " + doc,
      ...source,
      "## Guidance",
      ...optimize(result.guidance).map((x) => "- " + x),
      "## Verification",
      ...optimize(result.verification).map((x) => "- [ ] " + x),
    ].join("\n\n");
    return [".context/" + doc + ".md", body] as const;
  }
  // Limit simultaneous free-tier requests. An unsuccessful job never publishes a partial bundle.
  const files: Record<string, string> = {};
  try {
    for (let i = 0; i < docs.length; i += 2)
      Object.assign(
        files,
        Object.fromEntries(await Promise.all(docs.slice(i, i + 2).map(worker))),
      );
  } catch (e) {
    router.cancel();
    throw e;
  }
  // Keep the first occurrence of shared advice and retain two actionable items per section.
  const seen = new Set<string>();
  for (const path of Object.keys(files)) {
    const sections = files[path].split(/(## Guidance\n\n|## Verification\n\n)/);
    for (const i of [2, 4]) {
      if (!sections[i]) continue;
      const lines = sections[i].trim().split("\n\n");
      let surplus = lines.length - 2;
      const unique = lines.filter((l) => {
        const k = l
          .toLowerCase()
          .replace(/^- (?:\[ \] )?/, "")
          .replace(/[.!]$/, "");
        if (seen.has(k) && surplus > 0) {
          surplus--;
          return false;
        }
        seen.add(k);
        return true;
      });
      sections[i] = unique.join("\n\n") + (i === 2 ? "\n\n" : "");
    }
    files[path] = sections.join("");
  }
  return files;
}
