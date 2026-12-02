/**
 * Caller-side composition of a Stellar smart-account snapshot.
 *
 * The smart-account kit deliberately does not ship `kit.snapshot(ruleId)`:
 * `ContextRule.policies` holds addresses, not types or ABIs, and `rules.get`
 * plus `policyClients` are separate `simulateTransaction` reads that can land
 * on different ledgers. This module lives on the consumer side and does not
 * hide either fact. The caller supplies the already-read rule, the already-read
 * policy clients and the authorization entry; the module requires an explicit
 * policy kind and descriptor from the caller, refuses ledger skew instead of
 * pretending an atomic read, and emits the snapshot shape consumed by
 * `fromSmartAccountSnapshot`.
 *
 * No network call, no signing, no deployment, no authorization decision.
 * VERIFIED != SAFE.
 */

import { createHash } from "node:crypto";

export const COMPOSER_SPEC = "CG-W6/1-SNAPSHOT-COMPOSER";

export const COMPOSER_BOUNDARY = Object.freeze({
  networkCall: "NOT_PERFORMED",
  integrationStatus: "NOT_BUILT",
  statement: "caller-supplied evidence only; VERIFIED != SAFE",
});

const NETWORKS = new Set(["testnet", "mainnet", "futurenet"]);
const POLICY_KINDS = new Set(["threshold", "weighted", "spendinglimit", "custom"]);

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const str = (v) => (typeof v === "string" ? v : "");
const upper = (v) => str(v).toUpperCase();

function intOf(v) {
  if (typeof v === "bigint") return v;
  if (typeof v === "number" && Number.isSafeInteger(v)) return BigInt(v);
  if (typeof v === "string" && /^-?\d+$/.test(v.trim())) return BigInt(v.trim());
  return null;
}

function ledgerOf(v) {
  const n = intOf(v);
  return n !== null && n >= 0n ? n.toString() : null;
}

function normalize(v) {
  if (typeof v === "bigint") return v.toString();
  if (Array.isArray(v)) return v.map(normalize);
  if (isObj(v)) {
    const out = {};
    for (const key of Object.keys(v).sort()) {
      if (v[key] !== undefined) out[key] = normalize(v[key]);
    }
    return out;
  }
  return v === undefined ? null : v;
}

function canonical(v) {
  return JSON.stringify(normalize(v));
}

function digest(v) {
  return "sha256:" + createHash("sha256").update(Buffer.from(canonical(v), "utf8")).digest("hex");
}

function refuse(code, detail, extra = {}) {
  return {
    ok: false,
    spec: COMPOSER_SPEC,
    error: { code, detail, ...extra },
    notEstablished: [
      "issuer identity: the caller supplied no pinned signing key",
      "atomic cross-ledger read: this module never reads the network",
      "authorization decision: evidence is reshaped, not approved",
    ],
  };
}

/**
 * @param {object} input caller-supplied rule, policy clients, authorization entry
 * @returns {{ok:true, spec, snapshot, composition, compositionDigest, notEstablished} |
 *           {ok:false, spec, error, notEstablished}}
 */
