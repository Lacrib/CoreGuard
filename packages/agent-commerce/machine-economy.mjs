/**
 * CoreGuard Machine Economy (Wave 1) - deterministic, offline, fail-closed.
 *
 * BOUNDARIES: no payment network contact, no custody, no broadcast, no signing
 * on behalf of users. x402 settlement is verified only from caller-supplied
 * evidence. Telemetry/machine identity/task completion are verified only against
 * provided evidence; physical-world truth is NOT proven. VERIFIED != SAFE.
 */
import crypto from "node:crypto";
import { createPublicKey, verify as cryptoVerify } from "node:crypto";

export const MACHINE_ECONOMY_VERSION = "CG-ME/1";
export const MACHINE_ECONOMY_BOUNDARY =
  "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; " +
  "x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE.";

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");
const canon = (v) => JSON.stringify(v, Object.keys(v instanceof Object ? v : {}).sort?.() ? undefined : undefined);
function stable(v) {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (isObj(v)) return `{${Object.keys(v).sort().map(k => JSON.stringify(k)+":"+stable(v[k])).join(",")}}`;
  return JSON.stringify(v);
}
function digest(obj) { return sha256(stable(obj)); }
function nowPin(nowSeconds) {
  if (nowSeconds === undefined || nowSeconds === null) return null;
  const n = typeof nowSeconds === "string" ? Number(nowSeconds) : nowSeconds;
  if (!Number.isInteger(n) || n < 0) throw new Error("nowSeconds must be a non-negative integer or digit string");
  return n;
}
function req(obj, key, type = "string") {
  if (!isObj(obj) || obj[key] === undefined) throw new Error(`${key} is required`);
  const v = obj[key];
  if (type === "object") { if (!isObj(v)) throw new Error(`${key} must be an object`); return v; }
  if (type === "array") { if (!Array.isArray(v)) throw new Error(`${key} must be an array`); return v; }
  if (type === "string") { if (typeof v !== "string" || v.length === 0) throw new Error(`${key} must be a non-empty string`); return v; }
  if (type === "boolean") { if (typeof v !== "boolean") throw new Error(`${key} must be a boolean`); return v; }
  return v;
}
function optStr(obj, key) { const v = obj?.[key]; if (v === undefined) return undefined; if (typeof v !== "string") throw new Error(`${key} must be a string`); return v; }

export function parseX402Challenge(input = {}) {
  const challenge = req(input, "challenge", "object");
  const accepts = Array.isArray(challenge.accepts) ? challenge.accepts : [];
  const normalizedAccepts = accepts.map((a, i) => {
    if (!isObj(a)) throw new Error(`challenge.accepts[${i}] must be an object`);
    return {
      scheme: optStr(a, "scheme") ?? "exact",
      network: optStr(a, "network") ?? null,
      asset: optStr(a, "asset") ?? null,
      amount: optStr(a, "amount") ?? optStr(a, "maxAmountRequired") ?? null,
      payTo: optStr(a, "payTo") ?? null,
      resource: optStr(a, "resource") ?? optStr(challenge, "resource") ?? null,
      // The chain id and token contract are evidence inputs, never inferred
      // from a facilitator response; carry them from the challenge when present.
      chainId: a.chainId ?? (isObj(a.extra) ? a.extra.chainId : undefined) ?? null,
      assetAddress: optStr(a, "assetAddress") ?? (isObj(a.extra) ? optStr(a.extra, "assetAddress") : undefined) ?? null,
      extra: isObj(a.extra) ? a.extra : undefined,
    };
  });
  const issues = [];
  if (normalizedAccepts.length === 0) issues.push("NO_ACCEPTS");
  for (const [i,a] of normalizedAccepts.entries()) {
    if (!a.network) issues.push(`ACCEPT_${i}_MISSING_NETWORK`);
    if (!a.asset) issues.push(`ACCEPT_${i}_MISSING_ASSET`);
    if (!a.amount) issues.push(`ACCEPT_${i}_MISSING_AMOUNT`);
    if (!a.payTo) issues.push(`ACCEPT_${i}_MISSING_PAY_TO`);
  }
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "x402_challenge",
    verdict: issues.length === 0 ? "PARSED" : "INVALID",
    issues, accepts: normalizedAccepts,
    challengeDigest: digest(challenge),
    boundary: MACHINE_ECONOMY_BOUNDARY,
  };
}

