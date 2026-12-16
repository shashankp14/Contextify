import { Step1IntakeResponseSchema } from "../schemas/intake";
import type { Router } from "./free-router";
export function intake(router: Router, rawIdea: string) {
  return router.ask(
    "intake",
    Step1IntakeResponseSchema,
    `Describe the idea in two sentences and propose a short app name. Supply exactly three distinct MVP features and three distinct exclusions. Ask exactly five tailored questions, one per question id. Give 3-4 unique options each with short value, label and tag. recommendedDefault must equal one option value. For coding_agent offer exactly cursor, claude_code, windsurf_copilot, all_universal with allowCustomInput=false. Allow custom input elsewhere. Make tech_stack values specific about framework and language. Cover identities, roles, data retention, payments and design preferences without forcing unnecessary features.`,
    { rawIdea },
  );
}
