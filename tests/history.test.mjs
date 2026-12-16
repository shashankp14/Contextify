import { test } from "node:test";
import assert from "node:assert/strict";
import {
  saveDraft,
  parseHistory,
  historyKey,
  findProjects,
} from "../src/lib/mocks/history.ts";

function memory() {
  const records = new Map();
  return {
    getItem: (key) => records.get(key) ?? null,
    setItem: (k, v) => records.set(k, v),
  };
}
const user = "demo@example.test";
const draft = {
  id: "one",
  idea: "Study tracker",
  step: 1,
  question: 1,
  answers: ["Students"],
  edits: {},
  tool: "Claude Code",
};
test("history resumes the same project and keeps demo accounts separate", () => {
  const store = memory();
  saveDraft(store, user, draft);
  assert.deepEqual(
    parseHistory(store.getItem(historyKey("another@example.test"))),
    [],
  );
  const [saved] = parseHistory(
    store.getItem(historyKey(" DEMO@example.test ")),
  );
  assert.equal(saved.question, 1);
  assert.deepEqual(saved.answers, draft.answers);
  const pack = {
    ...draft,
    step: 3,
    question: 3,
    edits: { features: "Log a streak" },
    tool: "Cursor",
  };
  saveDraft(store, user, pack);
  const history = parseHistory(store.getItem(historyKey(user)));
  assert.equal(history.length, 1);
  assert.equal(history[0].edits.features, "Log a streak");
  assert.deepEqual(findProjects(history, "cURsor"), history);
});
test("empty drafts are ignored and unchanged projects keep their original order", () => {
  const store = memory();
  const read = () => parseHistory(store.getItem(historyKey(user)));
  saveDraft(store, user, { ...draft, idea: " " });
  assert.deepEqual(read(), []);
  saveDraft(store, user, draft);
  saveDraft(store, user, { ...draft, id: "two", idea: "Meal planner" });
  saveDraft(store, user, draft);
  assert.deepEqual(
    read().map((p) => p.id),
    ["two", "one"],
  );
  saveDraft(store, user, { ...draft, question: 2 });
  assert.deepEqual(
    read().map((p) => p.id),
    ["one", "two"],
  );
  assert.equal(findProjects(read(), "meal").length, 1);
});
test("malformed history is never silently overwritten", () => {
  const store = memory();
  store.setItem(historyKey(user), "[{}]");
  assert.throws(() => saveDraft(store, user, draft));
  assert.equal(store.getItem(historyKey(user)), "[{}]");
});