export function composeSmartAccountSnapshot(input) {
  if (!isObj(input)) return refuse("INVALID_INPUT", "composition input must be an object");

  const network = str(input.network).toLowerCase();
  if (!NETWORKS.has(network)) return refuse("UNSUPPORTED_NETWORK", "network must be testnet, mainnet or futurenet", "network");
  const accountId = str(input.accountId);
  if (!accountId) return refuse("MISSING_ACCOUNT_ID", "accountId is required", "accountId");

  const masterWeight = intOf(input.masterWeight);
  if (masterWeight === null || masterWeight < 0n) {
    return refuse("INVALID_MASTER_WEIGHT", "masterWeight must be a non-negative integer", "masterWeight");
  }

  const rule = input.rule;
  if (!isObj(rule)) return refuse("RULE_MISSING", "rule is required", "rule");
  const ruleId = str(rule.id) || str(rule.ruleId);
  if (!ruleId) return refuse("RULE_ID_MISSING", "rule.id is required", "rule.id");
  const ruleLedger = ledgerOf(rule.readLedger);
  if (ruleLedger === null) {
    return refuse("RULE_LEDGER_MISSING", "rule.readLedger is required; rules.get is a separate read", "rule.readLedger");
  }

  const policies = Array.isArray(rule.policies) ? rule.policies.map(str).filter(Boolean) : [];
  if (policies.length === 0) return refuse("NO_POLICIES", "rule.policies must name at least one policy contract", "rule.policies");
  if (new Set(policies).size !== policies.length) {
    return refuse("DUPLICATE_POLICY", "rule.policies contains a duplicate address", "rule.policies");
  }

  const signers = [];
  const signerKeys = new Set();
  const rawSigners = Array.isArray(rule.signers) ? rule.signers : [];
  for (const [i, s] of rawSigners.entries()) {
    if (!isObj(s)) return refuse("INVALID_RULE_SIGNER", `rule.signers[${i}] must be an object`, `rule.signers[${i}]`);
    const key = str(s.address) || str(s.key) || str(s.publicKey) || str(s.keyData);
    if (!key) return refuse("SIGNER_KEY_MISSING", `rule.signers[${i}] has no key`, `rule.signers[${i}].key`);
    const weight = intOf(s.weight);
    if (weight === null || weight < 0n) {
      return refuse("SIGNER_WEIGHT_MISSING", `rule.signers[${i}].weight must be a non-negative integer`, `rule.signers[${i}].weight`);
    }
    if (signerKeys.has(key)) {
      return refuse("DUPLICATE_RULE_SIGNER", `signer ${key} appears more than once`, "rule.signers");
    }
    const rawKind = str(s.kind);
    const kind = /^external$/i.test(rawKind) ? "EXTERNAL"
      : /^delegated$/i.test(rawKind) ? "DELEGATED"
        : (upper(rawKind) || "ED25519");
    signerKeys.add(key);
    signers.push({ key, kind, weight: weight.toString() });
  }
  if (signers.length === 0) return refuse("NO_RULE_SIGNERS", "rule.signers must not be empty", "rule.signers");

  const rawClients = Array.isArray(input.policyClients) ? input.policyClients : [];
  if (rawClients.length === 0) return refuse("NO_POLICY_CLIENTS", "policyClients are required", "policyClients");
  const clients = [];
  const byAddress = new Map();
  for (const [i, c] of rawClients.entries()) {
    if (!isObj(c)) return refuse("INVALID_POLICY_CLIENT", `policyClients[${i}] must be an object`, `policyClients[${i}]`);
    const address = str(c.address) || str(c.policyId);
    if (!address) return refuse("POLICY_ADDRESS_MISSING", `policyClients[${i}] has no address`, `policyClients[${i}].address`);
    const kind = str(c.kind).toLowerCase();
    if (!POLICY_KINDS.has(kind)) {
      return refuse("UNSUPPORTED_POLICY_KIND", `policyClients[${i}].kind is not supported`, `policyClients[${i}].kind`);
    }
    const readLedger = ledgerOf(c.readLedger);
    if (readLedger === null) {
      return refuse("POLICY_LEDGER_MISSING", `policyClients[${i}].readLedger is required`, `policyClients[${i}].readLedger`);
    }
    if (byAddress.has(address)) {
      return refuse("DUPLICATE_POLICY_CLIENT", `policy client ${address} appears more than once`, "policyClients");
    }
    const client = { address, kind, readLedger, state: isObj(c.state) ? c.state : {} };
    clients.push(client);
    byAddress.set(address, client);
  }
  for (const address of policies) {
    if (!byAddress.has(address)) {
      return refuse("POLICY_CLIENT_MISSING", `no policy client for declared policy ${address}`, address);
    }
  }
  for (const client of clients) {
    if (!policies.includes(client.address)) {
      return refuse("UNDECLARED_POLICY_CLIENT", `policy client ${client.address} is not in rule.policies`, client.address);
    }
  }

  const auth = input.authorization;
  if (!isObj(auth)) return refuse("AUTHORIZATION_MISSING", "authorization is required", "authorization");
  const authLedger = ledgerOf(auth.currentLedger);
  if (authLedger === null) {
    return refuse("AUTH_LEDGER_MISSING", "authorization.currentLedger is required", "authorization.currentLedger");
  }
  const policyLedgers = [...new Set(clients.map((c) => c.readLedger))];
  const ledgers = { rule: ruleLedger, policyClients: policyLedgers, authorization: authLedger };
  if (policyLedgers.length !== 1 || policyLedgers[0] !== ruleLedger || authLedger !== ruleLedger) {
    return refuse("LEDGER_SKEW", "the separate reads do not name one ledger; no atomic snapshot is claimed", { ledgers });
  }

  const thresholdClients = clients.filter((c) => c.kind === "threshold");
  if (thresholdClients.length !== 1) {
    return refuse("THRESHOLD_POLICY_REQUIRED", "exactly one threshold policy client is required", "policyClients");
  }
  const thresholdState = isObj(thresholdClients[0].state.thresholds) ? thresholdClients[0].state.thresholds : {};
  const low = intOf(thresholdState.low);
  const medium = intOf(thresholdState.medium);
  const high = intOf(thresholdState.high);
  if (low === null || medium === null || high === null || low < 0n || medium < 0n || high < 0n) {
    return refuse("INVALID_THRESHOLDS", "threshold state needs low, medium and high non-negative integers", "policyClients.threshold");
  }
  if (!(medium >= low && high >= medium && high > 0n)) {
    return refuse("THRESHOLD_ORDER", "thresholds must satisfy low <= medium <= high and high > 0", "policyClients.threshold");
  }
  const thresholds = { low: low.toString(), medium: medium.toString(), high: high.toString() };

  const policySigners = [];
  const policyEvidence = [];
  for (const client of clients) {
    const ev = { address: client.address, kind: client.kind, readLedger: client.readLedger, state: client.state };
    if (client.kind === "threshold") {
      ev.thresholds = { ...thresholds };
    } else if (client.kind === "weighted") {
      const weight = intOf(client.state.weight);
      if (weight === null || weight < 0n) {
        return refuse("POLICY_WEIGHT_MISSING", `${client.address} needs a non-negative weight`, client.address);
      }
      ev.weight = weight.toString();
      policySigners.push({ key: client.address, kind: "POLICY_WEIGHTED", weight: weight.toString() });
    } else if (client.kind === "spendinglimit") {
      const weight = intOf(client.state.weight);
      const limit = intOf(client.state.limit);
      const window = str(client.state.window);
      if (weight === null || weight < 0n || limit === null || limit < 0n || !window) {
        return refuse("SPENDING_LIMIT_INCOMPLETE", `${client.address} needs weight, limit and window`, client.address);
      }
      ev.weight = weight.toString();
      ev.limit = limit.toString();
      ev.window = window;
      policySigners.push({ key: client.address, kind: "POLICY_SPENDING_LIMIT", weight: weight.toString() });
    } else {
      const descriptor = isObj(client.state.descriptor) ? client.state.descriptor : null;
      const weight = intOf(client.state.weight);
      if (!descriptor || !str(descriptor.type) || !Array.isArray(descriptor.constraints) || weight === null || weight < 0n) {
        return refuse("CUSTOM_POLICY_DESCRIPTOR_REQUIRED",
          `${client.address} needs a caller-supplied descriptor with type and constraints, plus weight`, client.address);
      }
      ev.weight = weight.toString();
      ev.descriptor = descriptor;
      policySigners.push({ key: client.address, kind: "POLICY_CUSTOM", weight: weight.toString() });
    }
    policyEvidence.push(ev);
  }

  for (const ps of policySigners) {
    if (signerKeys.has(ps.key)) {
      return refuse("POLICY_KEY_COLLISION", `policy address ${ps.key} is also an account signer`, ps.key);
    }
  }

  const snapshotSigners = [...signers, ...policySigners];
  const presentedBase = input.presentedSigners === undefined
    ? snapshotSigners.map((s) => ({ ...s }))
    : (Array.isArray(input.presentedSigners) ? input.presentedSigners : []);
  if (!Array.isArray(input.presentedSigners) && input.presentedSigners !== undefined) {
    return refuse("INVALID_PRESENTED_SIGNERS", "presentedSigners must be an array when supplied", "presentedSigners");
  }
  const presented = [];
  for (const [i, p] of presentedBase.entries()) {
    if (!isObj(p)) return refuse("INVALID_PRESENTED_SIGNER", `presentedSigners[${i}] must be an object`, `presentedSigners[${i}]`);
    const key = str(p.key) || str(p.publicKey) || str(p.address);
    if (!key) return refuse("PRESENTED_KEY_MISSING", `presentedSigners[${i}] has no key`, `presentedSigners[${i}].key`);
    const weight = intOf(p.weight);
    if (weight === null || weight < 0n) {
      return refuse("INVALID_PRESENTED_WEIGHT", `presentedSigners[${i}].weight must be a non-negative integer`, `presentedSigners[${i}].weight`);
    }
    presented.push({ key, kind: upper(str(p.kind)) || "ED25519", weight: weight.toString() });
  }

  const contractId = str(auth.contractId);
  const functionName = str(auth.functionName);
  const argsDigest = str(auth.argsDigest);
  const signatureExpirationLedger = ledgerOf(auth.signatureExpirationLedger);
  if (!contractId || !functionName || !argsDigest || signatureExpirationLedger === null) {
    return refuse("AUTHORIZATION_INCOMPLETE",
      "authorization needs contractId, functionName, argsDigest and signatureExpirationLedger", "authorization");
  }

  const snapshot = {
    network,
    accountId,
    masterWeight: masterWeight.toString(),
    thresholds,
    signers: snapshotSigners,
    presentedSigners: presented,
    soroban: {
      entry: {
        contractId,
        functionName,
        argsDigest,
        signatureExpirationLedger,
        rootInvocation: auth.rootInvocation !== false,
        subInvocations: Array.isArray(auth.subInvocations) ? auth.subInvocations : [],
      },
      expected: { contractId, functionName, argsDigest },
      currentLedger: authLedger,
    },
  };
  if (Array.isArray(auth.allowedContracts)) snapshot.soroban.allowedContracts = auth.allowedContracts;

  const composition = {
    spec: COMPOSER_SPEC,
    network,
    accountId,
    ruleId,
    contextType: str(rule.contextType) || null,
    validUntil: str(rule.validUntil) || null,
    ledgers: { ...ledgers, agreement: "CALLER_ASSERTED_SAME_LEDGER" },
    sources: [
      { surface: "kit.rules.get", ruleId, readLedger: ruleLedger },
      ...clients.map((c) => ({ surface: "kit.policyClients", address: c.address, kind: c.kind, readLedger: c.readLedger })),
      { surface: "authorization_entry", readLedger: authLedger },
    ],
    policyEvidence,
    signerCount: signers.length,
    policySignerCount: policySigners.length,
    snapshotSignerCount: snapshotSigners.length,
    boundary: COMPOSER_BOUNDARY,
  };

  return {
    ok: true,
    spec: COMPOSER_SPEC,
    snapshot,
    composition,
    compositionDigest: digest(composition),
    notEstablished: Object.freeze([
      "issuer identity: no pinned signing key was supplied",
      "atomic cross-ledger read: the caller asserts one ledger; this module never reads the network",
      "custom policy semantics: only the caller-supplied descriptor is carried, not decoded",
      "authorization decision: evidence is reshaped, not approved",
    ]),
  };
}

export default composeSmartAccountSnapshot;
