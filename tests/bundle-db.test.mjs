import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
test("migrations isolate bundles, enforce quotas and reject stale saves atomically", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const a = "00000000-0000-4000-8000-000000000001",
    b = "00000000-0000-4000-8000-000000000002";
  await db.exec(`
 create role authenticated;create role anon;create schema auth;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid')::uuid $$;
 grant usage on schema auth to authenticated;
 `);
  for (const file of ["001_projects", "002_generated_bundles"])
    await db.exec(
      await readFile(
        new URL("../supabase/migrations/" + file + ".sql", import.meta.url),
        "utf8",
      ),
    );
  await db.exec(`set role authenticated;set test.uid='${a}'`);
  const scalar = async (sql) => Object.values((await db.query(sql)).rows[0])[0];
  const id = await scalar(
    "insert into projects(user_id,app_name,raw_idea,summary) values(auth.uid(),'A','Idea','Test') returning id",
  );
  const save = (i) =>
    scalar(
      `select save_context_bundle('${id}',${i},'{}','{"KICKOFF_PROMPT.txt":"v${i}"}')`,
    );
  assert.equal(await save(0), 1);
  assert.equal(await scalar("select status from projects"), "generated");
  assert.equal(await save(0), 0);
  assert.equal(await save(1), 2);
  assert.equal(await save(1), 0);
  assert.equal(
    await scalar("select kickoff_prompt from generated_bundles"),
    "v1",
  );
  await db.exec("begin");
  for (const x of [true, true, false])
    assert.equal(await scalar("select reserve_ai('generate')"), x);
  await db.exec("commit");
  await db.exec(`set test.uid='${b}'`);
  assert.equal(await scalar("select reserve_ai('generate')"), true);
  assert.equal(await save(2), 0);
  assert.equal(await scalar("select count(*) from generated_bundles"), 0);
  await assert.rejects(db.exec("select * from contextify_private.ai_limits"), {
    code: "42501",
  });
  await db.exec(`set test.uid='${a}';delete from projects;`);
  assert.equal(await scalar("select count(*) from generated_bundles"), 0);
});