export function authorizeX402Payment(input = {}) {
  const challenge = req(input, "challenge", "object");
  const policy = req(input, "policy", "object");
  const parsed = parseX402Challenge({ challenge });
  const selectedIndex = input.selectedIndex ?? 0;
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= parsed.accepts.length) {
    return { spec: MACHINE_ECONOMY_VERSION, type: "x402_authorization", verdict: "DENIED", reason: "INVALID_SELECTED_INDEX", parsed, boundary: MACHINE_ECONOMY_BOUNDARY };
  }
  const selected = parsed.accepts[selectedIndex];
  const issues = [...parsed.issues];
  const maxAmount = optStr(policy, "maxAmount");
  if (maxAmount && selected.amount && BigInt(selected.amount) > BigInt(maxAmount)) issues.push("AMOUNT_EXCEEDS_POLICY");
  const allowedNetworks = Array.isArray(policy.allowedNetworks) ? policy.allowedNetworks : null;
  if (allowedNetworks && selected.network && !allowedNetworks.includes(selected.network)) issues.push("NETWORK_NOT_ALLOWED");
  const allowedAssets = Array.isArray(policy.allowedAssets) ? policy.allowedAssets : null;
  if (allowedAssets && selected.asset && !allowedAssets.includes(selected.asset)) issues.push("ASSET_NOT_ALLOWED");
  const allowedPayTo = Array.isArray(policy.allowedPayTo) ? policy.allowedPayTo : null;
  if (allowedPayTo && selected.payTo && !allowedPayTo.includes(selected.payTo)) issues.push("PAY_TO_NOT_ALLOWED");
  const verdict = issues.length === 0 ? "AUTHORIZED" : "DENIED";
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "x402_authorization", verdict, issues, selectedIndex, selected,
    challengeDigest: parsed.challengeDigest, policyDigest: digest(policy),
    authorizationId: digest({ challengeDigest: parsed.challengeDigest, policyDigest: digest(policy), selectedIndex, verdict }),
    boundary: MACHINE_ECONOMY_BOUNDARY + " No payment executed; authorization is a policy decision only.",
  };
}

export function verifyX402Settlement(input = {}) {
  const challenge = req(input, "challenge", "object");
  const settlement = req(input, "settlement", "object");
  const parsed = parseX402Challenge({ challenge });
  const issues = [];
  if (parsed.verdict !== "PARSED") issues.push("INVALID_CHALLENGE");
  const network = optStr(settlement, "network");
  const asset = optStr(settlement, "asset");
  const amount = optStr(settlement, "amount");
  const payTo = optStr(settlement, "payTo");
  const txRef = optStr(settlement, "txRef") ?? optStr(settlement, "transaction") ?? optStr(settlement, "proofRef");
  const status = optStr(settlement, "status") ?? "unknown";
  if (!network) issues.push("MISSING_SETTLEMENT_NETWORK");
  if (!asset) issues.push("MISSING_SETTLEMENT_ASSET");
  if (!amount) issues.push("MISSING_SETTLEMENT_AMOUNT");
  if (!payTo) issues.push("MISSING_SETTLEMENT_PAY_TO");
  if (!txRef) issues.push("MISSING_SETTLEMENT_PROOF_REF");
  const match = parsed.accepts.some(a => (!network || a.network===network) && (!asset || a.asset===asset) && (!amount || a.amount===amount) && (!payTo || a.payTo===payTo));
  if (!match) issues.push("SETTLEMENT_DOES_NOT_MATCH_ACCEPTS");
  if (!["settled","confirmed","success","finalized"].includes(status.toLowerCase())) issues.push("SETTLEMENT_STATUS_NOT_CONFIRMED");
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "x402_settlement_verification",
    verdict: issues.length === 0 ? "VERIFIED" : "UNVERIFIED",
    issues, challengeDigest: parsed.challengeDigest, settlementDigest: digest(settlement),
    boundary: MACHINE_ECONOMY_BOUNDARY + " Settlement verified only from caller-supplied evidence; no network confirmation performed.",
  };
}

