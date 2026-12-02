import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import {
  parseX402Challenge, authorizeX402Payment, verifyX402Settlement, reconcilePayment,
  settlementEvidenceFromFacilitator, decodeErc20TransferLogs, verifyEvmSettlementReceipt, assessLogScanCoverage,
  meterAgentUsage, registerMachine, createMachineTask, verifyTelemetry, verifyTaskCompletion, verifyDelegationChain,
  MACHINE_ECONOMY_VERSION,
} from "../../packages/agent-commerce/machine-economy.mjs";

test("parseX402Challenge parses valid challenge", () => {
  const r = parseX402Challenge({ challenge: { accepts: [{ scheme: "exact", network: "base", asset: "USDC", amount: "100", payTo: "0xabc" }] } });
  assert.equal(r.verdict, "PARSED");
  assert.equal(r.accepts.length, 1);
  assert.equal(r.spec, MACHINE_ECONOMY_VERSION);
});

test("parseX402Challenge rejects missing fields", () => {
  const r = parseX402Challenge({ challenge: { accepts: [{ network: "base" }] } });
  assert.equal(r.verdict, "INVALID");
  assert.ok(r.issues.some(i => i.includes("MISSING")));
});

test("authorizeX402Payment denies over policy", () => {
  const r = authorizeX402Payment({ challenge: { accepts: [{ network: "base", asset: "USDC", amount: "200", payTo: "0xabc" }] }, policy: { maxAmount: "100", allowedNetworks: ["base"], allowedAssets: ["USDC"], allowedPayTo: ["0xabc"] } });
  assert.equal(r.verdict, "DENIED");
  assert.ok(r.issues.includes("AMOUNT_EXCEEDS_POLICY"));
});

test("authorizeX402Payment authorizes in policy", () => {
  const r = authorizeX402Payment({ challenge: { accepts: [{ network: "base", asset: "USDC", amount: "100", payTo: "0xabc" }] }, policy: { maxAmount: "100", allowedNetworks: ["base"], allowedAssets: ["USDC"], allowedPayTo: ["0xabc"] } });
  assert.equal(r.verdict, "AUTHORIZED");
  assert.ok(r.authorizationId);
});

test("verifyX402Settlement fail-closed without confirmed status/proof", () => {
  const challenge = { accepts: [{ network: "base", asset: "USDC", amount: "100", payTo: "0xabc" }] };
  const r = verifyX402Settlement({ challenge, settlement: { network: "base", asset: "USDC", amount: "100", payTo: "0xabc", status: "pending" } });
  assert.equal(r.verdict, "UNVERIFIED");
  assert.ok(r.issues.includes("MISSING_SETTLEMENT_PROOF_REF"));

  // A facilitator's success flag is a claim, never evidence.
  const claimed = settlementEvidenceFromFacilitator({ payload: { network: "base", asset: "USDC", amount: "100", payTo: "0xabc", txRef: "0x1", status: "success", success: true } });
  assert.equal(claimed.verdict, "UNVERIFIED");
  assert.equal(claimed.evidence.source, "facilitator_claim");

  // An empty log scan on a provider whose control query is also empty is a false clean.
  assert.equal(assessLogScanCoverage({ provider: "base-rpc", controlQuery: { blocks: 50, matches: 0 } }).verdict, "FALSE_CLEAN");
  assert.equal(assessLogScanCoverage({ provider: "base-rpc", controlQuery: { blocks: 50, matches: 2 } }).verdict, "USABLE");
  assert.equal(assessLogScanCoverage({}).verdict, "UNKNOWN");
  assert.equal(assessLogScanCoverage({ controlQuery: { matches: -1 } }).verdict, "UNKNOWN");
});

