import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { generate } from "../src/lib/llm/generate.ts";
import { Router } from "../src/lib/llm/free-router.ts";
import { exportFiles } from "../src/lib/context-pack/export.ts";
import { makeZip } from "../src/lib/compilers/zip-bundler.ts";
import { profile, documentFor } from "./sequence-fixture.mjs";
import { spec, response } from "./fixtures.mjs";
const routerFor = (callback) =>
  new Router({ OPENROUTER_API_KEY: "fixture" }, async (_, opts) => {
    const { messages, response_format } = JSON.parse(opts.body);
    return response(
      callback(
        response_format.json_schema.name.slice(11),
        JSON.parse(messages[1].content),
        messages[0].content,
      ),
    );
  });
for (let i = 0; i < 8; i++)
  test("Studio sequence and ZIP flags " + i, async () => {
    const has_api = !!(i & 1),
      has_ui = !!(i & 2),
      deployment_quote = i & 4 ? "Vercel" : "";
    const expected = [
      "PRD",
      "DECISIONS",
      "ARCHITECTURE",
      "DATA_MODEL",
      "SECURITY",
      has_api && "API_CONTRACT",
      "TESTING",
      "CONVENTIONS",
      has_ui && "DESIGN_SYSTEM",
      deployment_quote && "DEPLOYMENT",
      "AGENTS",
    ].filter(Boolean);
    const seen = [];
    const router = routerFor((stage, input, system) => {
      if (stage === "classification")
        return { ...profile, has_api, has_ui, deployment_quote };
      const n = stage.slice(5);
      assert.equal(n, expected[seen.length]);
      assert.ok(system.includes("## Target " + n + ".md"));
      assert.deepEqual(Object.keys(input.generated_so_far), seen);
      assert.equal(input.target_file, n + ".md");
      seen.push(input.target_file);
      return documentFor(input);
    });
    const bundle = await generate(router, {
      ...spec,
      selectedAnswers: {
        ...spec.selectedAnswers,
        tech_stack: "Next.js " + deployment_quote,
      },
    });
    assert.deepEqual(
      seen,
      expected.map((n) => n + ".md"),
    );
    bundle.files = Object.fromEntries(Object.entries(bundle.files).reverse());
    const paths = expected.map(
      (n) => (n === "AGENTS" ? "" : ".context/") + n + ".md",
    );
    const zip = await JSZip.loadAsync(await makeZip(bundle, "Cursor"));
    assert.deepEqual(Object.keys(zip.files).slice(0, expected.length), paths);
    assert.deepEqual(
      Object.keys(zip.files),
      Object.keys(exportFiles(bundle, "Cursor")),
    );
    assert.equal(
      bundle.files[".env.example"].includes("DATABASE_URL="),
      !!deployment_quote,
    );
    delete bundle.files[".context/SECURITY.md"];
    await assert.rejects(makeZip(bundle));
  });
test("retry only the invalid document, stop on blocked output", async () => {
  const seen = [];
  const router = routerFor((stage, input) => {
    seen.push(stage);
    if (stage === "classification") return profile;
    if (stage === "file_PRD" && !input.candidate)
      return { status: "ok", markdown: "# invalid", error: "" };
    if (stage === "file_DECISIONS")
      return {
        status: "error",
        error: "upstream conflict: PRD.md",
        markdown: "",
      };
    return documentFor(input);
  });
  await assert.rejects(generate(router, spec), /SPEC_BLOCKED/);
  assert.deepEqual(seen, [
    "classification",
    "file_PRD",
    "file_PRD",
    "file_DECISIONS",
  ]);
});

test("optional semantic audit repairs only PRD before proceeding", async () => {
  const previous = process.env.CONTEXTIFY_AUDIT;
  process.env.CONTEXTIFY_AUDIT = "true";
  try {
    let rejected = false;
    const router = routerFor((stage, input) => {
      if (stage === "classification") return profile;
      if (stage === "audit_PRD" && !rejected) {
        rejected = true;
        return {
          verdict: "repair",
          findings: [
            {
              code: "local",
              location: "Summary",
              source: "D1",
              action: "Clarify intent",
            },
          ],
        };
      }
      if (stage.startsWith("audit_")) return { verdict: "pass", findings: [] };
      if (stage === "file_AGENTS") {
        assert.match(input.generated_so_far["ARCHITECTURE.md"], /\nINV-01/);
      }
      return documentFor(input);
    });
    await generate(router, spec);
    assert.deepEqual(
      router.attempts.slice(0, 6).map((a) => a.stage),
      [
        "classification",
        "file_PRD",
        "audit_PRD",
        "file_PRD",
        "audit_PRD",
        "file_DECISIONS",
      ],
    );
  } finally {
    if (previous === undefined) delete process.env.CONTEXTIFY_AUDIT;
    else process.env.CONTEXTIFY_AUDIT = previous;
  }
});