const ERC20_TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const bare = (v) => String(v ?? "").toLowerCase().replace(/^0x/, "");
const isAddress = (v) => /^0x[0-9a-f]{40}$/i.test(String(v ?? ""));
const wordAddress = (word) => (/^0x[0-9a-f]{64}$/i.test(String(word ?? "")) ? `0x${String(word).slice(-40).toLowerCase()}` : null);
const isSuccessStatus = (status) =>
  status === true || status === 1 || status === "1" || status === "0x1" || status === "success" || status === "SUCCESS";

/**
 * settlementEvidenceFromFacilitator — map a facilitator payload onto the
 * evidence fields, and never promote its success flag to proof. The verdict is
 * always UNVERIFIED; chain evidence has to be supplied separately.
 */
export function settlementEvidenceFromFacilitator(input = {}) {
  const payload = req(input, "payload", "object");
  const evidence = {
    network: optStr(payload, "network") ?? null,
    asset: optStr(payload, "asset") ?? null,
    amount: optStr(payload, "amount") ?? null,
    payTo: optStr(payload, "payTo") ?? null,
    txRef: optStr(payload, "txRef") ?? null,
    status: optStr(payload, "status") ?? "unknown",
    source: "facilitator_claim",
  };
  const issues = payload.success === false ? ["FACILITATOR_REPORTED_FAILURE"] : [];
  for (const key of ["network", "asset", "amount", "payTo", "txRef"]) {
    if (!evidence[key]) issues.push(`MISSING_${key.toUpperCase()}`);
  }
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "x402_settlement_evidence",
    verdict: "UNVERIFIED", evidence, issues,
    note: "facilitator claim only: the success flag is a hint, and amount and payer must come from the receipt and its Transfer logs",
    boundary: MACHINE_ECONOMY_BOUNDARY,
  };
}

/**
 * decodeErc20TransferLogs — payer and amount from the receipt's own logs.
 * Token identity is the log's contract address; tx.from is ignored by design.
 * A receipt that is not successful, has no logs, or moves a different token is
 * never VERIFIED, even if its bytes look plausible.
 */