test("verifyX402Settlement verifies matching confirmed evidence", () => {
  const challenge = { accepts: [{ network: "base", asset: "USDC", amount: "100", payTo: "0xabc" }] };
  const r = verifyX402Settlement({ challenge, settlement: { network: "base", asset: "USDC", amount: "100", payTo: "0xabc", txRef: "0x1", status: "confirmed" } });
  assert.equal(r.verdict, "VERIFIED");

  // Chain evidence decoded from an ERC-20 Transfer log, not tx.from and not the symbol.
  const token = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
  const payTo = "0x00000000000000000000000000000000000000Ab";
  const from = "0x00000000000000000000000000000000000000Cd";
  const transfer = (to, value) => ({
    address: token,
    topics: ["0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef", `0x${from.slice(2).padStart(64, "0")}`, `0x${to.slice(2).padStart(64, "0")}`],
    data: `0x${BigInt(value).toString(16).padStart(64, "0")}`,
  });
  const evmChallenge = { accepts: [{ network: "base", chainId: 8453, asset: "USDC", assetAddress: token, amount: "1000000", payTo }] };
  const receipt = { status: 1, transactionHash: `0x${"ab".repeat(32)}`, logs: [transfer(payTo, 1000000)] };
  const evm = verifyEvmSettlementReceipt({ challenge: evmChallenge, receipt, chainId: 8453, tokenAddress: token });
  assert.equal(evm.verdict, "VERIFIED");
  assert.equal(evm.payer, from.toLowerCase());
  assert.equal(evm.amountBaseUnits, "1000000");

  // A near-miss token address and a swapped payTo both fail closed.
  const fakeToken = token.slice(0, -2) + "00";
  assert.ok(decodeErc20TransferLogs({ receipt, expected: { tokenAddress: fakeToken, to: payTo, amount: "1000000" } }).issues.includes("NO_TRANSFER_TO_PAY_TO"));
  assert.ok(verifyEvmSettlementReceipt({ challenge: evmChallenge, receipt, chainId: 1, tokenAddress: token }).issues.includes("CHAIN_MISMATCH"));
  assert.ok(verifyEvmSettlementReceipt({ challenge: evmChallenge, receipt: { ...receipt, logs: [transfer("0x00000000000000000000000000000000000000Ef", 1000000)] }, chainId: 8453, tokenAddress: token }).issues.includes("NO_TRANSFER_TO_PAY_TO"));

  // A reverted receipt cannot carry a transfer, even if logs are supplied.
  assert.ok(verifyEvmSettlementReceipt({ challenge: evmChallenge, receipt: { ...receipt, status: 0 }, chainId: 8453, tokenAddress: token }).issues.includes("RECEIPT_NOT_SUCCESSFUL"));
  // Missing logs is a named failure, never an empty success.
  assert.ok(decodeErc20TransferLogs({ receipt: { status: 1, transactionHash: receipt.transactionHash }, expected: { tokenAddress: token, to: payTo, amount: "1000000" } }).issues.includes("MISSING_LOGS"));
  // A challenge without a chain id cannot bind the receipt.
  const unbound = { accepts: [{ network: "base", asset: "USDC", assetAddress: token, amount: "1000000", payTo }] };
  assert.ok(verifyEvmSettlementReceipt({ challenge: unbound, receipt, chainId: 8453, tokenAddress: token }).issues.includes("CHAIN_ID_UNBOUND"));
  // Several accepts with no selector is ambiguous, not a silent first pick.
  const twoAccepts = { accepts: [evmChallenge.accepts[0], { ...evmChallenge.accepts[0], network: "base-sepolia", chainId: 84532 }] };
  assert.ok(verifyEvmSettlementReceipt({ challenge: twoAccepts, receipt, chainId: 8453, tokenAddress: token }).issues.includes("ACCEPT_AMBIGUOUS"));
  // Reorg depth is checked when finality is supplied, and reported when absent.
  const shallow = verifyEvmSettlementReceipt({ challenge: evmChallenge, receipt, chainId: 8453, tokenAddress: token, finality: { blockNumber: 100, headBlockNumber: 104, minConfirmations: 12 } });
  assert.equal(shallow.verdict, "UNVERIFIED");
  assert.ok(shallow.issues.includes("INSUFFICIENT_CONFIRMATIONS"));
  const deep = verifyEvmSettlementReceipt({ challenge: evmChallenge, receipt, chainId: 8453, tokenAddress: token, finality: { blockNumber: 100, headBlockNumber: 112, minConfirmations: 12 } });
  assert.equal(deep.verdict, "VERIFIED");
  assert.equal(deep.finality.depth, 13);
  assert.equal(verifyEvmSettlementReceipt({ challenge: evmChallenge, receipt, chainId: 8453, tokenAddress: token }).finality.assessed, false);
});

test("reconcilePayment detects missing pieces", () => {
  const auth = authorizeX402Payment({ challenge: { accepts: [{ network: "base", asset: "USDC", amount: "100", payTo: "0xabc" }] }, policy: { maxAmount: "100" } });
  const r = reconcilePayment({ authorization: auth });
  assert.equal(r.verdict, "NOT_RECONCILED");
  assert.ok(r.issues.includes("MISSING_SETTLEMENT"));
});

test("meterAgentUsage sums deterministically", () => {
  const r = meterAgentUsage({ agentId: "a1", currency: "USD", events: [{ amount: "10" }, { amount: "25", resource: "tool" }] });
  assert.equal(r.totalAmount, "35");
  assert.equal(r.eventCount, 2);
});

test("registerMachine creates local registration record", () => {
  const r = registerMachine({ machineId: "m1", owner: "org1", manifest: { capabilities: ["deliver", "scan"], model: "R2" } });
  assert.equal(r.verdict, "REGISTERED_LOCAL");
  assert.ok(r.registrationId);
});

test("createMachineTask creates task digest", () => {
  const r = createMachineTask({ taskId: "t1", machineId: "m1", terms: { price: "500", currency: "USD", sla: "30m" } });
  assert.equal(r.verdict, "CREATED");
  assert.equal(r.price, "500");
});

test("verifyTelemetry is fail-closed without signature/trust", () => {
  const r = verifyTelemetry({ taskId: "t1", telemetry: { machineId: "m1", timestamp: 1, readings: [{ k: "temp", v: 1 }] } });
  assert.equal(r.verdict, "INVALID");
  assert.ok(r.issues.includes("MISSING_SIGNATURE_EVIDENCE"));
});

