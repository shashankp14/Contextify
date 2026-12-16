import { test } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import {
  draftPlan,
  ideas,
  questions,
  resolveAnswers,
} from "../src/lib/mocks/planner.ts";
import { makePack, tools } from "../src/lib/context-pack/files.ts";
import { archive } from "../src/lib/context-pack/archive.ts";
const extra = [
  "CLAUDE.md",
  ".cursor/rules/context.mdc",
  ".github/copilot-instructions.md",
  "GEMINI.md",
];
const defaults = questions.map(() => "You decide");
test("defaults are explicit and suggestions respond to input", () => {
  assert.deepEqual(resolveAnswers(defaults), [
    "General public",
    "Web",
    "On this device",
    "Clean and minimal",
  ]);
  assert.match(draftPlan(ideas[0], defaults).features, /pause/);
  assert.match(
    draftPlan(ideas[1], ["Just me", "Mobile", "Cloud sync"]).stack,
    /Expo.*\nSupabase/,
  );
});
for (const [i, tool] of tools.entries())
  test(tool + " archive matches each preview", async () => {
    const plan = draftPlan(ideas[2], defaults);
    plan.features = "Export a ₹ total\nSelect a month";
    plan.stack = "Custom stack";
    plan.assumptions = "Single user";
    const pack = makePack(ideas[2], resolveAnswers(defaults), plan, tool);
    assert.equal(Object.keys(pack).length, 6);
    assert.ok(pack[extra[i]]);
    assert.match(pack["PRD.md"], /₹ total/);
    assert.match(pack["TASKS.md"], /Select a month/);
    assert.match(pack["ARCHITECTURE.md"], /Custom stack/);
    assert.match(pack["PRD.md"], /Single user/);
    const zip = await JSZip.loadAsync(await archive(pack), {
      checkCRC32: true,
    });
    assert.deepEqual(Object.keys(zip.files), Object.keys(pack));
    for (const [path, text] of Object.entries(pack))
      assert.equal(await zip.file(path).async("string"), text);
  });
