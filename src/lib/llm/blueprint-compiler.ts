import {
  TechnicalSchema,
  ProjectBlueprintSchema,
  type Tech,
} from "../schemas/blueprint";
import { references } from "../compilers/quality";
import type { Spec } from "../schemas/intake";
import type { Router } from "./free-router";
const repeated = (values: string[]) =>
  new Set(values.map((v) => v.toLowerCase())).size !== values.length;
export function technicalIssues(t: Tech) {
  const issues: string[] = [];
  if (repeated(t.dataModels.map((d) => d.tableName)))
    issues.push("Use unique table names");
  if (t.dataModels.some((d) => repeated(d.columns.map((c) => c.name))))
    issues.push("Repeated column");
  if (repeated(t.apiEndpoints.map((e) => e.method + " " + e.path)))
    issues.push("Repeated endpoint");
  if (t.buildPhases.some((p, i) => p.phaseNumber !== i + 1))
    issues.push("Number phases sequentially from 1");
  if (
    repeated(t.folderStructure) ||
    t.folderStructure.some((s) => s.startsWith("/") || s.includes(".."))
  )
    issues.push("Use unique relative paths");
  if (
    Object.values(t.commands).some(
      (c) =>
        /[;&|<>$`\r\n]/.test(c) ||
        /\b(curl|wget|sudo|rm|del|powershell)\b/i.test(c),
    )
  )
    issues.push(
      "Commands must be single safe development tasks without shell operators",
    );
  issues.push(...references(t, JSON.stringify(t)));
  return issues;
}
export function conflicts(stack: string, t: Tech) {
  const s = stack.toLowerCase(),
    values = (t.stack.framework + " " + t.stack.language).toLowerCase();
  const issues: string[] = [];
  for (const re of [
    /next\.?js/i,
    /django/i,
    /flutter/i,
    /laravel/i,
    /fastapi/i,
    /sveltekit/i,
    /typescript/i,
    /react native/i,
    /nuxt/i,
  ]) {
    if (re.test(s) && !re.test(values))
      issues.push("Honor selected " + re.source + " stack");
  }
  return issues;
}
export async function compile(router: Router, s: Spec) {
  const decisions = Object.fromEntries(
    s.questions.map((q) => {
      const value = s.selectedAnswers[q.id];
      const label = q.options.find((o) => o.value === value)?.label;
      return [
        q.id,
        label && label !== value ? value + " (" + label + ")" : value,
      ];
    }),
  );
  const scope = {
    appName: s.appName,
    summary: s.summary,
    mvpFeatures: s.mvpFeatures,
    nonGoals: s.nonGoals,
  };
  function constraints(v: Tech) {
    const issues = [
      ...technicalIssues(v),
      ...conflicts(decisions.tech_stack, v),
    ];
    const storage = decisions.database_and_payments.toLowerCase();
    for (const db of [/postgres/i, /mysql/i, /sqlite/i, /mongodb/i]) {
      if (db.test(storage) && !db.test(v.stack.database))
        issues.push("Honor selected " + db.source + " database");
    }
    const modes =
      decisions.visual_vibe.toLowerCase().match(/\b(light|dark)\b/g) ?? [];
    if (modes.length === 1 && modes[0] !== v.designTokens.themeMode)
      issues.push("Use selected " + modes[0] + " mode");
    return issues;
  }
  const t = await router.ask(
    "blueprint",
    TechnicalSchema,
    `Produce a coherent implementation blueprint for the confirmed scope and selections. Respect exclusions. Choose the smallest viable stack. Include relative project paths, actual single development commands without shell operators, typed columns with constraints and owner/access policies, endpoints with leading slash and sequential phases starting at 1. Use empty arrays when storage or HTTP endpoints are unnecessary. Prefer 2-5 tables, 3-5 phases. Give hex colors with # and six digits. No placeholders.`,
    { ...scope, decisions },
    constraints,
  );
  const slug =
    s.appName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 70)
      .replace(/^-|-$/g, "") || "project";
  return ProjectBlueprintSchema.parse({
    ...t,
    ...scope,
    slug,
    targetAgent: s.selectedAnswers.coding_agent,
  });
}
