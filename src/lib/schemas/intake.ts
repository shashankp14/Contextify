import { z } from "zod";
export const text = (limit = 240) =>
  z
    .string()
    .trim()
    .min(1)
    .max(limit)
    .regex(/^[^\p{Cc}]+$/u);
export const idea = z
  .string()
  .trim()
  .min(3)
  .max(2000)
  .refine((s) => !s.includes("\0"));
export const QuestionIdEnum = z.enum([
  "coding_agent",
  "tech_stack",
  "auth_and_roles",
  "database_and_payments",
  "visual_vibe",
]);
export const agent = z.enum([
  "cursor",
  "claude_code",
  "windsurf_copilot",
  "all_universal",
]);
export const QuestionOptionSchema = z.strictObject({
  value: text(140),
  label: text(120),
  tag: text(60),
});
export const Step1QuestionSchema = z
  .strictObject({
    id: QuestionIdEnum,
    question: text(),
    whyItMatters: text(360),
    options: z.array(QuestionOptionSchema).min(3).max(4),
    recommendedDefault: text(140),
    allowCustomInput: z.boolean(),
  })
  .refine((q) => {
    const values = q.options.map((o) => o.value);
    return (
      new Set(values).size === values.length &&
      values.includes(q.recommendedDefault) &&
      (q.id !== "coding_agent" ||
        (!q.allowCustomInput && agent.options.every((a) => values.includes(a))))
    );
  }, "Options must be unique and include a valid default. Supply all four supported agents.");
const questions = z
  .array(Step1QuestionSchema)
  .length(5)
  .refine(
    (qs) => new Set(qs.map((q) => q.id)).size === 5,
    "Use each question id once.",
  );
const list = z.array(text(320));
const distinct = (s: { mvpFeatures: string[]; nonGoals: string[] }) => {
  const items = [...s.mvpFeatures, ...s.nonGoals].map((v) => v.toLowerCase());
  return new Set(items).size === items.length;
};
const base = { appName: text(96), summary: text(700), questions };
export const Step1IntakeResponseSchema = z.strictObject({
  ...base,
  proposedScope: z
    .strictObject({ mvpFeatures: list.length(3), nonGoals: list.length(3) })
    .refine(distinct, "Remove duplicate scope items."),
});
export type Step1IntakeResponse = z.infer<typeof Step1IntakeResponseSchema>;
export const ConfirmedProjectSpecSchema = z
  .strictObject({
    ...base,
    rawIdea: idea,
    mvpFeatures: list.min(1).max(8),
    nonGoals: list.min(1).max(8),
    selectedAnswers: z.record(QuestionIdEnum, text(300)),
  })
  .refine(distinct, "Scope items overlap.")
  .refine(
    (s) =>
      s.questions.every(
        (q) =>
          q.allowCustomInput ||
          q.options.some((o) => o.value === s.selectedAnswers[q.id]),
      ),
    "Choose a listed option unless custom input is enabled.",
  );
export type Spec = z.infer<typeof ConfirmedProjectSpecSchema>;
export function fromRow(row: Record<string, unknown>) {
  return ConfirmedProjectSpecSchema.parse({
    appName: row.app_name,
    rawIdea: row.raw_idea,
    summary: row.summary,
    mvpFeatures: row.mvp_features,
    nonGoals: row.non_goals,
    questions: row.intake_questions,
    selectedAnswers: row.selected_answers,
  });
}
