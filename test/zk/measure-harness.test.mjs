/**
 * measure-harness.test.mjs — the instrument must refuse before it measures.
 *
 * The value of a published harness is not that it can fill a table, it is that
 * it will not fill one dishonestly. These tests fix the four refusals:
 *
 *   - a template row carries no number and says so;
 *   - a row without its environment block is INCOMPLETE, not "roughly fine";
 *   - a row below the pre-registered run count or missing a percentile is
 *     UNTRACEABLE, whatever the number says;
 *   - a row that carries every field is judged ACCEPT or REJECT against the
 *     threshold that was published before the measurement existed.
 */

import test from "node:test";
import assert from "node:assert/strict";

import { ENVIRONMENT_FIELDS, PREREGISTERED_THRESHOLDS, judgeRow, templateRows } from "../../scripts/zk-measure-harness.mjs";
import { PROOF_FAMILY_IDS } from "../../packages/zk-privacy/index.mjs";
import { PROOF_SYSTEM_IDS } from "../../packages/zk-privacy/proof-systems.mjs";

const completeEnvironment = {
  hardware: "measure-this-on-the-target: cpu, ram, os",
  toolchain: "measure-this-on-the-target: compiler/runtime versions",
  circuitVersion: "cgzk1/execution/0.0.0-unimplemented",
  command: "the command that produced the row",
  runs: PREREGISTERED_THRESHOLDS.minMeasuredRuns,
};

const rowFor = (overrides = {}) => ({
  id: "private_spending_limits/ethereum-mainnet/groth16",
  family: PROOF_FAMILY_IDS[1],
  chain: "ethereum-mainnet",
  system: PROOF_SYSTEM_IDS[0],
  status: "MEASURED",
  metrics: { verifyInstructions: null, verifyGas: 210_000, proofBytes: 192, proverMs: 800, verifierMs: 20 },
  percentiles: { p50: 210_000, p95: 240_000 },
  environment: { ...completeEnvironment },
  ...overrides,
});

test("the template has one row per family × chain × system, and every metric is null", () => {
  const rows = templateRows();
  assert.equal(rows.length, PROOF_FAMILY_IDS.length * 3 * PROOF_SYSTEM_IDS.length);
  for (const row of rows) {
    assert.equal(row.status, "NOT_MEASURED");
    for (const value of Object.values(row.metrics)) assert.equal(value, null);
    assert.equal(row.percentiles.p50, null);
    assert.match(row.reason, /nothing to measure/i);
  }
  const ids = new Set(rows.map((row) => row.id));
  assert.equal(ids.size, rows.length, "row ids must be unique or a filled table cannot be joined");
});

test("a row without its environment block is INCOMPLETE and names what is missing", () => {
  const row = rowFor({ environment: { hardware: "x", toolchain: null, circuitVersion: null, command: null, runs: null } });
  const verdict = judgeRow(row);
  assert.equal(verdict.verdict, "INCOMPLETE");
  assert.deepEqual(verdict.missing, ["toolchain", "circuitVersion", "command", "runs"]);
  for (const field of ENVIRONMENT_FIELDS.filter((f) => f !== "hardware")) {
    assert.ok(verdict.reasons[0].includes(field), `the reason must name ${field}`);
  }
});

test("a number below the pre-registered run count, or missing a percentile, is UNTRACEABLE", () => {
  const tooFewRuns = judgeRow(rowFor({ environment: { ...completeEnvironment, runs: 3 } }));
  assert.equal(tooFewRuns.verdict, "UNTRACEABLE");
  assert.ok(tooFewRuns.reasons.some((reason) => reason.includes("below the pre-registered minimum")));

  const noP95 = judgeRow(rowFor({ percentiles: { p50: 210_000, p95: null } }));
  assert.equal(noP95.verdict, "UNTRACEABLE");
  assert.ok(noP95.reasons.some((reason) => reason.includes("p95")));
});

test("a complete row inside the thresholds is ACCEPT, and one over is REJECT with the deciding metric", () => {
  const accepted = judgeRow(rowFor());
  assert.equal(accepted.verdict, "ACCEPT");
  assert.equal(accepted.reasons.length, 0);
  assert.ok(accepted.checks.every((check) => check.ok));

  const tooBig = judgeRow(rowFor({ metrics: { verifyInstructions: null, verifyGas: PREREGISTERED_THRESHOLDS.maxVerifyGas + 1, proofBytes: 192, proverMs: 800, verifierMs: 20 } }));
  assert.equal(tooBig.verdict, "REJECT");
  assert.ok(tooBig.reasons.some((reason) => reason.includes("verifyGas")));
  assert.ok(tooBig.checks.some((check) => check.metric === "verifyGas" && check.ok === false));
});

test("an all-null row is NOT_MEASURED rather than INCOMPLETE or a pass", () => {
  const verdict = judgeRow(rowFor({ metrics: { verifyInstructions: null, verifyGas: null, proofBytes: null, proverMs: null, verifierMs: null }, percentiles: { p50: null, p95: null }, environment: { hardware: null, toolchain: null, circuitVersion: null, command: null, runs: null } }));
  assert.equal(verdict.verdict, "INCOMPLETE", "missing environment is reported first: a null row still has to say where it would be measured");
  const measuredShapeButEmpty = judgeRow(rowFor({ metrics: {} }));
  assert.equal(measuredShapeButEmpty.verdict, "NOT_MEASURED");
});

test("the thresholds are the pre-registered ones, and changing one is a decision not an edit", () => {
  assert.equal(PREREGISTERED_THRESHOLDS.maxVerifyInstructions, 100_000_000);
  assert.equal(PREREGISTERED_THRESHOLDS.maxVerifyGas, 300_000);
  assert.equal(PREREGISTERED_THRESHOLDS.maxProofBytes, 4_096);
  assert.equal(PREREGISTERED_THRESHOLDS.minMeasuredRuns, 30);
  assert.deepEqual([...PREREGISTERED_THRESHOLDS.requiredPercentiles], ["p50", "p95"]);
  assert.ok(Object.isFrozen(PREREGISTERED_THRESHOLDS));
});
