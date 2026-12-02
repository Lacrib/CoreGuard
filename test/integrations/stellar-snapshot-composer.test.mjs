import test from "node:test";
import assert from "node:assert/strict";

import {
  COMPOSER_SPEC, COMPOSER_BOUNDARY, composeSmartAccountSnapshot,
} from "../../packages/agent-commerce/stellar-snapshot-composer.mjs";
import { fromSmartAccountSnapshot } from "../../packages/agent-commerce/smart-account-adapter.mjs";
import {
  verifyStellarSmartAccountSigners, verifyStellarMultisigThresholds, verifyStellarSorobanAuthEntry,
} from "../../packages/agent-commerce/wave6.mjs";

const HASH = "sha256:" + "ab".repeat(32);
const CONTRACT = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
const RULES = ["CTHRESHOLD", "CWEIGHTED", "CSPEND", "CCUSTOM"];

function input(overrides = {}) {
  const base = {
    network: "testnet",
    accountId: "CSYNTHETICACCOUNT",
    masterWeight: 0,
    rule: {
      id: "rule-synthetic",
      readLedger: "1000",
      contextType: "transfer",
      validUntil: "2000",
      signers: [
        { address: "GSESSION", kind: "Delegated", weight: "1" },
        { address: "GPASSKEY", kind: "Delegated", weight: "2" },
      ],
      policies: [...RULES],
    },
    policyClients: [
      { address: "CTHRESHOLD", kind: "threshold", readLedger: "1000", state: { thresholds: { low: "1", medium: "2", high: "3" } } },
      { address: "CWEIGHTED", kind: "weighted", readLedger: "1000", state: { weight: "1" } },
      { address: "CSPEND", kind: "spendinglimit", readLedger: "1000", state: { weight: "1", limit: "500", window: "day" } },
      { address: "CCUSTOM", kind: "custom", readLedger: "1000", state: { weight: "1", descriptor: { type: "regex", constraints: ["^G[A-Z2-7]{55}$"] } } },
    ],
    authorization: {
      currentLedger: "1000",
      contractId: CONTRACT,
      functionName: "transfer",
      argsDigest: HASH,
      signatureExpirationLedger: "1200",
      rootInvocation: true,
      subInvocations: [],
    },
  };
  return { ...base, ...overrides };
}

test("composition carries every declared policy and does not flatten custom constraints", () => {
  const r = composeSmartAccountSnapshot(input());
  assert.equal(r.ok, true, JSON.stringify(r.error));
  assert.equal(r.spec, COMPOSER_SPEC);
  assert.deepEqual(r.composition.ledgers.policyClients, ["1000"]);
  assert.equal(r.composition.ledgers.agreement, "CALLER_ASSERTED_SAME_LEDGER");
  assert.equal(r.composition.policyEvidence.length, 4);
  assert.deepEqual(r.composition.policyEvidence.find((p) => p.kind === "spendinglimit").limit, "500");
  assert.deepEqual(r.composition.policyEvidence.find((p) => p.kind === "custom").descriptor.constraints, ["^G[A-Z2-7]{55}$"]);
  assert.equal(r.composition.snapshotSignerCount, 5);
  assert.equal(r.snapshot.signers.length, 5);
  assert.equal(r.snapshot.presentedSigners.length, 5);
  assert.equal(r.snapshot.signers.find((s) => s.key === "CCUSTOM").kind, "POLICY_CUSTOM");
  assert.equal(r.compositionDigest, "sha256:20c0d9472b6e925a6ba234d94466cad11bcfdd6651333d8ca5724d1e79c4fb07");
});

test("ledger skew is a refusal, not a snapshot with an optimistic pass", () => {
  const bad = input();
  bad.rule.readLedger = "1000";
  bad.policyClients[1].readLedger = "1001";
  bad.authorization.currentLedger = "1000";
  const r = composeSmartAccountSnapshot(bad);
  assert.equal(r.ok, false);
  assert.equal(r.error.code, "LEDGER_SKEW");
  assert.equal(r.snapshot, undefined);
  assert.deepEqual(r.error.ledgers, {
    rule: "1000", policyClients: ["1000", "1001"], authorization: "1000",
  });
});

test("declared and supplied policies must match exactly", () => {
  const missing = input();
  missing.rule.policies = [...RULES, "CMISSING"];
  assert.equal(composeSmartAccountSnapshot(missing).error.code, "POLICY_CLIENT_MISSING");

  const extra = input();
  extra.policyClients.push({ address: "CEXTRA", kind: "weighted", readLedger: "1000", state: { weight: "1" } });
  assert.equal(composeSmartAccountSnapshot(extra).error.code, "UNDECLARED_POLICY_CLIENT");
});

test("a custom policy without a caller-supplied descriptor is refused", () => {
  const bad = input();
  delete bad.policyClients[3].state.descriptor;
  const r = composeSmartAccountSnapshot(bad);
  assert.equal(r.ok, false);
  assert.equal(r.error.code, "CUSTOM_POLICY_DESCRIPTOR_REQUIRED");
  assert.equal(r.snapshot, undefined);
});

test("changing a supplied weight changes both digests", () => {
  const a = composeSmartAccountSnapshot(input());
  const changed = input();
  changed.policyClients[1].state.weight = "2";
  const b = composeSmartAccountSnapshot(changed);
  assert.notEqual(a.compositionDigest, b.compositionDigest);
  assert.notEqual(fromSmartAccountSnapshot(a.snapshot).snapshotDigest, fromSmartAccountSnapshot(b.snapshot).snapshotDigest);
});

test("the composed snapshot maps into the three CG-W6/1 checks and states its boundary", () => {
  const r = composeSmartAccountSnapshot(input());
  assert.equal(r.ok, true);
  assert.deepEqual(COMPOSER_BOUNDARY, { networkCall: "NOT_PERFORMED", integrationStatus: "NOT_BUILT", statement: "caller-supplied evidence only; VERIFIED != SAFE" });
  assert.ok(r.notEstablished.some((s) => s.includes("atomic cross-ledger read")));
  assert.ok(!r.notEstablished.some((s) => s.toLowerCase().includes("verified")));

  const mapped = fromSmartAccountSnapshot(r.snapshot);
  assert.equal(mapped.ok, true, JSON.stringify(mapped.error));
  assert.equal(mapped.toolCalls.length, 3);
  const tools = {
    coreguard_verify_stellar_smart_account_signers: verifyStellarSmartAccountSigners,
    coreguard_verify_stellar_multisig_thresholds: verifyStellarMultisigThresholds,
    coreguard_verify_stellar_soroban_auth_entry: verifyStellarSorobanAuthEntry,
  };
  for (const call of mapped.toolCalls) {
    assert.equal(tools[call.name](call.arguments).verdict, "PASS", call.name);
  }
});
