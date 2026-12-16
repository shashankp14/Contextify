import { test } from "node:test";
import assert from "node:assert/strict";
import { validate, empty } from "../src/lib/validation.ts";
const valid = {
  name: "Test",
  email: "test@example.test",
  password: "test-only",
  confirm: "test-only",
};
test("sign up rejects blank and mismatched input", () => {
  assert.deepEqual(Object.keys(validate(empty, true)), Object.keys(empty));
  assert.deepEqual(
    Object.keys(validate({ ...valid, confirm: "different" }, true)),
    ["confirm"],
  );
  assert.deepEqual(validate(valid, true), {});
});
test("login checks only email and password", () => {
  assert.deepEqual(validate({ ...valid, confirm: "", name: "" }, false), {});
  assert.deepEqual(
    Object.keys(
      validate({ ...valid, email: "bad@", password: "short" }, false),
    ),
    ["email", "password"],
  );
});
