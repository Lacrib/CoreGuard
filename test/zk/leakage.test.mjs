/**
 * CG-ZK/1 privacy-leakage conformance.
 *
 * A system that says "private" while leaking through logs, error messages,
 * metadata, public inputs or receipts is not a privacy system. This file turns
 * that sentence into checks over every surface we can actually produce today.
 *
 * HONEST SCOPE
 *   - Available now: envelope JSON, public inputs, error objects/messages,
 *     CLI stdout/stderr, and the demo's full emitted report.
 *   - NOT measured: timing side channels. There is no prover, so any timing
 *     assertion would be a fabricated measurement; this file asserts the
 *     REQUIREMENT is declared (TIMING: NOT_MEASURED) instead of pretending to
 *     test it.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  VERIFICATION_CODES,
  sealEnvelope,
  verifyEnvelope,
  scanForWitnessLeak,
  publicInputsHygiene,
} from "../../packages/zk-privacy/index.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SHA = (label) => `sha256:${Buffer.from(label).toString("hex").padEnd(64, "0").slice(0, 64)}`;
const RECEIPT = SHA("receipt");
const POLICY = SHA("policy");
const CIRCUIT = "cgzk1/execution/0.0.0-unimplemented";

/** Witness sentinels: values that must never appear on any public surface. */
const SENTINELS = Object.freeze([
  "SENTINEL_SPEND_AMOUNT_918273",
  "SENTINEL_COUNTERPARTY_QA-7741",
  "SENTINEL_PRINCIPAL_KEY_MR-X",
]);

const domain = () => ({
  chainId: 1116,
  networkDomain: "core-dao:mainnet",
  protocolVersion: "CGEP/1",
  policyHash: POLICY,
  receiptCommitment: RECEIPT,
  circuitVersion: CIRCUIT,
});

const envelope = () => sealEnvelope({
  proofFamily: "PRIVATE_SPENDING_LIMITS",
  privacyMode: "SELECTIVE_PRIVACY",
  proofSystemId: "GROTH16",
  domain: domain(),
  publicInputs: {
    claim: "spend-within-policy-limit",
    receiptCommitment: RECEIPT,
    policyHash: POLICY,
    circuitVersion: CIRCUIT,
    limitCommitment: SHA("limit"),
  },
});

test("surface 1 — the envelope itself carries no witness value", () => {
  const r = scanForWitnessLeak(envelope(), SENTINELS);
  assert.equal(r.ok, true, `envelope leaked: ${JSON.stringify(r.hits)}`);
});

test("surface 2 — public inputs are commitment-only by construction", () => {
  const e = envelope();
  assert.equal(publicInputsHygiene(e.publicInputs).ok, true);
  // The raw witness (amount, counterparty, principal) is simply not a legal
  // public-input shape: seal refuses it, and the gate refuses it again.
  for (const sentinel of SENTINELS) {
    assert.throws(
      () => sealEnvelope({
        proofFamily: "PRIVATE_SPENDING_LIMITS",
        privacyMode: "SELECTIVE_PRIVACY",
        proofSystemId: "GROTH16",
        domain: domain(),
        publicInputs: { claim: "spend-within-policy-limit", spendAmount: sentinel },
      }),
      (err) => err.code === VERIFICATION_CODES.PUBLIC_INPUTS_LEAK,
    );
  }
});

test("surface 3 — error objects and messages never echo a witness value", () => {
  const sentinel = SENTINELS[0];
  const cases = [
    () => sealEnvelope({ proofFamily: "NOPE", privacyMode: "SELECTIVE_PRIVACY", proofSystemId: "GROTH16", domain: domain(), publicInputs: {} }),
    () => sealEnvelope({ proofFamily: "PRIVATE_SPENDING_LIMITS", privacyMode: "SELECTIVE_PRIVACY", proofSystemId: "GROTH16", domain: { ...domain(), receiptCommitment: `sha256:${sentinel}` }, publicInputs: {} }),
    () => sealEnvelope({ proofFamily: "PRIVATE_SPENDING_LIMITS", privacyMode: "SELECTIVE_PRIVACY", proofSystemId: "GROTH16", domain: domain(), publicInputs: { claim: "x", spendAmount: sentinel } }),
    () => verifyEnvelope(null),
  ];
  for (const run of cases) {
    let caught = null;
    try { run(); } catch (e) { caught = e; }
    if (!caught) continue; // verifyEnvelope returns a verdict object, it does not throw
    const surface = { name: caught.name, code: caught.code, message: caught.message };
    assert.equal(scanForWitnessLeak(surface, SENTINELS).ok, true, `error surface leaked: ${JSON.stringify(surface)}`);
  }
});

test("surface 4 — refusal verdicts (the metadata a verifier stores) are witness-free", () => {
  const e = envelope();
  const verdicts = [
    verifyEnvelope(e, { receiptCommitment: SHA("other") }),
    verifyEnvelope(e, { chainId: 1, networkDomain: "evm:ethereum" }),
    verifyEnvelope(e, { circuitVersion: "cgzk1/execution/9.9.9" }),
    verifyEnvelope({ ...e, proofSystem: { id: "SUPER_SNARK", adapterVersion: null } }),
    verifyEnvelope(e, { receiptCommitment: RECEIPT }),
  ];
  for (const v of verdicts) {
    assert.equal(scanForWitnessLeak(v, SENTINELS).ok, true, `verdict metadata leaked: ${v.code}`);
  }
});

test("surface 5 — the demo's stdout and stderr never print a witness value", () => {
  const demo = join(REPO, "scripts", "zk-envelope-demo.mjs");
  let stdout = "";
  let stderr = "";
  try {
    stdout = execFileSync(process.execPath, [demo], { cwd: REPO, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  } catch (e) {
    stdout = String(e.stdout || "");
    stderr = String(e.stderr || "");
  }
  assert.ok(stdout.length > 0, "the demo must emit its report");
  assert.equal(scanForWitnessLeak(stdout, SENTINELS).ok, true, "demo stdout leaked a witness sentinel");
  assert.equal(scanForWitnessLeak(stderr, SENTINELS).ok, true, "demo stderr leaked a witness sentinel");
});

test("surface 6 — the spec declares timing leakage as NOT measured, not as tested", () => {
  const spec = readFileSync(join(REPO, "spec", "zk-threat-model-v0.1.md"), "utf8");
  assert.match(spec, /TIMING[^\n]*NOT_MEASURED/i, "the threat model must declare timing as NOT_MEASURED (no prover exists)");
  assert.match(spec, /privacy/i);
  assert.match(spec, /confidentiality/i);
  assert.match(spec, /zero[- ]knowledge/i);
});
