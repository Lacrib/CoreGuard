/**
 * known-gaps.test.mjs — a gaps page that can drift is a marketing page.
 *
 * The page is generated, and these tests hold it to three things:
 *   - it is fresh (the committed bytes are what the generator produces today);
 *   - every gap points at a file that exists, so "evidence" is not a claim;
 *   - it states the scope in the words the protocol uses, and never promises a
 *     date, a percentage or a partner.
 */

import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import { GAPS, renderGapsPage } from "../../scripts/zk-known-gaps.mjs";

const REPO = process.cwd();
const PAGE = join(REPO, "docs", "KNOWN-GAPS.md");
const page = readFileSync(PAGE, "utf8");

test("the committed page is fresh", () => {
  const run = spawnSync(process.execPath, [join(REPO, "scripts", "zk-known-gaps.mjs"), "--check"], { cwd: REPO, encoding: "utf8" });
  assert.equal(run.status, 0, `${run.stdout}${run.stderr}`);
  assert.match(run.stdout, /FRESH/);
  assert.equal(page, renderGapsPage());
});

test("every gap names a file that exists in the tree", () => {
  assert.ok(GAPS.length >= 10);
  for (const gap of GAPS) {
    assert.ok(gap.id.startsWith("GAP-"), `${gap.id} must be an addressable id`);
    assert.ok(existsSync(join(REPO, gap.evidence)), `${gap.id} points at a missing file: ${gap.evidence}`);
    assert.ok(page.includes(gap.evidence), `${gap.id} is not on the page`);
    assert.ok(page.includes(gap.absence), `${gap.id} does not state its absence on the page`);
  }
});

test("the page carries the scope sentence and the measured numbers", () => {
  assert.match(page, /L4 is RESEARCH and not claimable/);
  assert.match(page, /zkClaim:\*\* NONE/);
  assert.match(page, /NOT_BUILT/);
  assert.match(page, /files, 0 violations/);
});

test("the page makes no promise it cannot keep", () => {
  // The scope paragraph names partnerships and customers only to deny them, so
  // the banned list is about promises, not vocabulary.
  for (const banned of [/guarantee/i, /roadmap date/i, /Q[1-4] 20\d\d/i, /we will ship/i, /committed to deliver/i, /expected by/i]) {
    assert.doesNotMatch(page, banned, `the gaps page must not contain ${banned}`);
  }
  assert.doesNotMatch(page, /\b20\d\d-\d\d-\d\d\b/, "a generated page must not carry a date it will outlive");
});

test("removing a gap from the list would fail this contract", () => {
  const ids = new Set(GAPS.map((gap) => gap.id));
  for (const required of ["GAP-CIRCUIT", "GAP-PROVER", "GAP-VERIFIER", "GAP-BENCHMARK", "GAP-DISCLOSURE", "GAP-TIMING"]) {
    assert.ok(ids.has(required), `${required} must stay listed; deleting a gap is how a gap becomes invisible`);
  }
});
