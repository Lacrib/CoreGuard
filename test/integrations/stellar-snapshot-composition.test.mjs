import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { fromSmartAccountSnapshot } from "../../packages/agent-commerce/smart-account-adapter.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SOURCE = readFileSync(ROOT + "packages/agent-commerce/smart-account-adapter.mjs", "utf8");
const DOC = readFileSync(ROOT + "docs/stellar-snapshot-composition.md", "utf8");
const ADAPTER_DOC = readFileSync(ROOT + "packages/agent-commerce/README.md", "utf8");
const adapterSection = (() => {
  const start = ADAPTER_DOC.indexOf("### Where the snapshot comes from");
  if (start === -1) return "";
  const end = ADAPTER_DOC.indexOf("\n## ", start);
  return ADAPTER_DOC.slice(start, end === -1 ? undefined : end);
})();
const HASH = "sha256:" + "ab".repeat(32);
const CONTRACT = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

test("the snapshot boundary stays on the consumer side of the kit", () => {
  assert.ok(!SOURCE.includes("fetch("), "adapter must not fetch");
  assert.ok(!SOURCE.includes("simulateTransaction"), "adapter must not read ledger state");
  assert.ok(!SOURCE.includes("kit.rules.get"), "adapter must not call the kit");
  assert.ok(DOC.includes("kit.rules.get(ruleId)") && DOC.includes("kit.policyClients"));
  assert.ok(DOC.includes("policy contract addresses only"));
  assert.ok(DOC.includes("separate `simulateTransaction` calls"));
  assert.ok(adapterSection.includes("kit.rules.get(ruleId)"), "adapter README must name the rule lookup");
  assert.ok(adapterSection.includes("kit.policyClients"), "adapter README must name the policy clients");
  assert.ok(adapterSection.includes("different ledgers"), "adapter README must state the reads can land on different ledgers");
});

test("a caller-composed snapshot maps to three tool calls and a tamper-visible digest", () => {
  const snapshot = {
    network: "testnet",
    accountId: "CACCOUNT",
    masterWeight: 0,
    thresholds: { low: 1, medium: 2, high: 3 },
    signers: [
      { key: "GSESSION", kind: "session_key", weight: 1 },
      { key: "GPASSKEY", kind: "passkey", weight: 2 },
    ],
    soroban: {
      entry: {
        contractId: CONTRACT, functionName: "transfer", argsDigest: HASH,
        signatureExpirationLedger: "2000", rootInvocation: true, subInvocations: [],
      },
      expected: { contractId: CONTRACT, functionName: "transfer", argsDigest: HASH },
      currentLedger: 1990,
    },
  };
  const a = fromSmartAccountSnapshot(snapshot);
  assert.equal(a.ok, true, JSON.stringify(a.error));
  assert.equal(a.toolCalls.length, 3);
  const changed = structuredClone(snapshot);
  changed.signers[1].weight = 3;
  assert.notEqual(fromSmartAccountSnapshot(changed).snapshotDigest, a.snapshotDigest);
});

test("the offline composition example runs the whole path end to end", () => {
  const r = spawnSync("node", ["examples/stellar-snapshot-composition/run.mjs"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /composition digest: sha256:20c0d9472b6e925a6ba234d94466cad11bcfdd6651333d8ca5724d1e79c4fb07/);
  assert.match(r.stdout, /adapter digest:     sha256:a106b4e0557491168f259b4f57e214b25a36983e75da646145d1db7e96a5481b/);
  assert.match(r.stdout, /coreguard_verify_stellar_smart_account_signers[\s\S]*verdict: PASS/);
  assert.match(r.stdout, /coreguard_verify_stellar_multisig_thresholds[\s\S]*verdict: PASS/);
  assert.match(r.stdout, /coreguard_verify_stellar_soroban_auth_entry[\s\S]*verdict: PASS/);
  assert.match(r.stdout, /all three checks passed/);
  assert.match(r.stdout, /atomic cross-ledger read/);
});
