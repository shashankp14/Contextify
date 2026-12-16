import { sequence, ordered, pathFor, fixed } from "../sequence/order";
import { z } from "zod";
import { agent, text } from "./intake";
const table = z.strictObject({
  tableName: text(65).regex(/^[a-zA-Z_][a-zA-Z0-9_.]*$/),
  description: text(),
  columns: z
    .array(
      z.strictObject({
        name: text(60),
        type: text(80),
        constraints: text(150),
      }),
    )
    .min(1)
    .max(24),
  rlsPolicySummary: text(350),
});
const color = z.string().regex(/^#[\da-fA-F]{6}$/);
export const TechnicalSchema = z.strictObject({
  stack: z.strictObject({
    framework: text(),
    language: text(),
    database: text(),
    auth: text(),
    styling: text(),
    uiLibrary: text(),
    extraIntegrations: z.array(text()).max(8),
  }),
  commands: z.strictObject({
    install: text(140),
    dev: text(140),
    typecheck: text(140),
    lint: text(140),
    build: text(140),
  }),
  folderStructure: z.array(text(180)).min(2).max(24),
  dataModels: z.array(table).max(10),
  apiEndpoints: z
    .array(
      z.strictObject({
        method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
        path: text(160).regex(/^\/[\w/.:{}[\]-]*$/),
        purpose: text(),
      }),
    )
    .max(20),
  designTokens: z.strictObject({
    themeMode: z.enum(["light", "dark"]),
    primaryColorHex: color,
    accentColorHex: color,
    fontSans: text(80),
    fontMono: text(80),
    styleNotes: text(400),
  }),
  buildPhases: z
    .array(
      z.strictObject({
        phaseNumber: z.number().int().min(1),
        title: text(),
        tasks: z.array(text()).min(1).max(8),
      }),
    )
    .min(2)
    .max(7),
});
export const ProjectBlueprintSchema = TechnicalSchema.extend({
  appName: text(96),
  slug: text(80).regex(/^[a-z0-9-]+$/),
  summary: text(700),
  targetAgent: agent,
  mvpFeatures: z.array(text(320)).min(1),
  nonGoals: z.array(text(320)).min(1),
});
export type Blueprint = z.infer<typeof ProjectBlueprintSchema>;
export type Tech = z.infer<typeof TechnicalSchema>;
export const docs = [
  "PRD",
  "SCHEMA",
  "ARCHITECTURE",
  "DESIGN_SYSTEM",
  "PLAN",
] as const;
export type Doc = (typeof docs)[number];
const V2 = z.strictObject({
  format: z.literal("contextify-v2"),
  appName: text(96),
  slug: text(80).regex(/^[a-z0-9-]+$/),
  targetAgent: agent,
  features: z.strictObject({
    has_api: z.boolean(),
    has_ui: z.boolean(),
    deployment_decision_id: z.string().nullable(),
  }),
  tenancy: z.enum(["single", "multi", "unknown"]),
});
export type V2Blueprint = z.infer<typeof V2>;
export const filePath = z.enum([
  ...sequence({
    has_api: true,
    has_ui: true,
    deployment_decision_id: "D1",
  }).map(pathFor),
  ...fixed,
  ...docs.map((d) => ".context/" + d + ".md"),
  "AGENTS.md",
  "CLAUDE.md",
  ".claude/rules/ui.md",
  ".claude/rules/db-api.md",
  "GEMINI.md",
  ".cursor/rules/core.mdc",
  ".cursor/rules/ui.mdc",
  ".cursor/rules/db-api.mdc",
  ".github/copilot-instructions.md",
  "KICKOFF_PROMPT.txt",
]);
export const content = z
  .string()
  .trim()
  .min(1)
  .max(40000)
  .refine((s) => !s.includes("\0"));
export const GeneratedBundleSchema = z
  .strictObject({
    blueprint: z.union([V2, ProjectBlueprintSchema]),
    files: z
      .record(z.string(), content)
      .refine((f) =>
        Object.keys(f).every((path) => filePath.safeParse(path).success),
      ),
    kickoffPrompt: content,
  })
  .refine(
    (b) =>
      b.files["KICKOFF_PROMPT.txt"] === b.kickoffPrompt &&
      !!b.files["AGENTS.md"] &&
      ("format" in b.blueprint
        ? Object.keys(ordered(b.blueprint.features, b.files)).length ===
            Object.keys(b.files).length &&
          Object.values(ordered(b.blueprint.features, b.files)).every(Boolean)
        : docs.every((d) => !!b.files[".context/" + d + ".md"])),
  );
export type Bundle = z.infer<typeof GeneratedBundleSchema>;
