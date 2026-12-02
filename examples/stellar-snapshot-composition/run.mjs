#!/usr/bin/env node
/**
 * Caller-side composition of a smart-account snapshot — synthetic example.
 *
 * The kit is not imported and no RPC is made. A caller that has already read
 * `kit.rules.get(ruleId)` and the relevant `kit.policyClients` supplies those
 * reads here, together with an authorization entry. The composer refuses
 * ledger skew and custom policies without a caller-supplied descriptor, then
 * hands a snapshot to the existing adapter, which maps it into the three
 * CG-W6/1 checks. Those checks run locally here and their verdicts are printed.
 * VERIFIED != SAFE.
 *
 * Run: node examples/stellar-snapshot-composition/run.mjs
 */

import {
  COMPOSER_SPEC, COMPOSER_BOUNDARY, composeSmartAccountSnapshot,
} from "../../packages/agent-commerce/stellar-snapshot-composer.mjs";
import { fromSmartAccountSnapshot } from "../../packages/agent-commerce/smart-account-adapter.mjs";
import {
  verifyStellarSmartAccountSigners, verifyStellarMultisigThresholds, verifyStellarSorobanAuthEntry,
} from "../../packages/agent-commerce/wave6.mjs";

const ARGS_DIGEST = `sha256:${"ab".repeat(32)}`;
const CONTRACT = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

const callerSupplied = {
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
    policies: ["CTHRESHOLD", "CWEIGHTED", "CSPEND", "CCUSTOM"],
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
    argsDigest: ARGS_DIGEST,
    signatureExpirationLedger: "1200",
    rootInvocation: true,
    subInvocations: [],
  },
};

const composed = composeSmartAccountSnapshot(callerSupplied);
if (!composed.ok) {
  console.error(`composer refused: ${composed.error.code} — ${composed.error.detail}`);
  process.exit(1);
}
const mapped = fromSmartAccountSnapshot(composed.snapshot);
if (!mapped.ok) {
  console.error(`adapter refused: ${mapped.error.code} — ${mapped.error.detail}`);
  process.exit(1);
}

console.log(`spec:              ${COMPOSER_SPEC}`);
console.log(`rule:              ${composed.composition.ruleId}`);
console.log(`ledger (asserted): ${composed.composition.ledgers.rule}`);
console.log(`policy kinds:      ${composed.composition.policyEvidence.map((p) => p.kind).join(", ")}`);
console.log(`custom descriptor: ${JSON.stringify(composed.composition.policyEvidence.find((p) => p.kind === "custom").descriptor)}`);
console.log(`composition digest: ${composed.compositionDigest}`);
console.log(`adapter digest:     ${mapped.snapshotDigest}`);
const tools = {
  coreguard_verify_stellar_smart_account_signers: verifyStellarSmartAccountSigners,
  coreguard_verify_stellar_multisig_thresholds: verifyStellarMultisigThresholds,
  coreguard_verify_stellar_soroban_auth_entry: verifyStellarSorobanAuthEntry,
};
let allPassed = true;
console.log("");
for (const call of mapped.toolCalls) {
  const result = tools[call.name](call.arguments);
  if (result.verdict !== "PASS") allPassed = false;
  console.log(call.name);
  console.log(`  verdict: ${result.verdict}   status: ${result.status}`);
  if (result.failed?.length) console.log(`  failed:  ${result.failed.join(", ")}`);
}
console.log("");
console.log(allPassed ? "all three checks passed" : "one or more checks did not pass");
console.log("");
console.log("not established:");
for (const line of composed.notEstablished) console.log(`  - ${line}`);
console.log("");
console.log(`boundary: ${COMPOSER_BOUNDARY.statement}`);
process.exit(allPassed ? 0 : 1);
