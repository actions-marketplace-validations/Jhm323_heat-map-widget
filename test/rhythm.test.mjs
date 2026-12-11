import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRhythmGrid, VOICES } from "../src/rhythm-grid.mjs";
import { renderStaffSvg, headOffsets } from "../src/staff-svg.mjs";

const week = (counts) => ({
  contributionDays: counts.map((count, weekday) => ({ weekday, contributionCount: count })),
});
const row = (grid, label) => grid.rows[VOICES.findIndex((v) => v.label === label)];

test("keeps the last N weeks and maps weekdays to voices", () => {
  const weeks = [week([9, 9, 9, 9, 9, 9, 9]), week([0, 8, 0, 0, 0, 0, 2]), week([1, 0, 0, 0, 0, 0, 0])];
  const grid = buildRhythmGrid(weeks, 2);
  assert.equal(grid.steps, 2);
  assert.equal(grid.total, 11);
  assert.deepEqual(row(grid, "Kick").map((c) => c.level), [4, 0]);
  assert.deepEqual(row(grid, "Crash").map((c) => c.count), [0, 1]);
});

test("places every voice on the staff, low drums to high cymbals", () => {
  const positions = VOICES.map((v) => v.position);
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal(new Set(VOICES.map((v) => v.weekday)).size, 7);
});

test("handles a week with missing days", () => {
  const grid = buildRhythmGrid([{ contributionDays: [{ weekday: 3, contributionCount: 2 }] }], 16);
  assert.equal(grid.steps, 1);
  assert.equal(grid.rows.flat().filter((c) => c.level > 0).length, 1);
});

test("renders a dashed staff and key with notes, X heads and rests", () => {
  const weeks = Array.from({ length: 20 }, (_, i) => week(i % 5 === 0 ? [0, 0, 0, 0, 0, 0, 0] : [0, 3, 2, 0, 5, 1, 0]));
  const svg = renderStaffSvg(buildRhythmGrid(weeks));
  assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.equal((svg.match(/class="staff"/g) ?? []).length, 10);
  assert.match(svg, /class="ledger"/);
  assert.match(svg, /<path d="M[^"]+L[^"]+M/);
  for (const voice of VOICES) assert.match(svg, new RegExp(`>${voice.label}</text>`));
  assert.ok((svg.match(/<ellipse/g) ?? []).length > 0);
  assert.ok((svg.match(/class="rest"/g) ?? []).length >= 3);
  assert.match(svg, /<animate attributeName="x"/);
});

test("escapes the title", () => {
  const svg = renderStaffSvg(buildRhythmGrid([week([1, 1, 1, 1, 1, 1, 1])]), { title: "a<b & c" });
  assert.match(svg, /a&lt;b &amp; c/);
});

test("moves every other note in a run of seconds to the other side of the stem", () => {
  assert.deepEqual(headOffsets([1, 3, 5]), [0, 0, 0]);
  assert.deepEqual(headOffsets([7, 8, 9, 10]), [0, 12, 0, 12]);
  assert.deepEqual(headOffsets([5, 8, 9]), [0, 0, 12]);
});