export function decodeErc20TransferLogs(input = {}) {
  const receipt = req(input, "receipt", "object");
  const expected = req(input, "expected", "object");
  const issues = [];
  const token = bare(expected.tokenAddress);
  if (!isAddress(`0x${token}`)) issues.push("MISSING_TOKEN_CONTRACT_ADDRESS");
  if (!isSuccessStatus(receipt.status)) issues.push("RECEIPT_NOT_SUCCESSFUL");
  if (typeof receipt.transactionHash !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(receipt.transactionHash)) issues.push("MISSING_TX_HASH");
  const logs = Array.isArray(receipt.logs) ? receipt.logs : null;
  if (!logs) issues.push("MISSING_LOGS");
  const transfers = [];
  for (const [i, log] of (logs ?? []).entries()) {
    if (!isObj(log) || !Array.isArray(log.topics)) { issues.push(`LOG_${i}_MALFORMED`); continue; }
    if (bare(log.address) !== token) continue; // foreign contracts are ignored, not trusted
    if (log.topics.length !== 3 || String(log.topics[0]).toLowerCase() !== ERC20_TRANSFER_TOPIC) {
      issues.push(`LOG_${i}_NOT_TRANSFER`);
      continue;
    }
    const from = wordAddress(log.topics[1]);
    const to = wordAddress(log.topics[2]);
    if (!from || !to || typeof log.data !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(log.data)) {
      issues.push(`LOG_${i}_MALFORMED`);
      continue;
    }
    transfers.push({ from, to, value: BigInt(log.data).toString() });
  }
  const payTo = isAddress(expected.to) ? bare(expected.to) : null;
  if (!payTo) issues.push("MISSING_PAY_TO");
  const matching = transfers.filter((t) => bare(t.to) === payTo);
  if (payTo && matching.length === 0) issues.push("NO_TRANSFER_TO_PAY_TO");
  const amount = matching.reduce((sum, t) => sum + BigInt(t.value), 0n).toString();
  if (expected.amount !== undefined && String(expected.amount) !== amount) issues.push("TRANSFER_AMOUNT_MISMATCH");
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "evm_transfer_evidence",
    transactionHash: receipt.transactionHash ?? null,
    tokenAddress: token ? `0x${token}` : null,
    payTo: payTo ? `0x${payTo}` : null,
    transfers, amountBaseUnits: amount, payer: matching[0]?.from ?? null,
    verdict: issues.length === 0 ? "VERIFIED" : "UNVERIFIED", issues,
    boundary: MACHINE_ECONOMY_BOUNDARY + " Decoded from caller-supplied receipt logs; no RPC or explorer call is made.",
  };
}

/**
 * verifyEvmSettlementReceipt — one chain evidence object: the challenge's chain
 * id (never inferred), a successful receipt, token contract identity, a Transfer
 * paying the challenge's exact payTo/amount, and an optional finality depth.
 * A challenge without a chainId cannot bind the receipt, so that is reported as
 * CHAIN_ID_UNBOUND rather than accepted.
 */
export function verifyEvmSettlementReceipt(input = {}) {
  const challenge = req(input, "challenge", "object");
  const receipt = req(input, "receipt", "object");
  const parsed = parseX402Challenge({ challenge });
  const accept = isObj(input.accept) ? input.accept : parsed.accepts.find((a) => a.network === input.network) ?? parsed.accepts[0] ?? {};
  const issues = parsed.verdict === "PARSED" ? [] : ["INVALID_CHALLENGE"];
  // With several accepts and no selector, the receipt could be bound to the
  // wrong one; that is a named refusal, not a best guess.
  if (!isObj(input.accept) && parsed.accepts.length > 1 && !input.network) issues.push("ACCEPT_AMBIGUOUS");
  if (input.chainId === undefined || input.chainId === null) {
    issues.push("MISSING_CHAIN_ID");
  } else if (accept.chainId === undefined || accept.chainId === null) {
    issues.push("CHAIN_ID_UNBOUND");
  } else if (String(accept.chainId) !== String(input.chainId)) {
    issues.push("CHAIN_MISMATCH");
  }
  const decoded = decodeErc20TransferLogs({
    receipt,
    expected: { tokenAddress: input.tokenAddress ?? accept.assetAddress, to: accept.payTo, amount: accept.amount },
  });
  issues.push(...decoded.issues);

  const finality = isObj(input.finality) ? input.finality : null;
  let finalityOut = { assessed: false, depth: null, minConfirmations: null };
  if (finality) {
    const block = Number(finality.blockNumber);
    const head = Number(finality.headBlockNumber);
    const min = finality.minConfirmations === undefined ? 1 : Number(finality.minConfirmations);
    if (!Number.isInteger(block) || !Number.isInteger(head) || !Number.isInteger(min) || min < 1 || head < block) {
      issues.push("FINALITY_MALFORMED");
    } else {
      const depth = head - block + 1;
      finalityOut = { assessed: true, depth, minConfirmations: min };
      if (depth < min) issues.push("INSUFFICIENT_CONFIRMATIONS");
    }
  }
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "evm_settlement_receipt",
    chainId: input.chainId ?? null, network: accept.network ?? null,
    transactionHash: decoded.transactionHash, payer: decoded.payer,
    amountBaseUnits: decoded.amountBaseUnits, tokenAddress: decoded.tokenAddress,
    finality: finalityOut,
    verdict: issues.length === 0 ? "VERIFIED" : "UNVERIFIED", issues,
    boundary: MACHINE_ECONOMY_BOUNDARY + " VERIFIED means the supplied receipt and logs match the challenge; no RPC is made, and reorg safety is only assessed when finality is supplied.",
  };
}

