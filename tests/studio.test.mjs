import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { intakeResult, rawIdea, spec, technical } from "./fixtures.mjs";
import {
  confirmSpec,
  review,
  validationMessage,
} from "../src/lib/context-pack/studio-api.ts";
import { exportFiles } from "../src/lib/context-pack/export.ts";
import { ConfirmedProjectSpecSchema } from "../src/lib/schemas/intake.ts";
import { adapters } from "../src/lib/compilers/adapter-compiler.ts";
import { makeZip } from "../src/lib/compilers/zip-bundler.ts";
import { parseHistory } from "../src/lib/mocks/history.ts";

test("Studio maps options by id and keeps reviewed scope and custom stack", () => {
  const input = structuredClone(intakeResult);
  input.questions.reverse();
  const answers = input.questions.map((q) => q.recommendedDefault);
  const plan = review(input, answers);
  assert.equal(plan.stack, "Next.js");
  const s = confirmSpec(rawIdea, input, answers, {
    ...plan,
    stack: "Next.js\nTypeScript",
    features: "- Set deadlines\n* Add reminders",
    assumptions: "No advertising",
  });
  assert.deepEqual(s.mvpFeatures, ["Set deadlines", "Add reminders"]);
  assert.deepEqual(s.nonGoals, ["No advertising"]);
  assert.equal(s.selectedAnswers.tech_stack, "Next.js, TypeScript");
  assert.equal(s.selectedAnswers.coding_agent, "cursor");
  assert.equal(validationMessage(s), "");
  assert.doesNotThrow(() => ConfirmedProjectSpecSchema.parse(s));
  assert.ok(validationMessage({ ...s, nonGoals: ["Set deadlines"] }));
});
test("the fifth question and linked confirmed draft survive a failed request and reload", () => {
  const p = {
    id: "draft",
    idea: rawIdea,
    step: 1,
    question: 4,
    tool: "Cursor",
    answers: intakeResult.questions.map((q) => q.recommendedDefault),
    edits: {},
    updated: 1,
    intake: intakeResult,
  };
  assert.deepEqual(parseHistory(JSON.stringify([p])), [p]);
  const confirmed = {
    ...p,
    step: 2,
    edits: { features: "Change goal" },
    serverId: "saved",
  };
  assert.deepEqual(parseHistory(JSON.stringify([confirmed])), [confirmed]);
  assert.throws(() => parseHistory(JSON.stringify([{ ...p, step: 3 }])));
});
test("saved files and every alternate IDE ZIP agree with previews including edited text", async () => {
  const blueprint = {
    ...technical,
    appName: spec.appName,
    slug: "study-plan",
    summary: spec.summary,
    targetAgent: "cursor",
    nonGoals: spec.nonGoals,
    mvpFeatures: spec.mvpFeatures,
  };
  const files = adapters(blueprint);
  for (const name of ["PRD", "SCHEMA", "PLAN", "ARCHITECTURE", "DESIGN_SYSTEM"])
    files[".context/" + name + ".md"] = "Server " + name;
  files["AGENTS.md"] = "Edited root";
  files[".cursor/rules/core.mdc"] = "Edited core";
  const bundle = {
    files,
    blueprint,
    kickoffPrompt: files["KICKOFF_PROMPT.txt"],
  };
  for (const [tool, marker] of [
    ["Claude Code", "CLAUDE.md"],
    ["Cursor", ".cursor/rules/core.mdc"],
    ["GitHub Copilot", ".github/copilot-instructions.md"],
    ["Gemini CLI", "GEMINI.md"],
    ["All tools", "CLAUDE.md"],
  ]) {
    const selected = exportFiles(bundle, tool);
    assert.ok(selected[marker]);
    assert.equal(selected["AGENTS.md"], "Edited root");
    if (["All tools", "Cursor"].includes(tool))
      assert.equal(selected[".cursor/rules/core.mdc"], "Edited core");
    else assert.ok(!selected[".cursor/rules/core.mdc"]);
    const archive = await JSZip.loadAsync(await makeZip(bundle, tool));
    assert.deepEqual(Object.keys(archive.files), Object.keys(selected));
    for (const path in selected)
      assert.equal(
        await archive.file(path).async("string"),
        selected[path] + "\n",
      );
  }
});
