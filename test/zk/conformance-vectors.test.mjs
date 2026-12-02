/**
 * conformance-vectors.test.mjs — the corpus is only worth publishing if a
 * stranger can reproduce it, so these tests reproduce it here first.
 *
 * Three properties are checked:
 *   - the committed corpus is exactly what the gate produces today (no drift
 *     between the specification, the code and the vectors);
 *   - every `verify` vector replays to its recorded verdict and code, using the
 *     committed envelope bytes rather than a regenerated one;
 *   - every `seal` vector still refuses with the recorded code.
 *
 * A vector that cannot fail is not a vector, so the replay asserts the exact
 * code string — `INVALID` with the wrong reason is a divergence.
 */

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import { sealEnvelope, verifyEnvelope } from "../../packages/zk-privacy/index.mjs";

const REPO = process.cwd();
const CORPUS_PATH = join(REPO, "conformance", "vectors.v0.1.json");
const GENERATOR = join(REPO, "scripts", "zk-conformance-vectors.mjs");

const corpus = JSON.parse(readFileSync(CORPUS_PATH, "utf8"));
const verifyVectors = corpus.vectors.filter((vector) => vector.kind === "verify");
const sealVectors = corpus.vectors.filter((vector) => vector.kind === "seal");

test("the committed corpus is fresh: regenerating it produces these bytes", () => {
  const run = spawnSync(process.execPath, [GENERATOR, "--check"], { cwd: REPO, encoding: "utf8" });
  assert.equal(run.status, 0, `${run.stdout}${run.stderr}`);
  assert.match(run.stdout, /FRESH/);
});

test("the corpus names its protocol, its backend and its own contract", () => {
  assert.equal(corpus.schema, "CG-ZK-1-CONFORMANCE/0.1");
  assert.equal(corpus.protocol, "CG-ZK/1");
  assert.equal(corpus.zkClaim, "NONE");
  assert.equal(corpus.proofBackend, "NOT_BUILT");
  assert.equal(corpus.count, corpus.vectors.length);
  assert.ok(corpus.count >= 10, "a corpus this small cannot decide a second implementation");
  assert.match(corpus.runnerContract.divergence, /finding/);
  assert.match(corpus.runnerContract.forbidden, /no backend/i);
});

test("every committed verify vector replays to its recorded code and verdict", () => {
  assert.ok(verifyVectors.length >= 8);
  for (const vector of verifyVectors) {
    const result = verifyEnvelope(vector.envelope, vector.expectation);
    assert.equal(result.bindingVerdict, vector.expected.bindingVerdict, `${vector.id}: bindingVerdict`);
    assert.equal(result.verdict, vector.expected.verdict, `${vector.id}: verdict`);
    assert.equal(result.code ?? null, vector.expected.code, `${vector.id}: code`);
    assert.equal(result.l4Verdict, vector.expected.l4Verdict, `${vector.id}: l4Verdict`);
    assert.equal(result.zkClaim, "NONE", `${vector.id}: zkClaim must never move`);
  }
});

test("every committed seal vector still refuses with the recorded code", () => {
  assert.ok(sealVectors.length >= 1);
  for (const vector of sealVectors) {
    let code = "NO_REFUSAL";
    try {
      sealEnvelope({ ...vector.input, disclosures: [] });
    } catch (error) {
      code = error.code ?? "THREW_WITHOUT_CODE";
    }
    assert.equal(code, vector.expected.sealCode, `${vector.id}: seal code`);
    assert.notEqual(code, "NO_REFUSAL", `${vector.id}: a seal vector that seals is not a vector`);
  }
});

test("the corpus spans the refusal classes it claims, by code", () => {
  const codes = new Set(verifyVectors.map((vector) => vector.expected.code).filter(Boolean));
  for (const required of ["ENVELOPE_INVALID", "COMMITMENT_MISMATCH", "POLICY_MISMATCH", "DOMAIN_MISMATCH", "CIRCUIT_VERSION_MISMATCH"]) {
    assert.ok(codes.has(required), `the corpus has no ${required} vector`);
  }
  const families = new Set(verifyVectors.map((vector) => vector.envelope.proofFamily));
  assert.equal(families.size, 3, "all three families need a positive vector");
  const chains = new Set(verifyVectors.map((vector) => vector.envelope.domain.networkDomain));
  assert.ok(chains.size >= 2, "cross-chain separation needs at least two networks in the corpus");
});

test("no vector offers a passing proof verdict, and the fake-proof case proves the point", () => {
  for (const vector of verifyVectors) {
    assert.notEqual(vector.expected.verdict, "VERIFIED", `${vector.id}: no vector may record a proven verdict`);
    assert.ok(["NOT_PROVEN", "INVALID"].includes(vector.expected.verdict), `${vector.id}: unexpected verdict ${vector.expected.verdict}`);
  }
  const fake = verifyVectors.find((vector) => vector.id === "unbound-but-valid/fake-proof-bytes");
  assert.ok(fake, "the unbound-but-valid class must be in the corpus");
  assert.equal(fake.expected.bindingVerdict, "VERIFIED");
  assert.equal(fake.expected.verdict, "NOT_PROVEN");
});
