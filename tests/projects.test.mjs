import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

test("projects migration enforces ownership and valid statuses", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const alice = "00000000-0000-4000-8000-000000000001";
  const bob = "00000000-0000-4000-8000-000000000002";
  await db.exec(`
    create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${alice}'), ('${bob}');
    create function auth.uid() returns uuid language sql stable as
      $$ select current_setting('test.uid')::uuid $$;
    create role member;
    grant usage on schema auth to member;
  `);
  await db.exec(
    await readFile(
      new URL("../supabase/migrations/001_projects.sql", import.meta.url),
      "utf8",
    ),
  );
  await db.exec(`grant select,insert,update,delete on public.projects to member;
    set role member; set test.uid = '${alice}'`);
  const insert = (id) =>
    db.query(
      "insert into projects(user_id, app_name, raw_idea, summary) values ($1,'Test','Idea','Summary') returning *",
      [id],
    );
  const {
    rows: [project],
  } = await insert(alice);
  assert.equal(Object.keys(project).length, 12);
  assert.equal(project.status, "spec_confirmed");
  assert.deepEqual(project.selected_answers, {});
  await assert.rejects(insert(bob), { code: "42501" });
  await assert.rejects(db.exec("update projects set status='other'"), {
    code: "23514",
  });
  await assert.rejects(db.query("update projects set user_id=$1", [bob]), {
    code: "42501",
  });
  await db.exec(`set test.uid = '${bob}'`);
  assert.equal((await db.query("select * from projects")).rows.length, 0);
  assert.equal(
    (await db.query("update projects set status='draft'")).affectedRows,
    0,
  );
  assert.equal((await db.query("delete from projects")).affectedRows, 0);
  await db.exec(`set test.uid = '${alice}'`);
  assert.equal(
    (await db.query("update projects set status='draft'")).affectedRows,
    1,
  );
  assert.equal((await db.query("delete from projects")).affectedRows, 1);
});
