import {
  docs,
  type Blueprint,
  type Doc,
  type Tech,
} from "../schemas/blueprint";
import { adapters } from "./adapter-compiler";
const bullet = (values: string[]) =>
  values.length ? values.map((v) => "- " + v).join("\n") : "None required.";
export function facts(b: Blueprint, doc: Doc) {
  switch (doc) {
    case "PRD":
      return [
        b.summary,
        "## MVP",
        bullet(b.mvpFeatures),
        "## Exclusions",
        bullet(b.nonGoals),
      ];
    case "SCHEMA":
      return b.dataModels.length
        ? b.dataModels.flatMap((t) => [
            "## " + t.tableName,
            t.description,
            bullet(
              t.columns.map(
                (c) => c.name + " · " + c.type + " · " + c.constraints,
              ),
            ),
            "Access — " + t.rlsPolicySummary,
          ])
        : ["No persistent tables required."];
    case "ARCHITECTURE":
      return [
        "## Stack",
        bullet(
          Object.entries(b.stack).map(
            ([k, v]) =>
              k + " — " + (Array.isArray(v) ? v.join(", ") || "none" : v),
          ),
        ),
        "## Paths",
        bullet(b.folderStructure),
        "## Endpoints",
        bullet(
          b.apiEndpoints.map(
            (e) => e.method + " " + e.path + " — " + e.purpose,
          ),
        ),
      ];
    case "DESIGN_SYSTEM":
      return [
        "## Tokens",
        bullet(Object.entries(b.designTokens).map(([k, v]) => k + " — " + v)),
      ];
    case "PLAN":
      return b.buildPhases.flatMap((p) => [
        "## " + p.phaseNumber + ". " + p.title,
        bullet(p.tasks.map((t) => "[ ] " + t)),
      ]);
  }
}
export function references(b: Tech, body: string) {
  const issues = new Set<string>();
  for (const [, method, path] of body.matchAll(
    /\b(GET|POST|PATCH|PUT|DELETE)\s+(\/[\w/.:{}[\]-]*)/g,
  )) {
    if (
      !b.apiEndpoints.some(
        (e) => e.method === method && e.path === path.replace(/\.$/, ""),
      )
    )
      issues.add("Use only declared API endpoints");
  }
  for (const [, name] of body.matchAll(/\btable\s+`([\w.]+)`/gi)) {
    if (!b.dataModels.some((t) => t.tableName === name))
      issues.add("Unknown table reference");
  }
  for (const [color] of body.matchAll(/#[a-f\d]{6}\b/gi)) {
    if (
      ![b.designTokens.primaryColorHex, b.designTokens.accentColorHex]
        .map((x) => x.toLowerCase())
        .includes(color.toLowerCase())
    )
      issues.add("Undeclared color token");
  }
  if (/\b(?:TODO:|TBD\b|FIXME\b|lorem ipsum\b)/i.test(body))
    issues.add("Remove placeholders");
  return [...issues];
}
export function quality(b: Blueprint, files: Record<string, string>) {
  const expected = adapters(b);
  const issues: string[] = [];
  let required = 0,
    covered = 0;
  for (const d of docs) {
    const path = ".context/" + d + ".md",
      body = files[path] ?? "";
    const lines = facts(b, d).join("\n").split("\n");
    required += lines.length;
    const actual = new Set(body.split("\n"));
    const count = lines.filter((v) => actual.has(v)).length;
    covered += count;
    if (count !== lines.length) issues.push(path + " differs from blueprint");
    if (!body.includes("## Verification"))
      issues.push(path + " lacks verification");
    const extras = body
      .split("\n")
      .filter((line) => !lines.includes(line) && !line.startsWith("# "))
      .join("\n");
    for (const msg of references(b, extras)) issues.push(path + " — " + msg);
  }
  const names = [
    ...Object.keys(expected),
    ...docs.map((d) => ".context/" + d + ".md"),
  ];
  for (const name of Object.keys(files))
    if (!names.includes(name)) issues.push("Unexpected file " + name);
  if ((files["AGENTS.md"] ?? "").split("\n").length >= 120)
    issues.push("AGENTS.md is too long");
  for (const [path, value] of Object.entries(expected))
    if (files[path] !== value)
      issues.push(path + " differs from generated instructions");
  const completeness = Math.round(
    (100 * names.filter((n) => files[n]?.trim()).length) / names.length,
  );
  const blueprintCoverage = Math.round((100 * covered) / required);
  const verification = Math.round(
    (100 *
      docs.filter((d) =>
        files[".context/" + d + ".md"]?.includes("## Verification"),
      ).length) /
      docs.length,
  );
  const implementationReadiness = Math.round(
    (100 *
      docs.filter((d) => {
        const content = files[".context/" + d + ".md"] ?? "";
        const [guidance, checks] = content.split("## Verification");
        return (
          (checks?.match(/^- \[ \] .{20,}/gm)?.length ?? 0) >= 2 &&
          (guidance.split("## Guidance")[1]?.match(/^- .{20,}/gm)?.length ??
            0) >= 2
        );
      }).length) /
      docs.length,
  );
  const score = Math.max(
    0,
    Math.round(
      (completeness +
        blueprintCoverage +
        verification +
        implementationReadiness) /
        4,
    ) -
      5 * issues.length,
  );
  return {
    score,
    completeness,
    blueprintCoverage,
    verification,
    implementationReadiness,
    issues,
    characters: Object.values(files).join("").length,
  };
}