/**
 * assessLogScanCoverage — an empty eth_getLogs answer is only meaningful when a
 * control query over recent blocks returns matches. A provider whose control is
 * also empty is a false clean, not an absence of settlement.
 */
export function assessLogScanCoverage(input = {}) {
  const provider = optStr(input, "provider") ?? "unknown";
  const control = isObj(input.controlQuery) ? input.controlQuery : null;
  const matches = control && Number.isInteger(control.matches) && control.matches >= 0 ? control.matches : null;
  const usable = matches === null ? null : matches > 0;
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "log_scan_coverage", provider, controlMatches: matches,
    verdict: usable === true ? "USABLE" : usable === false ? "FALSE_CLEAN" : "UNKNOWN",
    note: usable === false
      ? "control query returned no matches: an empty log scan from this provider is unusable; use eth_getTransactionReceipt"
      : usable === null
        ? "no control query supplied: an empty log scan cannot be read as no settlement"
        : "control query returned matches: log scanning is usable on this provider for this window",
    boundary: MACHINE_ECONOMY_BOUNDARY,
  };
}

export function reconcilePayment(input = {}) {
  const authorization = req(input, "authorization", "object");
  const settlement = isObj(input.settlement) ? input.settlement : null;
  const receipt = isObj(input.receipt) ? input.receipt : null;
  const issues = [];
  if (authorization.verdict !== "AUTHORIZED") issues.push("AUTHORIZATION_NOT_AUTHORIZED");
  if (!settlement) issues.push("MISSING_SETTLEMENT");
  if (!receipt) issues.push("MISSING_RECEIPT");
  if (settlement) {
    const sv = verifyX402Settlement({ challenge: input.challenge ?? { accepts: [authorization.selected].filter(Boolean) }, settlement });
    if (sv.verdict !== "VERIFIED") issues.push(...sv.issues.map(i => `SETTLEMENT_${i}`));
  }
  if (receipt && authorization.authorizationId && receipt.authorizationId && receipt.authorizationId !== authorization.authorizationId) issues.push("RECEIPT_AUTHORIZATION_MISMATCH");
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "payment_reconciliation",
    verdict: issues.length === 0 ? "RECONCILED" : "NOT_RECONCILED",
    issues,
    authorizationId: authorization.authorizationId ?? null,
    boundary: MACHINE_ECONOMY_BOUNDARY,
  };
}

export function meterAgentUsage(input = {}) {
  const agentId = req(input, "agentId");
  const events = req(input, "events", "array");
  let total = 0n;
  const normalized = events.map((e, i) => {
    if (!isObj(e)) throw new Error(`events[${i}] must be an object`);
    const amount = String(e.amount ?? "0");
    let a; try { a = BigInt(amount); } catch { throw new Error(`events[${i}].amount must be integer string`); }
    if (a < 0n) throw new Error(`events[${i}].amount must be non-negative`);
    total += a;
    return { eventId: optStr(e, "eventId") ?? `event-${i+1}`, amount: a.toString(), unit: optStr(e, "unit") ?? "minor", resource: optStr(e, "resource") ?? null };
  });
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "agent_usage_meter",
    agentId, eventCount: normalized.length, totalAmount: total.toString(),
    currency: optStr(input, "currency") ?? null,
    eventsDigest: digest(normalized),
    boundary: MACHINE_ECONOMY_BOUNDARY,
  };
}