test("verifyTaskCompletion accepts evidence structure", () => {
  const task = createMachineTask({ taskId: "t1", machineId: "m1", terms: { price: "500", currency: "USD" } });
  const r = verifyTaskCompletion({ task, completion: { taskId: "t1", machineId: "m1", status: "completed", evidence: [{ type: "photo", ref: "hash://1" }] } });
  assert.equal(r.verdict, "EVIDENCE_ACCEPTED");
});

test("verifyDelegationChain detects breaks and missing signatures", () => {
  const r = verifyDelegationChain({ chain: [{ delegator: "A", delegate: "B", scope: ["pay"] }, { delegator: "C", delegate: "D", scope: ["pay"], signature: "sig" }] });
  assert.equal(r.verdict, "INVALID");
  assert.ok(r.issues.includes("CHAIN_BREAK_AT_1"));
  assert.ok(r.issues.includes("DELEGATION_0_MISSING_SIGNATURE"));
});

test("MCP exposes 119 tools and Wave 1 tool call works", async (t) => {
  const child = spawn(process.execPath, ["packages/agent-commerce/bin/mcp.mjs"], { cwd: process.cwd(), stdio: ["pipe", "pipe", "pipe"] });
  // A failed assertion must not leave the stdio child holding the event loop:
  // the suite would hang instead of reporting the failure.
  t.after(() => child.kill());
  const rl = createInterface({ input: child.stdout });
  const pending = [];
  rl.on("line", (line) => { if (!line.trim()) return; const msg = JSON.parse(line); const i = pending.findIndex(p => p.id === msg.id); if (i >= 0) { pending.splice(i,1)[0].resolve(msg); } });
  const req = (id, method, params) => new Promise((resolve, reject) => { pending.push({ id, resolve }); child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n"); setTimeout(() => reject(new Error("timeout "+method)), 10000); });
  const init = await req(1, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "0" } });
  assert.equal(init.result.serverInfo.name, "coreguard-agent-commerce");
  const list = await req(2, "tools/list", {});
  assert.equal(list.result.tools.length, 119);
  const call = await req(3, "tools/call", { name: "coreguard_parse_x402_challenge", arguments: { challenge: { accepts: [{ network: "base", asset: "USDC", amount: "1", payTo: "0xabc" }] } } });
  assert.equal(call.result.structuredContent.verdict, "PARSED");

  // The MCP verification tool must carry the new chain-side checks, not only
  // the pre-existing evidence comparison.
  const token = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
  const payTo = "0x00000000000000000000000000000000000000Ab";
  const from = "0x00000000000000000000000000000000000000Cd";
  const word = (addr) => addr.slice(2).padStart(64, "0");
  const receipt = {
    status: 1,
    transactionHash: `0x${"cd".repeat(32)}`,
    logs: [{ address: token, topics: ["0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef", `0x${word(from)}`, `0x${word(payTo)}`], data: `0x${(1000000n).toString(16).padStart(64, "0")}` }],
  };
  const verifyArgs = {
    challenge: { accepts: [{ network: "base", chainId: 8453, asset: "USDC", assetAddress: token, amount: "1000000", payTo }] },
    settlement: { network: "base", asset: "USDC", amount: "1000000", payTo, txRef: receipt.transactionHash, status: "confirmed" },
    receipt, chainId: 8453, tokenAddress: token,
    logScanControl: { blocks: 50, matches: 2 }, logScanProvider: "test-rpc",
  };
  const wired = await req(4, "tools/call", { name: "coreguard_verify_x402_settlement", arguments: verifyArgs });
  assert.equal(wired.result.structuredContent.verdict, "VERIFIED");
  assert.equal(wired.result.structuredContent.checks.receipt.verdict, "VERIFIED");
  assert.equal(wired.result.structuredContent.checks.logScan.verdict, "USABLE");

  const wrongChain = await req(5, "tools/call", { name: "coreguard_verify_x402_settlement", arguments: { ...verifyArgs, chainId: 1 } });
  assert.equal(wrongChain.result.structuredContent.verdict, "UNVERIFIED");
  assert.ok(wrongChain.result.structuredContent.issues.includes("CHAIN_MISMATCH"));

  const claim = await req(6, "tools/call", {
    name: "coreguard_verify_x402_settlement",
    arguments: { ...verifyArgs, settlement: { network: "base", asset: "USDC", amount: "1000000", payTo, status: "pending" }, facilitatorPayload: { network: "base", asset: "USDC", amount: "1000000", payTo, txRef: receipt.transactionHash, status: "success", success: true } },
  });
  assert.equal(claim.result.structuredContent.checks.facilitatorClaim.verdict, "UNVERIFIED");
  assert.equal(claim.result.structuredContent.verdict, "UNVERIFIED");
  child.stdin.end();
  await Promise.race([once(child, "exit"), new Promise(r => setTimeout(r, 2000))]);
});
