import { test } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { Router, configured } from "../src/lib/llm/free-router.ts";
import { compile } from "../src/lib/llm/blueprint-compiler.ts";
import { generateDocuments } from "../src/lib/llm/file-workers.ts";
import { intake } from "../src/lib/llm/intake-generator.ts";
import { adapters } from "../src/lib/compilers/adapter-compiler.ts";
import { quality } from "../src/lib/compilers/quality.ts";
import { makeZip } from "../src/lib/compilers/zip-bundler.ts";
import {
  ConfirmedProjectSpecSchema,
  Step1IntakeResponseSchema,
} from "../src/lib/schemas/intake.ts";
import {
  rawIdea,
  spec,
  technical,
  intakeResult,
  section,
  response,
} from "./fixtures.mjs";
const keys = {
  OPENROUTER_API_KEY: "test",
  NVIDIA_API_KEY: "test",
  GROQ_API_KEY: "test",
  CLOUDFLARE_API_TOKEN: "test",
  CLOUDFLARE_ACCOUNT_ID: "a".repeat(32),
};
const env = {
  ...keys,
  NVIDIA_FREE_ONLY_CONFIRMED: "true",
  GROQ_FREE_ONLY_CONFIRMED: "true",
  CLOUDFLARE_FREE_ONLY_CONFIRMED: "true",
};
test("free-only allowlist rejects paid overrides and unconfirmed tiers", () => {
  assert.deepEqual(
    configured({ ...keys, OPENROUTER_MODEL: "paid" }).map((p) => p.model),
    ["openrouter/free"],
  );
  assert.throws(() => new Router({}), /NO_FREE_PROVIDER/);
  assert.equal(
    configured({ ...env, AI_PROVIDER_ORDER: "unknown,unknown" }).length,
    0,
  );
  assert.equal(
    configured({ ...env, CLOUDFLARE_ACCOUNT_ID: "../untrusted" }).length,
    3,
  );
});
test("strict questions, defaults and confirmed choices", () => {
  assert.equal(ConfirmedProjectSpecSchema.safeParse(spec).success, true);
  for (const bad of [
    {
      ...spec,
      selectedAnswers: { ...spec.selectedAnswers, coding_agent: "unknown" },
    },
    { ...spec, user_id: "outside" },
    { ...spec, questions: Array(5).fill(spec.questions[0]) },
  ])
    assert.equal(ConfirmedProjectSpecSchema.safeParse(bad).success, false);
  const invalid = structuredClone(intakeResult);
  invalid.questions[0].recommendedDefault = "unknown";
  assert.equal(Step1IntakeResponseSchema.safeParse(invalid).success, false);
});
test("invalid JSON is repaired and invalid plans are retried. ZIP has only selected files", async () => {
  const stages = {};
  const router = new Router(keys, async (url, opts) => {
    const data = JSON.parse(opts.body),
      stage = data.response_format.json_schema.name.slice(11);
    assert.equal(data.model, "openrouter/free");
    assert.equal(data.provider.max_price.completion, 0);
    stages[stage] = (stages[stage] ?? 0) + 1;
    if (stage === "intake")
      return stages.intake === 1 ? new Response("bad") : response(intakeResult);
    if (stage === "blueprint")
      return response(
        stages.blueprint === 1
          ? { ...technical, folderStructure: ["a", "a"] }
          : technical,
      );
    if (stage === "SCHEMA" && stages.SCHEMA === 1)
      return response({
        ...section,
        guidance: ["Call GET /undefined for every user.", section.guidance[1]],
      });
    return response(section);
  });
  assert.deepEqual(await intake(router, rawIdea), intakeResult);
  const blueprint = await compile(router, spec);
  const legacyFiles = {
    ...(await generateDocuments(router, blueprint)),
    ...adapters(blueprint),
  };
  const bundle = {
    blueprint,
    files: legacyFiles,
    kickoffPrompt: legacyFiles["KICKOFF_PROMPT.txt"],
  };
  assert.deepEqual(stages, {
    intake: 2,
    blueprint: 2,
    PRD: 1,
    SCHEMA: 2,
    ARCHITECTURE: 1,
    DESIGN_SYSTEM: 1,
    PLAN: 1,
  });
  const { files, blueprint: b } = bundle;
  assert.equal(quality(b, files).score, 100);
  assert.ok(
    quality(b, { ...files, ".context/PRD.md": "GET /invented" }).score < 100,
  );
  assert.ok(files["AGENTS.md"].split("\n").length < 120);
  assert.ok(files[".cursor/rules/core.mdc"] && !files["CLAUDE.md"]);
  const all = adapters({ ...b, targetAgent: "all_universal" });
  for (const path of [
    "GEMINI.md",
    "CLAUDE.md",
    ".github/copilot-instructions.md",
    ".cursor/rules/ui.mdc",
  ])
    assert.ok(all[path]);
  const zip = await JSZip.loadAsync(await makeZip(bundle));
  assert.equal(Object.keys(zip.files).length, Object.keys(files).length);
  for (const [name, body] of Object.entries(files))
    assert.equal(await zip.file(name).async("string"), body + "\n");
  await assert.rejects(
    makeZip({ ...bundle, files: { ...files, "../bad": "invalid" } }),
  );
});
test("network outage and all services unavailable stop safely", async () => {
  let calls = 0;
  await assert.rejects(
    intake(
      new Router(env, async () => {
        calls++;
        throw new Error("secret");
      }),
      rawIdea,
    ),
    /FREE_PROVIDERS_EXHAUSTED/,
  );
  assert.equal(calls, 4);
});
test("rate limit, timeout and rejected JSON reach Cloudflare without paid fallback", async () => {
  const calls = [];
  const router = new Router(env, async (url, opts) => {
    const data = JSON.parse(opts.body);
    calls.push(data.model ?? "cf");
    if (calls.length === 1) return new Response("", { status: 429 });
    if (calls.length === 2) throw new DOMException("timeout", "TimeoutError");
    if (calls.length === 3) return new Response("", { status: 400 });
    return Response.json({ result: { response: intakeResult } });
  });
  assert.deepEqual(await intake(router, rawIdea), intakeResult);
  assert.deepEqual(calls, [
    "openrouter/free",
    "meta/llama-3.3-70b-instruct",
    "openai/gpt-oss-120b",
    "cf",
  ]);
});