export function registerMachine(input = {}) {
  const machineId = req(input, "machineId");
  const manifest = req(input, "manifest", "object");
  const owner = optStr(input, "owner") ?? null;
  const capabilities = Array.isArray(manifest.capabilities) ? manifest.capabilities.filter(x => typeof x === "string") : [];
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "machine_registration",
    verdict: "REGISTERED_LOCAL",
    machineId, owner, capabilities,
    manifestDigest: digest(manifest),
    registrationId: digest({ machineId, owner, manifestDigest: digest(manifest) }),
    boundary: MACHINE_ECONOMY_BOUNDARY + " Local registration record only; no external identity attestation performed.",
  };
}

export function createMachineTask(input = {}) {
  const taskId = req(input, "taskId");
  const machineId = req(input, "machineId");
  const terms = req(input, "terms", "object");
  const price = optStr(terms, "price") ?? req(terms, "price");
  const currency = optStr(terms, "currency") ?? "UNKNOWN";
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "machine_task",
    verdict: "CREATED",
    taskId, machineId, termsDigest: digest(terms),
    price: String(price), currency,
    taskDigest: digest({ taskId, machineId, terms }),
    boundary: MACHINE_ECONOMY_BOUNDARY,
  };
}

function canonicalJson(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonicalJson).join(",") + "]";
  const keys = Object.keys(value).sort();
  return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalJson(value[k])).join(",") + "}";
}

function resolvePublicKey(trust, keyId, publicKeyPem) {
  if (typeof publicKeyPem === "string" && publicKeyPem.includes("PUBLIC KEY")) return publicKeyPem;
  if (!trust || typeof trust !== "object") return null;
  if (typeof trust.publicKeyPem === "string" && trust.publicKeyPem.includes("PUBLIC KEY")) return trust.publicKeyPem;
  const keys = trust.publicKeys;
  if (Array.isArray(keys)) {
    const found = keys.find((k) => k && typeof k === "object" && (k.keyId === keyId || (!keyId && keys.length === 1)) && typeof k.publicKeyPem === "string");
    if (found) return found.publicKeyPem;
  } else if (keys && typeof keys === "object") {
    if (keyId && typeof keys[keyId] === "string") return keys[keyId];
    const vals = Object.values(keys);
    if (!keyId && vals.length === 1 && typeof vals[0] === "string") return vals[0];
  }
  if (trust.keyring && Array.isArray(trust.keyring.pinned)) {
    const found = trust.keyring.pinned.find((k) => k && k.keyId === keyId);
    if (found?.publicKeyPem) return found.publicKeyPem;
  }
  return null;
}

