import catalog from "./catalog.json";
import { sequence, pathFor, type Target } from "./order";
import type { V2Blueprint } from "../schemas/blueprint";
const limits: Record<Target, number> = {
  PRD: 2200,
  DECISIONS: 1000,
  ARCHITECTURE: 1800,
  DATA_MODEL: 1400,
  SECURITY: 1600,
  API_CONTRACT: 1600,
  TESTING: 1400,
  CONVENTIONS: 1200,
  DESIGN_SYSTEM: 1200,
  DEPLOYMENT: 1000,
  AGENTS: 800,
};
export function headings(n: Target, b: V2Blueprint) {
  return catalog[n].sections.filter(
    (h) =>
      !(h === "API contracts" && !b.features.has_api) &&
      !(["Tenant isolation", "Tenancy"].includes(h) && b.tenancy !== "multi"),
  );
}
export function validate(
  n: Target,
  b: V2Blueprint,
  md: string,
  files: Record<string, string>,
) {
  const issues: string[] = [];
  if (
    n === "PRD" &&
    !b.features.has_api &&
    /\b(GET|POST|PATCH|PUT|DELETE)\s+\x60?\//.test(md)
  )
    issues.push("Do not declare API routes for a product without an API");
  if (n === "AGENTS") {
    for (const excluded of [
      "API_CONTRACT",
      "DEPLOYMENT",
      "DESIGN_SYSTEM",
    ] as const)
      if (
        !sequence(b.features).includes(excluded) &&
        md.includes(excluded + ".md")
      )
        issues.push("Remove references to disabled " + excluded);
  }
  const lines = md.trim().split(/\r?\n/);
  if (lines[0] !== "# " + catalog[n].h + " — " + b.appName)
    issues.push("Match the exact H1");
  const actual = lines
    .filter((l) => l.startsWith("## "))
    .map((l) =>
      l
        .slice(3)
        .replace(/^\d+[.)]\s*/, "")
        .trim()
        .toLowerCase(),
    );
  const expected = headings(n, b);
  if (actual.join("|") !== expected.join("|").toLowerCase())
    issues.push("Use exact ordered H2 headings " + expected.join(", "));
  if (
    md.trim().split(/\s+/).length > limits[n] ||
    md.length > 40000 ||
    (n === "AGENTS" && lines.length >= 120)
  )
    issues.push("Shorten the file to its budget");
  if (
    /(?:\[(?:TODO|TBD)\]|<!--|\x00|-----BEGIN .*PRIVATE KEY|(?:sk-or-v1-|gsk_)[\w-]{15,})/i.test(
      md,
    )
  )
    issues.push("Remove placeholders, hidden markup or credentials");
  if (
    lines.some(
      (l, i) =>
        l.startsWith("## ") &&
        !lines
          .slice(i + 1)
          .find((t) => t.trim())
          ?.match(/^(?!## )/),
    )
  )
    issues.push("Fill every required section");
  if (
    n === "PRD" &&
    (!/\bFR-01\b/.test(md) ||
      !/\bGiven\b[^|\n]+\bWhen\b[^|\n]+\bThen\b/i.test(md) ||
      !/\bP0\b/.test(md))
  )
    issues.push("Include P0, FR-01 and Given When Then in acceptance criteria");
  if (
    n === "PRD" &&
    b.features.has_api &&
    !/\b(GET|POST|PATCH|PUT|DELETE)\s+\x60?\//.test(md)
  )
    issues.push("Declare the API methods and paths");
  if (n === "ARCHITECTURE" && !md.includes("INV-01"))
    issues.push("Assign INV-01 upward");
  if (n === "TESTING") {
    const required = [
      ...files[pathFor("ARCHITECTURE")].matchAll(/\bINV-\d+\b/g),
      ...files[pathFor("PRD")]
        .split("\n")
        .filter((l) => l.includes("P0"))
        .flatMap((l) => [...l.matchAll(/\bFR-\d+\b/g)]),
    ];
    const ids = new Set(md.match(/\b(?:INV|FR)-\d+\b/g));
    if (required.some((m) => !ids.has(m[0])))
      issues.push("Map every P0 and invariant ID to a test");
  }
  return issues;
}
export function report(b: V2Blueprint, files: Record<string, string>) {
  const stages = sequence(b.features);
  const issues = stages.flatMap((n) =>
    validate(n, b, files[pathFor(n)], files).map((issue) => n + " " + issue),
  );
  return {
    checks: "structural",
    issues,
    characters: Object.values(files).join("").length,
    documents: stages.length,
  };
}
