import { test } from "node:test";
import assert from "node:assert/strict";
import { readInputs } from "../src/inputs.mjs";

const env = (overrides) => ({ INPUT_USERNAME: "octocat", INPUT_TOKEN: "t", ...overrides });

test("uses defaults for blank inputs", () => {
  const inputs = readInputs(env({ INPUT_OUTPUT: " ", INPUT_WEEKS: "" }));
  assert.deepEqual(inputs, { username: "octocat", token: "t", output: "commit-rhythm.svg", weeks: 16, title: "COMMIT RHYTHM" });
});

test("accepts custom values", () => {
  const inputs = readInputs(env({ INPUT_OUTPUT: "assets/rhythm.svg", INPUT_WEEKS: "24", INPUT_TITLE: "My Groove" }));
  assert.equal(inputs.output, "assets/rhythm.svg");
  assert.equal(inputs.weeks, 24);
  assert.equal(inputs.title, "My Groove");
});

test("rejects bad usernames, weeks, paths and titles", () => {
  assert.throws(() => readInputs(env({ INPUT_USERNAME: "bad name" })), /username/);
  assert.throws(() => readInputs(env({ INPUT_WEEKS: "3" })), /weeks/);
  assert.throws(() => readInputs(env({ INPUT_WEEKS: "8.5" })), /weeks/);
  assert.throws(() => readInputs(env({ INPUT_OUTPUT: "../outside.svg" })), /output/);
  assert.throws(() => readInputs(env({ INPUT_OUTPUT: "/etc/rhythm.svg" })), /output/);
  assert.throws(() => readInputs(env({ INPUT_OUTPUT: "rhythm.png" })), /output/);
  assert.throws(() => readInputs(env({ INPUT_TITLE: "x".repeat(41) })), /title/);
});

test("requires a token", () => {
  assert.throws(() => readInputs({ INPUT_USERNAME: "octocat" }), /token/);
});