function verifyEd25519Signature({ payload, signature, publicKeyPem }) {
  try {
    const ok = cryptoVerify(null, Buffer.from(canonicalJson(payload), "utf8"), createPublicKey(publicKeyPem), Buffer.from(signature, "base64"));
    return { ok: ok === true, error: null };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export function verifyTelemetry(input = {}) {
  const taskId = req(input, "taskId");
  const telemetry = req(input, "telemetry", "object");
  const trust = isObj(input.trust) ? input.trust : null;
  const issues = [];
  const machineId = optStr(telemetry, "machineId");
  const timestamp = telemetry.timestamp;
  const readings = Array.isArray(telemetry.readings) ? telemetry.readings : null;
  if (!machineId) issues.push("MISSING_MACHINE_ID");
  if (timestamp === undefined) issues.push("MISSING_TIMESTAMP");
  if (!readings) issues.push("MISSING_READINGS_ARRAY");
  const signature = optStr(telemetry, "signature");
  const contentDigest = optStr(telemetry, "contentDigest");
  const keyId = optStr(telemetry, "keyId") ?? optStr(telemetry, "signerKeyId") ?? null;
  const signedPayload = isObj(telemetry.signedPayload) ? telemetry.signedPayload : { ...telemetry, signature: undefined };
  const signedPayloadDigest = digest(signedPayload);
  const observedPayload = { machineId, timestamp, readings };
  const observedDigest = digest(observedPayload);
  if (isObj(telemetry.signedPayload) && signedPayloadDigest !== observedDigest) issues.push("SIGNED_PAYLOAD_DOES_NOT_MATCH_OBSERVED_FIELDS");
  const computedDigest = digest({ ...telemetry, signature: undefined });
  if (contentDigest && contentDigest !== computedDigest) issues.push("CONTENT_DIGEST_MISMATCH");
  if (!signature) issues.push("MISSING_SIGNATURE_EVIDENCE");

  let signatureVerified = false;
  let trustStatus = "NO_TRUST_ROOT";
  const publicKeyPem = resolvePublicKey(trust, keyId, optStr(telemetry, "publicKeyPem"));
  if (signature && publicKeyPem) {
    const v = verifyEd25519Signature({ payload: signedPayload, signature, publicKeyPem });
    signatureVerified = v.ok;
    trustStatus = v.ok ? "SIGNATURE_VERIFIED_WITH_SUPPLIED_KEY" : "SIGNATURE_INVALID";
    if (!v.ok) issues.push("SIGNATURE_VERIFICATION_FAILED");
  } else if (signature && !publicKeyPem) {
    trustStatus = "SIGNATURE_UNVERIFIED_NO_TRUST_ROOT";
  }

  let verdict;
  if (issues.includes("MISSING_MACHINE_ID") || issues.includes("MISSING_TIMESTAMP") || issues.includes("MISSING_READINGS_ARRAY") || issues.includes("CONTENT_DIGEST_MISMATCH") || issues.includes("SIGNED_PAYLOAD_DOES_NOT_MATCH_OBSERVED_FIELDS")) {
    verdict = "INVALID";
  } else if (!signature) {
    verdict = "INVALID";
  } else if (signatureVerified) {
    verdict = "SIGNATURE_VERIFIED";
  } else {
    verdict = "EVIDENCE_PRESENT_UNVERIFIED_TRUST";
  }

  return {
    spec: MACHINE_ECONOMY_VERSION, type: "telemetry_verification",
    verdict, issues, taskId, machineId: machineId ?? null,
    keyId, signatureVerified, trustStatus,
    telemetryDigest: digest(telemetry), computedDigest,
    boundary: MACHINE_ECONOMY_BOUNDARY + " Cryptographic signature verification is performed only when a trust root/public key is supplied; supplied-key verification does NOT prove device identity, key custody, or physical-world truth.",
  };
}

export function verifyTaskCompletion(input = {}) {
  const task = req(input, "task", "object");
  const completion = req(input, "completion", "object");
  const issues = [];
  if (task.taskId && completion.taskId && task.taskId !== completion.taskId) issues.push("TASK_ID_MISMATCH");
  if (task.machineId && completion.machineId && task.machineId !== completion.machineId) issues.push("MACHINE_ID_MISMATCH");
  const evidence = Array.isArray(completion.evidence) ? completion.evidence : [];
  if (evidence.length === 0) issues.push("MISSING_COMPLETION_EVIDENCE");
  const status = optStr(completion, "status") ?? "unknown";
  if (!["completed","success","done"].includes(status.toLowerCase())) issues.push("STATUS_NOT_COMPLETED");
  const telemetryResult = isObj(input.telemetryVerification) ? input.telemetryVerification : null;
  if (telemetryResult && telemetryResult.verdict !== "EVIDENCE_PRESENT_UNVERIFIED_TRUST" && telemetryResult.verdict !== "VERIFIED") issues.push("TELEMETRY_NOT_ACCEPTED");
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "task_completion_verification",
    verdict: issues.length === 0 ? "EVIDENCE_ACCEPTED" : "NOT_ACCEPTED",
    issues,
    taskDigest: task.taskDigest ?? digest(task),
    completionDigest: digest(completion),
    boundary: MACHINE_ECONOMY_BOUNDARY + " Evidence acceptance is not physical-world proof. Independent verification/oracle required for high-stakes actions.",
  };
}

export function verifyDelegationChain(input = {}) {
  const chain = req(input, "chain", "array");
  const trust = isObj(input.trust) ? input.trust : null;
  const issues = [];
  if (chain.length === 0) issues.push("EMPTY_CHAIN");
  const normalized = chain.map((d, i) => {
    if (!isObj(d)) { issues.push(`DELEGATION_${i}_INVALID`); return null; }
    const delegator = optStr(d, "delegator");
    const delegate = optStr(d, "delegate");
    const scope = Array.isArray(d.scope) ? d.scope.filter(x=>typeof x==="string") : [];
    const expiresAt = d.expiresAt;
    const keyId = optStr(d, "keyId") ?? optStr(d, "delegatorKeyId") ?? null;
    const sig = optStr(d, "signature") ?? null;
    const signedPayload = isObj(d.signedPayload) ? d.signedPayload : { delegator, delegate, scope, expiresAt: expiresAt ?? null, ...(optStr(d,"intentId")?{intentId:optStr(d,"intentId")}:{}), ...(optStr(d,"taskId")?{taskId:optStr(d,"taskId")}:{}) };
    if (!delegator) issues.push(`DELEGATION_${i}_MISSING_DELEGATOR`);
    if (!delegate) issues.push(`DELEGATION_${i}_MISSING_DELEGATE`);
    if (scope.length === 0) issues.push(`DELEGATION_${i}_MISSING_SCOPE`);
    return { delegator, delegate, scope, expiresAt: expiresAt ?? null, keyId, sig, signedPayload, publicKeyPem: optStr(d, "publicKeyPem") ?? null };
  }).filter(Boolean);
  for (let i=1; i<normalized.length; i++) {
    if (normalized[i].delegator && normalized[i-1].delegate && normalized[i].delegator !== normalized[i-1].delegate) {
      issues.push(`CHAIN_BREAK_AT_${i}`);
    }
  }
  let allSigsVerified = normalized.length > 0;
  for (const [i,d] of normalized.entries()) {
    if (!d.sig) { issues.push(`DELEGATION_${i}_MISSING_SIGNATURE`); allSigsVerified = false; continue; }
    const publicKeyPem = resolvePublicKey(trust, d.keyId, d.publicKeyPem);
    if (!publicKeyPem) { allSigsVerified = false; continue; }
    const v = verifyEd25519Signature({ payload: d.signedPayload, signature: d.sig, publicKeyPem });
    if (!v.ok) { issues.push(`DELEGATION_${i}_SIGNATURE_INVALID`); allSigsVerified = false; }
  }
  const hasTrust = !!trust;
  let verdict;
  if (issues.length > 0) verdict = "INVALID";
  else if (allSigsVerified && hasTrust) verdict = "VERIFIED";
  else verdict = "CHAIN_STRUCTURALLY_VALID_UNVERIFIED_SIGNATURES";
  return {
    spec: MACHINE_ECONOMY_VERSION, type: "delegation_chain_verification",
    verdict, issues, depth: normalized.length,
    signaturesVerified: allSigsVerified && hasTrust,
    chainDigest: digest(chain),
    boundary: MACHINE_ECONOMY_BOUNDARY + " Cryptographic signature verification is performed only when trust roots/public keys are supplied; verification proves signature over the supplied payload, not delegator identity beyond the supplied key material.",
  };
}

export function machineEconomySelfCheck() {
  return [
    ["version", MACHINE_ECONOMY_VERSION === "CG-ME/1"],
    ["boundary", MACHINE_ECONOMY_BOUNDARY.includes("VERIFIED != SAFE")],
    ["parse rejects empty", parseX402Challenge({ challenge: { accepts: [] } }).verdict === "INVALID"],
    ["delegation empty invalid", verifyDelegationChain({ chain: [] }).verdict === "INVALID"],
  ];
}
