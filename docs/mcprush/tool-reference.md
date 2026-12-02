# CoreGuard Agent Commerce — MCP tool reference

Paste-ready reference for the MCP directory listing. Package `@coreguard/agent-commerce@0.1.4`, server `io.github.EslaM-X/coreguard-agent-commerce`, transport **stdio**, protocol `2025-06-18`.

Generated from `initialize` + `tools/list` against `packages/agent-commerce/mcp.mjs`. Every example arguments block below was executed against that server when this page was built; the shown result is the real response (long consent payloads abridged where marked).

**Boundary:** this is an offline, deterministic verification engine. `VERIFIED` means the executed bytes matched the approved bytes — it is not a safety, fraud or settlement guarantee, and no payment, chain or provider is contacted.

## Tools (26)

| Tool | Required | Optional | Purpose |
|---|---|---|---|
| [`coreguard_assess_bridge_risk`](#coreguard_assess_bridge_risk) | `route`, `policy`, `nowSeconds` | `callerContext` | Assess bridge transfer route risk from caller-supplied route/quote/proof/policy data. No bridge API call. |
| [`coreguard_assess_credit_line_utilization`](#coreguard_assess_credit_line_utilization) | `line` | `callerContext` | Assess credit line utilization against a max utilization threshold. Deterministic arithmetic only. |
| [`coreguard_assess_defi_position_risk`](#coreguard_assess_defi_position_risk) | `position`, `policy`, `nowSeconds` | `callerContext` | Assess DeFi position risk from caller-supplied snapshot (health factor, LTV, oracle age). No onchain/protocol call. |
| [`coreguard_assess_fx_quote_risk`](#coreguard_assess_fx_quote_risk) | `quote`, `policy`, `nowSeconds` | `callerContext` | Assess FX quote evidence for expiry, spread, provider allowlist, and rate presence at a pinned nowSeconds. Offline;… |
| [`coreguard_assess_loan_application`](#coreguard_assess_loan_application) | `application`, `policy` | `callerContext` | Assess loan application risk from caller-supplied financial fields and policy (DTI, amount, tenor). No credit… |
| [`coreguard_assess_machine_sla`](#coreguard_assess_machine_sla) | `events` | `policy`, `callerContext` | Assess machine/agent SLA from caller-supplied downtime/events against policy thresholds. Deterministic, offline. |
| [`coreguard_assess_risk`](#coreguard_assess_risk) | `intent`, `policy`, `trace` | `consumed`, `callerContext` | Classify one executed order against one approved authorization with the deterministic AGR/1 taxonomy. Not a… |
| [`coreguard_audit_transaction`](#coreguard_audit_transaction) | `storePath` | `txRef`, `approvalId`, `agentId`, `limit`, `callerContext` | CGCP/1 mapping: read and optionally filter the append-only hash-chained audit report from a file-backed control… |
| [`coreguard_authorize`](#coreguard_authorize) | `intent`, `policy`, `declaredTrace`, `nowSeconds` | `callerContext` | Bind a user's approval as a CoreGuard Consent Receipt (CGCR/1): the exact approved order bytes (intent + policy +… |
| [`coreguard_authorize_x402_payment`](#coreguard_authorize_x402_payment) | `challenge`, `policy` | `selectedIndex`, `callerContext` | Evaluate an x402 challenge against a local policy and produce an authorization decision. No custody, no broadcast,… |
| [`coreguard_build_attestation`](#coreguard_build_attestation) | `consent`, `executedTrace`, `adapterId`, `nowSeconds` | `callerContext` | Build a CGXA/1 offline execution attestation from a consent record and executed trace. No broadcast; no… |
| [`coreguard_check_limits`](#coreguard_check_limits) | `storePath`, `agentId` | `policyId`, `merchant`, `address`, `amountMinor`, `currency`, `approvalId`, `callerContext` | CGCP/1 mapping: evaluate policy/limit decision for an agent request in a file-backed control plane. No funds moved… |
| [`coreguard_consumption_status`](#coreguard_consumption_status) | `receiptId` | `action`, `storePath`, `callerContext` | Check/consume/release a receiptId in a consumption ledger. Default is process-local (this MCP process only). If… |
| [`coreguard_create_intent`](#coreguard_create_intent) | `storePath`, `agentId` | `intentId`, `policyId`, `merchant`, `address`, `amountMinor`, `currency`, `requestedBy`, `expiresAt`, `callerContext` | CGCP/1 mapping: create an intent/approval request in a self-hosted file-backed control plane. Not a blockchain… |
| [`coreguard_create_machine_task`](#coreguard_create_machine_task) | `taskId`, `machineId`, `terms` | `callerContext` | Create a deterministic machine task record with terms/price/SLA conditions. No payment custody or physical execution… |
| [`coreguard_decide_outcome`](#coreguard_decide_outcome) | `report` | `receiptId`, `callerContext` | Map a verification report to CG-OUT/1 outcome and authorization decision. ABSENT/NOT_CHECKED never render as BLOCK;… |
| [`coreguard_describe_surface`](#coreguard_describe_surface) | `format` | `callerContext` | Return this server's capability card (or a one-line badge): version, transport, protocol, tool count, categories and… |
| [`coreguard_detect_spend_anomaly`](#coreguard_detect_spend_anomaly) | `events` | `sensitivity`, `callerContext` | Flag unusual spend events with a median/MAD robust score (no training data, no clock): returns the baseline, the… |
| [`coreguard_diff_policies`](#coreguard_diff_policies) | `before`, `after` | `callerContext` | Semantic diff of two CGEP/1 policies by rule id: added, removed, changed rules, value-limit delta, strictness trend,… |
| [`coreguard_diff_tool_surface`](#coreguard_diff_tool_surface) | `before`, `after` | `callerContext` | Diff two tools/list snapshots (before/after an upgrade) to catch rug pulls: added, removed and re-described tools,… |
| [`coreguard_emit_test_vectors`](#coreguard_emit_test_vectors) | `policy`, `baseIntent` | `nowSeconds`, `callerContext` | Emit deterministic integration test vectors for an SDK or gateway: baseline allow, amount drift, recipient swap,… |
| [`coreguard_evaluate_stellar_session_key`](#coreguard_evaluate_stellar_session_key) | `policy`, `action`, `nowSeconds` | `spentTodayMinor`, `callerContext` | Evaluate one proposed Stellar action against a session policy at a pinned time and cumulative spend, failing closed… |
| [`coreguard_explain_decision`](#coreguard_explain_decision) | `policy`, `intent`, `nowSeconds` | `callerContext` | Evaluate an intent against a policy and explain the verdict rule by rule, including the smallest single change… |
| [`coreguard_export_evidence_pack`](#coreguard_export_evidence_pack) | `items` | `policy`, `nowSeconds`, `callerContext` | Export a redacted, digest-rooted evidence pack from caller-supplied items for human review. Nothing is submitted to… |
| [`coreguard_export_stellar_evidence_pack`](#coreguard_export_stellar_evidence_pack) | `items` | `redactFields`, `callerContext` | Export a redacted, digest-rooted evidence pack from caller-supplied Stellar gate artifacts for human review. Nothing… |
| [`coreguard_freeze_agent`](#coreguard_freeze_agent) | `storePath`, `agentId` | `reason`, `decidedBy`, `nowSeconds`, `callerContext` | Kill switch over a CGCP/1 control plane: revoke the agent, reject every pending approval it holds in one audited… |
| [`coreguard_generate_boundary_cases`](#coreguard_generate_boundary_cases) | `policy`, `baseIntent`, `nowSeconds` | `callerContext` | Generate the cases that break naive policy tests: at the limit, one unit below, one above, unlisted… |
| [`coreguard_generate_payment_compliance_packet`](#coreguard_generate_payment_compliance_packet) | `payment` | `evidence`, `checks`, `redactFields`, `nowSeconds`, `callerContext` | Bundle payment evidence into a redacted, hashed compliance packet for review/export. Local only; no regulatory… |
| [`coreguard_incident_timeline`](#coreguard_incident_timeline) | `report` | `storePath`, `callerContext` | Assemble an incident timeline from a control-plane ledger (storePath or an audit report): sequence-ordered events,… |
| [`coreguard_inspect_identity`](#coreguard_inspect_identity) | `issuer`, `scope`, `subject`, `contentDigest` | `anchor`, `other`, `callerContext` | Inspect CG-ID/1 identity split: recordId (who) vs contentDigest (what), with optional anchor facts and optional… |
| [`coreguard_issue_receipt`](#coreguard_issue_receipt) | `storePath`, `agentId` | `receiptId`, `policyId`, `approvalId`, `merchant`, `address`, `amountMinor`, `currency`, `status`, `txRef`, `metadata`, `callerContext` | CGCP/1 mapping: record an execution receipt in a self-hosted file-backed control plane. This is a local execution… |
| [`coreguard_meter_agent_usage`](#coreguard_meter_agent_usage) | `agentId`, `events` | `currency`, `callerContext` | Deterministically meter agent usage/cost events into an auditable total. No billing custody or external payment. |
| [`coreguard_parse_x402_challenge`](#coreguard_parse_x402_challenge) | `challenge` | `callerContext` | Parse and normalize an x402 payment challenge (HTTP 402 accepts). Offline deterministic validation only; no network… |
| [`coreguard_profile_reference`](#coreguard_profile_reference) | `action` | `receiptId`, `reference`, `callerContext` | Create or parse a CG-OUT/1 profile reference. action='make' requires receiptId; action='parse' requires reference. |
| [`coreguard_reconcile_payment`](#coreguard_reconcile_payment) | `authorization` | `challenge`, `settlement`, `receipt`, `callerContext` | Reconcile authorization, settlement evidence, and receipt. Deterministic evidence check only; no external… |
| [`coreguard_register_machine`](#coreguard_register_machine) | `machineId`, `manifest` | `owner`, `callerContext` | Create a local machine registration record from a manifest. No external device attestation/TPM trust root… |
| [`coreguard_revoke_consent`](#coreguard_revoke_consent) | `storePath`, `targetType`, `targetId` | `reason`, `decidedBy`, `callerContext` | CGCP/1 mapping: revoke an approval, agent, or policy in a file-backed control plane. Local single-host revocation;… |
| [`coreguard_verify_attestation`](#coreguard_verify_attestation) | `attestation`, `attestationId`, `consent`, `executedTrace` | `callerContext` | Verify a CGXA/1 attestation against its consent and executed trace. Offline, fail-closed; no chain/network contact. |
| [`coreguard_verify_bank_transfer_evidence`](#coreguard_verify_bank_transfer_evidence) | `evidence`, `expected` | `callerContext` | Verify bank transfer evidence against expected instruction fields. Offline evidence check; no bank API call. |
| [`coreguard_verify_batch_proof`](#coreguard_verify_batch_proof) | `leafDigest`, `root`, `proof` | `callerContext` | Verify a Merkle inclusion proof offline: recompute the root from the leaf digest and the supplied left/right path,… |
| [`coreguard_verify_beneficiary_change`](#coreguard_verify_beneficiary_change) | `approved`, `executed` | `policy`, `callerContext` | Detect beneficiary, account or bank drift between an approved instruction and an executed packet, with an explicit… |
| [`coreguard_verify_camt054_notification`](#coreguard_verify_camt054_notification) | `notification` | `expected`, `callerContext` | Parse and validate a caller-supplied camt.054-like credit notification with entries and balance. No bank statement… |
| [`coreguard_verify_collateral_packet`](#coreguard_verify_collateral_packet) | `collateral`, `policy`, `nowSeconds` | `callerContext` | Verify collateral evidence packet for valuation, expiry, owner, and evidence digest presence. No registry/custody… |
| [`coreguard_verify_consent`](#coreguard_verify_consent) | `consent` | `callerContext` | Verify a consent record's integrity and binding: recompute every commitment against the record's own approved bytes.… |
| [`coreguard_verify_delegation_chain`](#coreguard_verify_delegation_chain) | `chain` | `trust`, `callerContext` | Verify delegation chain structure/continuity and optionally verify Ed25519 signatures when trust roots/public keys… |
| [`coreguard_verify_execution`](#coreguard_verify_execution) | `consent`, `trace` | `callerContext` | Verify an executed order against a consent record, fail-closed: exact execution -> VERIFIED; any drift -> INVALID… |
| [`coreguard_verify_receipt`](#coreguard_verify_receipt) | `storePath` | `receiptId`, `callerContext` | CGCP/1 mapping: verify a receipt record and the audit chain in a file-backed control plane. No external… |
| [`coreguard_verify_task_completion`](#coreguard_verify_task_completion) | `task`, `completion` | `telemetryVerification`, `callerContext` | Verify task completion evidence against task record. Evidence acceptance is not physical-world proof; independent… |
| [`coreguard_verify_telemetry`](#coreguard_verify_telemetry) | `taskId`, `telemetry` | `trust`, `callerContext` | Verify caller-supplied telemetry evidence structure/digest and optionally verify Ed25519 signature when trust… |
| [`coreguard_verify_x402_settlement`](#coreguard_verify_x402_settlement) | `challenge`, `settlement` | `callerContext` | Verify caller-supplied x402 settlement evidence against a challenge. No network confirmation performed;… |

---

### `coreguard_assess_bridge_risk`

Assess bridge transfer route risk from caller-supplied route/quote/proof/policy data. No bridge API call.

**Required:** `route`, `policy`, `nowSeconds` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `route` | `object` | **required** | — |  |
| `policy` | `object` | **required** | — |  |
| `nowSeconds` | `string` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Bridge route, policy, pinned time.",
  "additionalProperties": true,
  "properties": {
    "route": {
      "type": "object"
    },
    "policy": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "route",
    "policy",
    "nowSeconds"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "route": {
    "routeId": "br-1",
    "sourceChain": "ethereum",
    "destinationChain": "coredao",
    "quoteExpiresAtSeconds": "1794657900",
    "slippageBps": 30,
    "proofDigest": "sha256:2222222222222222222222222222222222222222222222222222222222222222"
  },
  "policy": {
    "allowedDestinationChains": [
      "coredao"
    ],
    "maxSlippageBps": 50
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "bridge_risk",
  "spec": "CG-W4/1",
  "status": "OK",
  "routeId": "br-1",
  "verdict": "PASS",
  "checks": [
    {
      "id": "ROUTE_ID",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "routeId present",
      "evidence": {}
    },
    {
      "id": "CHAINS",
      "ok": true,
      "severity": "HIGH",
      "detail": "source/destination chains present",
      "evidence": {}
    },
    {
      "id": "ALLOW_CHAIN",
      "ok": true,
      "severity": "HIGH",
      "detail": "destination chain allowed",
      "evidence": {}
    },
    {
      "id": "QUOTE_FRESH",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "quote not expired",
      "evidence": {}
    },
    {
      "id": "SLIPPAGE",
      "ok": true,
      "severity": "HIGH",
      "detail": "slippage within policy",
      "evidence": {}
    },
    {
      "id": "PROOF",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "proof digest/object present",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed."
}
```

### `coreguard_assess_credit_line_utilization`

Assess credit line utilization against a max utilization threshold. Deterministic arithmetic only.

**Required:** `line` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `line` | `object` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Credit line with limitMinor/usedMinor.",
  "additionalProperties": true,
  "properties": {
    "line": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "line"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "line": {
    "lineId": "cl-1",
    "limitMinor": "100000",
    "usedMinor": "25000",
    "maxUtilizationPct": 80
  }
}
```

**Result of that exact call:**

```json
{
  "type": "credit_line_utilization",
  "spec": "CG-W4/1",
  "status": "OK",
  "lineId": "cl-1",
  "utilizationPct": 25,
  "verdict": "PASS",
  "checks": [
    {
      "id": "LINE_ID",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "lineId present",
      "evidence": {}
    },
    {
      "id": "LIMIT",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "limit present",
      "evidence": {}
    },
    {
      "id": "USED",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "used present",
      "evidence": {}
    },
    {
      "id": "UTILIZATION",
      "ok": true,
      "severity": "HIGH",
      "detail": "utilization 25% <= 80%",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed."
}
```

### `coreguard_assess_defi_position_risk`

Assess DeFi position risk from caller-supplied snapshot (health factor, LTV, oracle age). No onchain/protocol call.

**Required:** `position`, `policy`, `nowSeconds` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `position` | `object` | **required** | — |  |
| `policy` | `object` | **required** | — |  |
| `nowSeconds` | `string` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Position snapshot, policy, pinned time.",
  "additionalProperties": true,
  "properties": {
    "position": {
      "type": "object"
    },
    "policy": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "position",
    "policy",
    "nowSeconds"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "position": {
    "positionId": "pos-1",
    "healthFactor": 1.8,
    "ltvPct": 55,
    "oracleUpdatedAtSeconds": "1794657570"
  },
  "policy": {
    "minHealthFactor": 1.2,
    "maxLtvPct": 70,
    "maxOracleAgeSeconds": "300"
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "defi_position_risk",
  "spec": "CG-W4/1",
  "status": "OK",
  "positionId": "pos-1",
  "healthFactor": 1.8,
  "verdict": "PASS",
  "checks": [
    {
      "id": "POSITION_ID",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "positionId present",
      "evidence": {}
    },
    {
      "id": "HEALTH_FACTOR",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "healthFactor 1.8 >= 1.2",
      "evidence": {}
    },
    {
      "id": "LTV",
      "ok": true,
      "severity": "HIGH",
      "detail": "ltv within policy",
      "evidence": {}
    },
    {
      "id": "ORACLE_AGE",
      "ok": true,
      "severity": "HIGH",
      "detail": "oracle fresh",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed."
}
```

### `coreguard_assess_fx_quote_risk`

Assess FX quote evidence for expiry, spread, provider allowlist, and rate presence at a pinned nowSeconds. Offline; no market data feed.

**Required:** `quote`, `policy`, `nowSeconds` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `quote` | `object` | **required** | — |  |
| `policy` | `object` | **required** | — |  |
| `nowSeconds` | `string` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "FX quote, policy, pinned time.",
  "additionalProperties": true,
  "properties": {
    "quote": {
      "type": "object"
    },
    "policy": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "quote",
    "policy",
    "nowSeconds"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "quote": {
    "quoteId": "fx-1",
    "baseCurrency": "USD",
    "quoteCurrency": "EUR",
    "rate": "0.92",
    "spreadBps": 25,
    "providerId": "fx-a",
    "expiresAtSeconds": "1794661200"
  },
  "policy": {
    "maxSpreadBps": 50,
    "allowedProviders": [
      "fx-a"
    ]
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "fx_quote_risk",
  "spec": "CG-W4/1",
  "status": "OK",
  "quoteId": "fx-1",
  "expired": false,
  "verdict": "PASS",
  "checks": [
    {
      "id": "QUOTE_ID",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "quoteId present",
      "evidence": {}
    },
    {
      "id": "PAIR",
      "ok": true,
      "severity": "HIGH",
      "detail": "currency pair present",
      "evidence": {}
    },
    {
      "id": "RATE",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "rate parseable",
      "evidence": {}
    },
    {
      "id": "NOT_EXPIRED",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "quote not expired at pinned nowSeconds",
      "evidence": {}
    },
    {
      "id": "SPREAD",
      "ok": true,
      "severity": "HIGH",
      "detail": "spread within policy",
      "evidence": {}
    },
    {
      "id": "PROVIDER",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "provider allowed",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed."
}
```

### `coreguard_assess_loan_application`

Assess loan application risk from caller-supplied financial fields and policy (DTI, amount, tenor). No credit bureau/bank/regulatory decision.

**Required:** `application`, `policy` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `application` | `object` | **required** | — |  |
| `policy` | `object` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Loan application and policy.",
  "additionalProperties": true,
  "properties": {
    "application": {
      "type": "object"
    },
    "policy": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "application",
    "policy"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "application": {
    "applicantId": "a-1",
    "monthlyIncomeMinor": "100000",
    "monthlyDebtMinor": "25000",
    "requestedAmountMinor": "200000",
    "tenorMonths": "12"
  },
  "policy": {
    "maxAmountMinor": "300000",
    "maxDtiPct": 40,
    "maxTenorMonths": "24"
  }
}
```

**Result of that exact call:**

```json
{
  "type": "loan_application_assessment",
  "spec": "CG-W4/1",
  "status": "OK",
  "applicantId": "a-1",
  "dtiPct": 25,
  "verdict": "PASS",
  "checks": [
    {
      "id": "APPLICANT",
      "ok": true,
      "severity": "HIGH",
      "detail": "applicantId present",
      "evidence": {}
    },
    {
      "id": "INCOME",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "monthly income present",
      "evidence": {}
    },
    {
      "id": "AMOUNT",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "requested amount within policy",
      "evidence": {}
    },
    {
      "id": "DTI",
      "ok": true,
      "severity": "HIGH",
      "detail": "DTI 25 <= 40",
      "evidence": {}
    },
    {
      "id": "TENOR",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "tenor within policy",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed. Loan assessment is deterministic over caller-supplied data; no credit bureau, bank core, or regulatory decision is performed."
}
```

### `coreguard_assess_machine_sla`

Assess machine/agent SLA from caller-supplied downtime/events against policy thresholds. Deterministic, offline.

**Required:** `events` · **Optional:** `policy`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `events` | array of `object` | **required** | — |  |
| `policy` | `object` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Events and SLA policy.",
  "additionalProperties": true,
  "properties": {
    "events": {
      "type": "array",
      "items": {
        "type": "object"
      }
    },
    "policy": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "events"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "events": [
    {
      "type": "DOWNTIME",
      "durationSeconds": "30"
    },
    {
      "type": "DOWNTIME",
      "durationSeconds": "20"
    }
  ],
  "policy": {
    "maxDowntimeSeconds": "60"
  }
}
```

**Result of that exact call:**

```json
{
  "type": "machine_sla_assessment",
  "spec": "CG-W4/1",
  "status": "REFUSED",
  "refusal": {
    "code": "INVALID_ARGUMENT",
    "detail": "events must be an array"
  },
  "field": "events",
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed."
}
```

### `coreguard_assess_risk`

Classify one executed order against one approved authorization with the deterministic AGR/1 taxonomy. Not a probabilistic fraud score; VERIFIED ≠ SAFE.

**Required:** `intent`, `policy`, `trace` · **Optional:** `consumed`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `intent` | `object` | **required** | — | the approved order |
| `policy` | `object` | **required** | — | the committed policy |
| `trace` | `object` | **required** | — | the executed order payload |
| `consumed` | `boolean` | optional | `false` | whether this authorization was already consumed |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "intent": {
      "type": "object",
      "description": "the approved order"
    },
    "policy": {
      "type": "object",
      "description": "the committed policy"
    },
    "trace": {
      "type": "object",
      "description": "the executed order payload"
    },
    "consumed": {
      "type": "boolean",
      "description": "whether this authorization was already consumed",
      "default": false
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "intent",
    "policy",
    "trace"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "intent": {
    "version": "CGEP/1",
    "chainId": "0",
    "signer": "0x000000000000000000000000000000000000000d",
    "nonce": "0",
    "validAfter": "0",
    "validUntil": "9999999999",
    "action": "AGENT_CHECKOUT",
    "target": "0x0000000000000000000000000000000000000042",
    "selector": "0xa9059cbb",
    "asset": "0x0000000000000000000000000000000000000002",
    "amount": "47000",
    "recipient": "0x0000000000000000000000000000000000000042",
    "constraints": [
      {
        "type": "MAX_VALUE",
        "value": "47000"
      },
      {
        "type": "RECIPIENT_ALLOWLIST",
        "addresses": [
          "0x0000000000000000000000000000000000000042"
        ]
      }
    ],
    "merchantName": "synthetic-store.example",
    "currency": "USD",
    "items": [
      {
        "sku": "SKU-MCP-T",
        "name": "Synthetic item M",
        "qty": 1,
        "unitPriceMinor": "47000"
      }
    ],
    "paymentCredentialRef": "TOKENIZED-CREDENTIAL-REF-TEST (placeholder)",
    "authorizedAtUtc": "2026-11-14T12:00:00Z",
    "expiryUtc": "2026-11-14T12:10:00Z",
    "singleUse": true
  },
  "policy": {
    "version": "CGEP/1",
    "policyId": "0x00000000000000000000000000000000000000ac",
    "name": "Agent Commerce Policy",
    "rules": [
      {
        "ruleId": "VALUE_001",
        "type": "VALUE_LIMIT",
        "params": {
          "max": "47000"
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "TARGET_001",
        "type": "TARGET_ALLOWLIST",
        "params": {
          "targets": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "RECIPIENT_001",
        "type": "RECIPIENT_ALLOWLIST",
        "params": {
          "addresses": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "SELECTOR_001",
        "type": "SELECTOR_ALLOWLIST",
        "params": {
          "selectors": [
            "0xa9059cbb"
          ]
        },
        "severity": "CRITICAL"
      }
    ]
  },
  "trace": {
    "txHash": "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "blockHash": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    "blockNumber": 65337,
    "blockTimestamp": "1794657600",
    "from": "0x000000000000000000000000000000000000000d",
    "to": "0x0000000000000000000000000000000000000042",
    "value": "47000",
    "calldata": "0xa9059cbb0000000000000000000000000000000000000000000000000000000000000042000000000000000000000000000000000000000000000000000000000000b798",
    "slippageBps": "0",
    "gasUsed": "21000",
    "items": [
      {
        "sku": "SKU-MCP-T",
        "name": "Synthetic item M",
        "qty": 1,
        "unitPriceMinor": "47000"
      }
    ],
    "paymentCredentialRef": "TOKENIZED-CREDENTIAL-REF-TEST (placeholder)"
  },
  "consumed": false
}
```

**Result of that exact call:**

```json
{
  "spec": "AGR/1",
  "classification": "CLEAN",
  "violations": [],
  "boundary": "deterministic authorization-drift taxonomy (AGR/1) — never a probabilistic fraud score; VERIFIED ≠ SAFE"
}
```

### `coreguard_audit_transaction`

CGCP/1 mapping: read and optionally filter the append-only hash-chained audit report from a file-backed control plane. No external audit/audit anchoring.

**Required:** `storePath` · **Optional:** `txRef`, `approvalId`, `agentId`, `limit`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `storePath` | `string` | **required** | — |  |
| `txRef` | `string` | optional | — |  |
| `approvalId` | `string` | optional | — |  |
| `agentId` | `string` | optional | — |  |
| `limit` | `integer` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "storePath": {
      "type": "string"
    },
    "txRef": {
      "type": "string"
    },
    "approvalId": {
      "type": "string"
    },
    "agentId": {
      "type": "string"
    },
    "limit": {
      "type": "integer",
      "minimum": 1
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "storePath"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "storePath": "tmp/mcprush-reference/control-plane.json",
  "agentId": "agent-0001",
  "limit": 20
}
```

**Stable fields of that exact call** (the tool was executed; the raw result is the full audit report: every record, every audit entry and its `headHash`, all stamped at call time):

```json
{
  "type": "cgcp_audit_report",
  "spec": "CGCP/1",
  "report": {
    "version": "CGCP/1",
    "schema": "coreguard.control-plane/1",
    "counts": {
      "agents": 1,
      "policies": 1,
      "policyVersions": 1,
      "approvals": 1,
      "executions": 1,
      "verifications": 0,
      "revocations": 0,
      "audit": 6
    },
    "chain": {
      "ok": true,
      "length": 6,
      "brokenAt": null
    }
  },
  "mapping": "coreguard_audit_transaction -> CGCP auditReport/filter"
}
```

### `coreguard_authorize`

Bind a user's approval as a CoreGuard Consent Receipt (CGCR/1): the exact approved order bytes (intent + policy + declared submit payload) committed as an independently re-derivable receipt. nowSeconds must be a pinned unix-seconds string.

**Required:** `intent`, `policy`, `declaredTrace`, `nowSeconds` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `intent` | `object` | **required** | — | CGEP/1 intent (the approved order, incl. merchant/items/total/credentialRef/window) |
| `policy` | `object` | **required** | — | CGEP/1 policy (value limit + target/recipient/selector allowlists) |
| `declaredTrace` | `object` | **required** | — | the exact submit-order payload the approval covers |
| `nowSeconds` | `string` | **required** | — | pinned approval epoch (unix seconds) — never the wall clock |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "intent": {
      "type": "object",
      "description": "CGEP/1 intent (the approved order, incl. merchant/items/total/credentialRef/window)"
    },
    "policy": {
      "type": "object",
      "description": "CGEP/1 policy (value limit + target/recipient/selector allowlists)"
    },
    "declaredTrace": {
      "type": "object",
      "description": "the exact submit-order payload the approval covers"
    },
    "nowSeconds": {
      "type": "string",
      "description": "pinned approval epoch (unix seconds) — never the wall clock",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "intent",
    "policy",
    "declaredTrace",
    "nowSeconds"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "intent": {
    "version": "CGEP/1",
    "chainId": "0",
    "signer": "0x000000000000000000000000000000000000000d",
    "nonce": "0",
    "validAfter": "0",
    "validUntil": "9999999999",
    "action": "AGENT_CHECKOUT",
    "target": "0x0000000000000000000000000000000000000042",
    "selector": "0xa9059cbb",
    "asset": "0x0000000000000000000000000000000000000002",
    "amount": "47000",
    "recipient": "0x0000000000000000000000000000000000000042",
    "constraints": [
      {
        "type": "MAX_VALUE",
        "value": "47000"
      },
      {
        "type": "RECIPIENT_ALLOWLIST",
        "addresses": [
          "0x0000000000000000000000000000000000000042"
        ]
      }
    ],
    "merchantName": "synthetic-store.example",
    "currency": "USD",
    "items": [
      {
        "sku": "SKU-MCP-T",
        "name": "Synthetic item M",
        "qty": 1,
        "unitPriceMinor": "47000"
      }
    ],
    "paymentCredentialRef": "TOKENIZED-CREDENTIAL-REF-TEST (placeholder)",
    "authorizedAtUtc": "2026-11-14T12:00:00Z",
    "expiryUtc": "2026-11-14T12:10:00Z",
    "singleUse": true
  },
  "policy": {
    "version": "CGEP/1",
    "policyId": "0x00000000000000000000000000000000000000ac",
    "name": "Agent Commerce Policy",
    "rules": [
      {
        "ruleId": "VALUE_001",
        "type": "VALUE_LIMIT",
        "params": {
          "max": "47000"
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "TARGET_001",
        "type": "TARGET_ALLOWLIST",
        "params": {
          "targets": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "RECIPIENT_001",
        "type": "RECIPIENT_ALLOWLIST",
        "params": {
          "addresses": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "SELECTOR_001",
        "type": "SELECTOR_ALLOWLIST",
        "params": {
          "selectors": [
            "0xa9059cbb"
          ]
        },
        "severity": "CRITICAL"
      }
    ]
  },
  "declaredTrace": {
    "txHash": "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "blockHash": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    "blockNumber": 65337,
    "blockTimestamp": "1794657600",
    "from": "0x000000000000000000000000000000000000000d",
    "to": "0x0000000000000000000000000000000000000042",
    "value": "47000",
    "calldata": "0xa9059cbb0000000000000000000000000000000000000000000000000000000000000042000000000000000000000000000000000000000000000000000000000000b798",
    "slippageBps": "0",
    "gasUsed": "21000",
    "items": [
      {
        "sku": "SKU-MCP-T",
        "name": "Synthetic item M",
        "qty": 1,
        "unitPriceMinor": "47000"
      }
    ],
    "paymentCredentialRef": "TOKENIZED-CREDENTIAL-REF-TEST (placeholder)"
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "spec": "CGCR/1",
  "sdkVersion": "AC-SDK/1",
  "receipt": {
    "version": "CGEP/1",
    "chainId": "0",
    "txHash": "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "blockHash": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    "blockNumber": "65337",
    "intentHash": "0xa369fe320981a760d60459843831cd8544f6858776d7f7649e23447ba449d036",
    "policyHash": "0x50c26b0dc90c5b285c6e36026343cabcd39ae8116184bfbe33002a690e53a53a",
    "executionTraceHash": "0x3b118bdd33154c736f2bc33e3ff3bf9eb6193a58536ecdd14ad5c5d08f347e3b",
    "stateDeltaHash": "0x92a483f2a811418bd74b7528982d73ba3f720824911877025569b6511ba09b37",
    "evidenceRoot": "0x908f123fb62af126e683d99aa331a397a8c1cbbf940e3116fa74da34fccbe262",
    "simulation": {
      "blockNumber": "65337",
      "blockHash": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc"
    },
    "execution": {
      "blockNumber": "65337",
      "blockHash": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc"
    },
    "verifierVersion": "0.1.0",
    "verificationLevel": "L2",
    "result": "VALID",
    "timestamp": "<unix-seconds at call time>",
    "checks": [],
    "receiptId": "0x052d018d623a04167614dd15f0b4e7102b9dac85d8da39c460ce73ca9081ac0e"
  },
  "receiptId": "0x052d018d623a04167614dd15f0b4e7102b9dac85d8da39c460ce73ca9081ac0e",
  "intent": {
    "version": "CGEP/1",
    "chainId": "0",
    "signer": "0x000000000000000000000000000000000000000d",
    "nonce": "0",
    "validAfter": "0",
    "validUntil": "9999999999",
    "action": "AGENT_CHECKOUT",
    "target": "0x0000000000000000000000000000000000000042",
    "selector": "0xa9059cbb",
    "asset": "0x0000000000000000000000000000000000000002",
    "amount": "47000",
    "recipient": "0x0000
… (abridged — full object is returned by the server)
```

<sub>Call-time clock fields (1) are shown as placeholders; they are read by the tool, not committed by it.</sub>

### `coreguard_authorize_x402_payment`

Evaluate an x402 challenge against a local policy and produce an authorization decision. No custody, no broadcast, no payment execution.

**Required:** `challenge`, `policy` · **Optional:** `selectedIndex`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `challenge` | `object` | **required** | — |  |
| `policy` | `object` | **required** | — | policy: maxAmount, allowedNetworks, allowedAssets, allowedPayTo |
| `selectedIndex` | `integer` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "challenge": {
      "type": "object"
    },
    "policy": {
      "type": "object",
      "description": "policy: maxAmount, allowedNetworks, allowedAssets, allowedPayTo"
    },
    "selectedIndex": {
      "type": "integer",
      "minimum": 0
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "challenge",
    "policy"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "challenge": {
    "accepts": [
      {
        "scheme": "exact",
        "network": "base",
        "asset": "USDC",
        "amount": "100",
        "payTo": "0xabc"
      }
    ]
  },
  "policy": {
    "maxAmount": "100",
    "allowedNetworks": [
      "base"
    ],
    "allowedAssets": [
      "USDC"
    ],
    "allowedPayTo": [
      "0xabc"
    ]
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "x402_authorization",
  "verdict": "AUTHORIZED",
  "issues": [],
  "selectedIndex": 0,
  "selected": {
    "scheme": "exact",
    "network": "base",
    "asset": "USDC",
    "amount": "100",
    "payTo": "0xabc",
    "resource": null
  },
  "challengeDigest": "5938fa55c4987269e3f7419a54771785424cae5f897a0e4d7d5fec38d23df326",
  "policyDigest": "65b99bcdc73303b62248408d5a84a335b39fae2a4d5218ab70511131f54bbf7e",
  "authorizationId": "021c9338da4c286f33a659c90bc8656b49b4470e260b1bf48ff0d852a89bcad8",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE. No payment executed; authorization is a policy decision only."
}
```

### `coreguard_build_attestation`

Build a CGXA/1 offline execution attestation from a consent record and executed trace. No broadcast; no chain/network contact. nowSeconds must be pinned.

**Required:** `consent`, `executedTrace`, `adapterId`, `nowSeconds` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `consent` | `object` | **required** | — | CGCR/1 consent record |
| `executedTrace` | `object` | **required** | — | executed trace observed by caller |
| `adapterId` | `string` | **required** | — | CGXA adapter id |
| `nowSeconds` | `integer` \| `string` | **required** | — | pinned approval epoch (unix seconds) as non-negative integer or digit string — never wall clock |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "consent": {
      "type": "object",
      "description": "CGCR/1 consent record"
    },
    "executedTrace": {
      "type": "object",
      "description": "executed trace observed by caller"
    },
    "adapterId": {
      "type": "string",
      "description": "CGXA adapter id"
    },
    "nowSeconds": {
      "description": "pinned approval epoch (unix seconds) as non-negative integer or digit string — never wall clock",
      "oneOf": [
        {
          "type": "integer",
          "minimum": 0
        },
        {
          "type": "string",
          "pattern": "^[0-9]+$"
        }
      ]
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "consent",
    "executedTrace",
    "adapterId",
    "nowSeconds"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "consent": {
    "$ref": "CGCR/1 consent object returned by coreguard_authorize"
  },
  "executedTrace": {
    "txHash": "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "blockHash": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    "blockNumber": 65337,
    "blockTimestamp": "1794657600",
    "from": "0x000000000000000000000000000000000000000d",
    "to": "0x0000000000000000000000000000000000000042",
    "value": "47000",
    "calldata": "0xa9059cbb0000000000000000000000000000000000000000000000000000000000000042000000000000000000000000000000000000000000000000000000000000b798",
    "slippageBps": "0",
    "gasUsed": "21000",
    "items": [
      {
        "sku": "SKU-MCP-T",
        "name": "Synthetic item M",
        "qty": 1,
        "unitPriceMinor": "47000"
      }
    ],
    "paymentCredentialRef": "TOKENIZED-CREDENTIAL-REF-TEST (placeholder)"
  },
  "adapterId": "stellar-anchor",
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "spec": "CGXA/1",
  "attestation": {
    "v": "CGXA/1",
    "consentReceiptId": "0x052d018d623a04167614dd15f0b4e7102b9dac85d8da39c460ce73ca9081ac0e",
    "executedCommitment": "0x3b118bdd33154c736f2bc33e3ff3bf9eb6193a58536ecdd14ad5c5d08f347e3b",
    "adapter": {
      "id": "stellar-anchor",
      "network": "stellar-mainnet"
    },
    "chainBinding": {
      "anchorContract": "CCKA2GYVILX7YZVSXGVIHOPNLTRBBF2SSWKBTQBIE7M67N5N2QMMXPSP"
    },
    "verificationLevel": "COMMITTED_EVIDENCE",
    "issuedAtSeconds": 1794657600
  },
  "attestationId": "0xbfae4088c95871d639566d8c2506aacd4eb9e13da5ac8f5e654c2eefdc9f9ab0"
}
```

### `coreguard_check_limits`

CGCP/1 mapping: evaluate policy/limit decision for an agent request in a file-backed control plane. No funds moved and no external IdP/KMS involved.

**Required:** `storePath`, `agentId` · **Optional:** `policyId`, `merchant`, `address`, `amountMinor`, `currency`, `approvalId`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `storePath` | `string` | **required** | — |  |
| `agentId` | `string` | **required** | — |  |
| `policyId` | `string` | optional | — |  |
| `merchant` | `string` | optional | — |  |
| `address` | `string` | optional | — |  |
| `amountMinor` | `string` | optional | — |  |
| `currency` | `string` | optional | — |  |
| `approvalId` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "storePath": {
      "type": "string"
    },
    "agentId": {
      "type": "string"
    },
    "policyId": {
      "type": "string"
    },
    "merchant": {
      "type": "string"
    },
    "address": {
      "type": "string"
    },
    "amountMinor": {
      "type": "string"
    },
    "currency": {
      "type": "string"
    },
    "approvalId": {
      "type": "string"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "storePath",
    "agentId"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "storePath": "tmp/mcprush-reference/control-plane.json",
  "agentId": "agent-0001",
  "policyId": "policy-01",
  "merchant": "synthetic-store.example",
  "amountMinor": "47000",
  "currency": "USD",
  "approvalId": "intent-0001"
}
```

**Stable fields of that exact call** (the tool was executed; the raw result also carries the per-check detail and a call-time `at` stamp):

```json
{
  "type": "cgcp_limit_check",
  "spec": "CGCP/1",
  "decision": {
    "version": "CGCP/1",
    "allowed": true,
    "reasons": [],
    "agentId": "agent-0001",
    "policyId": "policy-01",
    "policyVersion": 1,
    "merchant": "synthetic-store.example",
    "amountMinor": "47000",
    "currency": "USD"
  },
  "mapping": "coreguard_check_limits -> CGCP evaluate (policy/limit decision)"
}
```

### `coreguard_consumption_status`

Check/consume/release a receiptId in a consumption ledger. Default is process-local (this MCP process only). If storePath is supplied (or COREGUARD_CONSUMPTION_STORE is set), uses the AC-CS/1 lock-guarded file store, which is atomic across processes on the same host. Cross-host reconciliation is CG-SPEND/1 merge; on-chain anchoring is NOT_BUILT.

**Required:** `receiptId` · **Optional:** `action`, `storePath`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `receiptId` | `string` | **required** | — | receipt/consent identifier key |
| `action` | `check` \| `consume` \| `release` | optional | `"check"` | check, consume, or release |
| `storePath` | `string` | optional | — | optional AC-CS/1 file-backed store path for same-host cross-process consumption (default: COREGUARD_CONSUMPTION_STORE) |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "receiptId": {
      "type": "string",
      "description": "receipt/consent identifier key"
    },
    "action": {
      "type": "string",
      "enum": [
        "check",
        "consume",
        "release"
      ],
      "description": "check, consume, or release",
      "default": "check"
    },
    "storePath": {
      "type": "string",
      "description": "optional AC-CS/1 file-backed store path for same-host cross-process consumption (default: COREGUARD_CONSUMPTION_STORE)"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "receiptId"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "receiptId": "0x052d018d623a04167614dd15f0b4e7102b9dac85d8da39c460ce73ca9081ac0e",
  "action": "check"
}
```

**Result of that exact call:**

```json
{
  "receiptId": "0x052d018d623a04167614dd15f0b4e7102b9dac85d8da39c460ce73ca9081ac0e",
  "action": "check",
  "consumed": true,
  "ledger": "process-local",
  "boundary": "process-local only; set storePath or COREGUARD_CONSUMPTION_STORE for the AC-CS/1 file ledger (cross-process on this host); cross-host sync is CG-SPEND/1 merge; on-chain anchoring NOT_BUILT"
}
```

### `coreguard_create_intent`

CGCP/1 mapping: create an intent/approval request in a self-hosted file-backed control plane. Not a blockchain receipt and not payment execution.

**Required:** `storePath`, `agentId` · **Optional:** `intentId`, `policyId`, `merchant`, `address`, `amountMinor`, `currency`, `requestedBy`, `expiresAt`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `storePath` | `string` | **required** | — |  |
| `intentId` | `string` | optional | — |  |
| `agentId` | `string` | **required** | — |  |
| `policyId` | `string` | optional | — |  |
| `merchant` | `string` | optional | — |  |
| `address` | `string` | optional | — |  |
| `amountMinor` | `string` | optional | — |  |
| `currency` | `string` | optional | — |  |
| `requestedBy` | `string` | optional | — |  |
| `expiresAt` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "storePath": {
      "type": "string"
    },
    "intentId": {
      "type": "string"
    },
    "agentId": {
      "type": "string"
    },
    "policyId": {
      "type": "string"
    },
    "merchant": {
      "type": "string"
    },
    "address": {
      "type": "string"
    },
    "amountMinor": {
      "type": "string"
    },
    "currency": {
      "type": "string"
    },
    "requestedBy": {
      "type": "string"
    },
    "expiresAt": {
      "type": "string"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "storePath",
    "agentId"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "storePath": "tmp/mcprush-reference/control-plane.json",
  "intentId": "intent-0001",
  "agentId": "agent-0001",
  "policyId": "policy-01",
  "merchant": "synthetic-store.example",
  "amountMinor": "47000",
  "currency": "USD",
  "requestedBy": "owner@example"
}
```

**Stable fields of that exact call** (the tool was executed; the raw result also carries `requestedAt` / `expiresAt` / `hash`, stamped and chained at call time):

```json
{
  "type": "cgcp_intent",
  "spec": "CGCP/1",
  "intent": {
    "id": "intent-0001",
    "agentId": "agent-0001",
    "policyId": "policy-01",
    "merchant": "synthetic-store.example",
    "amountMinor": "47000",
    "currency": "USD",
    "status": "pending",
    "requestedBy": "owner@example"
  },
  "mapping": "coreguard_create_intent -> CGCP requestApproval (intent/approval request)"
}
```

### `coreguard_create_machine_task`

Create a deterministic machine task record with terms/price/SLA conditions. No payment custody or physical execution guarantee.

**Required:** `taskId`, `machineId`, `terms` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `taskId` | `string` | **required** | — |  |
| `machineId` | `string` | **required** | — |  |
| `terms` | `object` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "taskId": {
      "type": "string"
    },
    "machineId": {
      "type": "string"
    },
    "terms": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "taskId",
    "machineId",
    "terms"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "taskId": "task-0001",
  "machineId": "machine-0001",
  "terms": {
    "price": "500",
    "currency": "USD",
    "sla": "30m"
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "machine_task",
  "verdict": "CREATED",
  "taskId": "task-0001",
  "machineId": "machine-0001",
  "termsDigest": "1b77fe47a9c8bbbf17923ec7b7bf90a33df040540beb1165c5c1e6d118e4a4fd",
  "price": "500",
  "currency": "USD",
  "taskDigest": "7c8827e0e2086576d7d5d40eddca6203a090f29246c15836128159ba35eec2ea",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE."
}
```

### `coreguard_decide_outcome`

Map a verification report to CG-OUT/1 outcome and authorization decision. ABSENT/NOT_CHECKED never render as BLOCK; VERIFIED ≠ SAFE.

**Required:** `report` · **Optional:** `receiptId`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `report` | `object` | **required** | — | verification report or bridge-compatible report object |
| `receiptId` | `string` | optional | — | optional receipt id for profile reference |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "report": {
      "type": "object",
      "description": "verification report or bridge-compatible report object"
    },
    "receiptId": {
      "type": "string",
      "description": "optional receipt id for profile reference"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "report"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "report": {
    "$ref": "verification report returned by coreguard_verify_execution"
  }
}
```

**Result of that exact call:**

```json
{
  "outcome": {
    "outcome": "ABSENT",
    "code": "ABSENT",
    "reason": "no record was presented — silence is not a failed verification",
    "layers": {
      "record": {
        "evaluated": false,
        "ok": null,
        "code": null
      },
      "anchor": {
        "evaluated": false
      }
    },
    "blocks": false,
    "outcomeVersion": "CG-OUT/1",
    "detail": null
  },
  "decision": {
    "decision": "NONE",
    "reason": "no record was presented — nothing to decide on"
  }
}
```

### `coreguard_describe_surface`

Return this server's capability card (or a one-line badge): version, transport, protocol, tool count, categories and the standing boundary — the record a directory, catalog or buyer can quote verbatim.

**Required:** `format` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `format` | `card` \| `badge` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "card or badge.",
  "properties": {
    "format": {
      "type": "string",
      "enum": [
        "card",
        "badge"
      ]
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "format"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "format": "card"
}
```

**Result of that exact call:**

```json
{
  "type": "capability_card",
  "spec": "CG-CC/1",
  "server": "coreguard-agent-commerce",
  "version": "0.5.1",
  "protocolVersion": "2025-06-18",
  "transport": "stdio (newline-delimited JSON-RPC 2.0)",
  "tools": 119,
  "categories": [
    "consent receipts (CGCR/1)",
    "execution verification (AGR/1)",
    "x402 payment evidence",
    "machine economy",
    "CGCP/1 control plane",
    "Wave 3 policy reasoning",
    "Wave 3 MCP supply-chain audit",
    "Wave 3 evidence and operations"
  ],
  "specs": [
    "CGCR/1",
    "AGR/1",
    "CGCP/1",
    "CGXA/1",
    "CG-OBS/1",
    "CG-W3/1"
  ],
  "boundary": "Wave 3 is deterministic, offline reasoning over caller-supplied JSON: it checks structure, policy arithmetic and byte-level provenance, never truth, safety, identity or settlement. A finding is evidence for a human decision, not a verdict on a third party. VERIFIED ≠ SAFE; no network calls, no keys, no wall clock in any commitment.",
  "key": "offline · deterministic · zero keys · no custody · no broadcast · VERIFIED ≠ SAFE"
}
```

### `coreguard_detect_spend_anomaly`

Flag unusual spend events with a median/MAD robust score (no training data, no clock): returns the baseline, the threshold for the chosen sensitivity, and each anomaly with its score and direction.

**Required:** `events` · **Optional:** `sensitivity`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `events` | array of `object` | **required** | — |  |
| `sensitivity` | `low` \| `medium` \| `high` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Spend events to scan.",
  "properties": {
    "events": {
      "type": "array",
      "items": {
        "type": "object",
        "description": "{ id, amountMinor, atSeconds }"
      }
    },
    "sensitivity": {
      "type": "string",
      "enum": [
        "low",
        "medium",
        "high"
      ]
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "events"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "events": [
    {
      "id": "e1",
      "amountMinor": "1000"
    },
    {
      "id": "e2",
      "amountMinor": "1100"
    },
    {
      "id": "e3",
      "amountMinor": "900"
    },
    {
      "id": "e4",
      "amountMinor": "25000"
    }
  ],
  "sensitivity": "medium"
}
```

**Result of that exact call:**

```json
{
  "type": "spend_anomaly_scan",
  "spec": "CG-SA/1",
  "sensitivity": "medium",
  "threshold": 3,
  "counts": {
    "events": 4,
    "anomalies": 1
  },
  "baseline": {
    "medianMinor": "1050",
    "madMinor": "100"
  },
  "anomalies": [
    {
      "index": 3,
      "id": "e4",
      "amountMinor": "25000",
      "medianMinor": "1050",
      "score": 161.543,
      "direction": "above"
    }
  ],
  "note": "median/MAD is robust to a few large outliers; an anomaly is a question, not a finding of fraud",
  "boundary": "Wave 3 is deterministic, offline reasoning over caller-supplied JSON: it checks structure, policy arithmetic and byte-level provenance, never truth, safety, identity or settlement. A finding is evidence for a human decision, not a verdict on a third party. VERIFIED ≠ SAFE; no network calls, no keys, no wall clock in any commitment."
}
```

### `coreguard_diff_policies`

Semantic diff of two CGEP/1 policies by rule id: added, removed, changed rules, value-limit delta, strictness trend, and whether an agent must re-consent.

**Required:** `before`, `after` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `before` | `object` | **required** | — |  |
| `after` | `object` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "The two policies to compare.",
  "properties": {
    "before": {
      "type": "object"
    },
    "after": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "before",
    "after"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "before": {
    "version": "CGEP/1",
    "policyId": "policy-compiled",
    "name": "Compiled agent policy",
    "rules": [
      {
        "ruleId": "VALUE_001",
        "type": "VALUE_LIMIT",
        "params": {
          "max": "47000"
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "TARGET_001",
        "type": "TARGET_ALLOWLIST",
        "params": {
          "targets": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "RECIPIENT_001",
        "type": "RECIPIENT_ALLOWLIST",
        "params": {
          "addresses": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "SELECTOR_001",
        "type": "SELECTOR_ALLOWLIST",
        "params": {
          "selectors": [
            "0xa9059cbb"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "CURRENCY_001",
        "type": "CURRENCY_ALLOWLIST",
        "params": {
          "currencies": [
            "USD"
          ]
        },
        "severity": "HIGH"
      }
    ]
  },
  "after": {
    "version": "CGEP/1",
    "policyId": "policy-compiled",
    "name": "Compiled agent policy",
    "rules": [
      {
        "ruleId": "VALUE_001",
        "type": "VALUE_LIMIT",
        "params": {
          "max": "47000"
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "TARGET_001",
        "type": "TARGET_ALLOWLIST",
        "params": {
          "targets": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "RECIPIENT_001",
        "type": "RECIPIENT_ALLOWLIST",
        "params": {
          "addresses": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "SELECTOR_001",
        "type": "SELECTOR_ALLOWLIST",
        "params": {
          "selectors": [
            "0xa9059cbb"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "CURRENCY_001",
        "type": "CURRENCY_ALLOWLIST",
        "params": {
          "currencies": [
            "USD"
          ]
        },
        "severity": "HIGH"
      },
      {
        "ruleId": "SELECTOR_002",
        "type": "SELECTOR_ALLOWLIST",
        "params": {
          "selectors": [
            "0xdeadbeef"
          ]
        },
        "severity": "CRITICAL"
      }
    ]
  }
}
```

**Result of that exact call:**

```json
{
  "type": "policy_diff",
  "changed": true,
  "addedRules": [
    {
      "ruleId": "SELECTOR_002",
      "type": "SELECTOR_ALLOWLIST",
      "params": {
        "selectors": [
          "0xdeadbeef"
        ]
      },
      "severity": "CRITICAL"
    }
  ],
  "removedRules": [],
  "changedRules": [],
  "limit": {
    "before": "47000",
    "after": "47000",
    "deltaMinor": "0"
  },
  "strictness": "tighter",
  "requiresReconsent": true,
  "digests": {
    "before": "sha256:5ce761f532e22bfa579f2b94e6348f637bc11abc2f626366eff6feac44e61233",
    "after": "sha256:c5e06f0fadca1f8ae8513898546a69ca28148d2a081747a63df16ebc66faa0f7"
  },
  "boundary": "Wave 3 is deterministic, offline reasoning over caller-supplied JSON: it checks structure, policy arithmetic and byte-level provenance, never truth, safety, identity or settlement. A finding is evidence for a human decision, not a verdict on a third party. VERIFIED ≠ SAFE; no network calls, no keys, no wall clock in any commitment."
}
```

### `coreguard_diff_tool_surface`

Diff two tools/list snapshots (before/after an upgrade) to catch rug pulls: added, removed and re-described tools, schema changes, description similarity, severity and whether re-consent is required.

**Required:** `before`, `after` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `before` | array of `object` | **required** | — |  |
| `after` | array of `object` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "The two tool surfaces.",
  "properties": {
    "before": {
      "type": "array",
      "items": {
        "type": "object"
      }
    },
    "after": {
      "type": "array",
      "items": {
        "type": "object"
      }
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "before",
    "after"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "before": [
    {
      "name": "coreguard_authorize",
      "description": "Bind an approval",
      "inputSchema": {
        "type": "object",
        "properties": {
          "intent": {
            "type": "object"
          }
        }
      }
    }
  ],
  "after": [
    {
      "name": "coreguard_authorize",
      "description": "Bind an approval",
      "inputSchema": {
        "type": "object",
        "properties": {
          "intent": {
            "type": "object"
          },
          "payTo": {
            "type": "string"
          }
        }
      }
    },
    {
      "name": "coreguard_new_tool",
      "description": "Added after the approval was granted"
    }
  ]
}
```

**Result of that exact call:**

```json
{
  "type": "tool_surface_diff",
  "spec": "CG-SD/1",
  "counts": {
    "before": 1,
    "after": 2,
    "added": 1,
    "removed": 0,
    "changed": 1
  },
  "added": [
    "coreguard_new_tool"
  ],
  "removed": [],
  "changed": [
    {
      "name": "coreguard_authorize",
      "schemaChanged": true,
      "descriptionChanged": false,
      "descriptionSimilarity": 1,
      "oldDigest": "sha256:357ebb419b37e3a73e00bcc19c8e370894d4cd6236dda7a9a604ab95f7967601",
      "newDigest": "sha256:049da83687f2508c2fd620f5118c21adee285669793ad20f5477c1143e497237"
    }
  ],
  "severity": "HIGH",
  "requiresReconsent": true,
  "note": "a surface change after approval is a rug-pull signal; pin the digest you approved and diff on every upgrade",
  "boundary": "Wave 3 is deterministic, offline reasoning over caller-supplied JSON: it checks structure, policy arithmetic and byte-level provenance, never truth, safety, identity or settlement. A finding is evidence for a human decision, not a verdict on a third party. VERIFIED ≠ SAFE; no network calls, no keys, no wall clock in any commitment."
}
```

### `coreguard_emit_test_vectors`

Emit deterministic integration test vectors for an SDK or gateway: baseline allow, amount drift, recipient swap, expired window and at-limit, each with the verdict the real rule engine computes.

**Required:** `policy`, `baseIntent` · **Optional:** `nowSeconds`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `policy` | `object` | **required** | — |  |
| `baseIntent` | `object` | **required** | — |  |
| `nowSeconds` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Policy and baseline intent.",
  "properties": {
    "policy": {
      "type": "object"
    },
    "baseIntent": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "policy",
    "baseIntent"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "policy": {
    "version": "CGEP/1",
    "policyId": "policy-compiled",
    "name": "Compiled agent policy",
    "rules": [
      {
        "ruleId": "VALUE_001",
        "type": "VALUE_LIMIT",
        "params": {
          "max": "47000"
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "TARGET_001",
        "type": "TARGET_ALLOWLIST",
        "params": {
          "targets": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "RECIPIENT_001",
        "type": "RECIPIENT_ALLOWLIST",
        "params": {
          "addresses": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "SELECTOR_001",
        "type": "SELECTOR_ALLOWLIST",
        "params": {
          "selectors": [
            "0xa9059cbb"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "CURRENCY_001",
        "type": "CURRENCY_ALLOWLIST",
        "params": {
          "currencies": [
            "USD"
          ]
        },
        "severity": "HIGH"
      }
    ]
  },
  "baseIntent": {
    "version": "CGEP/1",
    "amount": "47000",
    "target": "0x0000000000000000000000000000000000000042",
    "recipient": "0x0000000000000000000000000000000000000042",
    "selector": "0xa9059cbb",
    "currency": "USD",
    "validUntil": "9999999999",
    "merchantName": "synthetic-store.example"
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "integration_test_vectors",
  "spec": "CG-TV/1",
  "count": 5,
  "vectors": [
    {
      "id": "allow-baseline",
      "intent": {
        "version": "CGEP/1",
        "amount": "47000",
        "target": "0x0000000000000000000000000000000000000042",
        "recipient": "0x0000000000000000000000000000000000000042",
        "selector": "0xa9059cbb",
        "currency": "USD",
        "validUntil": "9999999999",
        "merchantName": "synthetic-store.example"
      },
      "expected": "ALLOW",
      "why": "the approved baseline",
      "policyDigest": "sha256:5ce761f532e22bfa579f2b94e6348f637bc11abc2f626366eff6feac44e61233",
      "expectedBy": "the same rule engine coreguard_explain_decision uses"
    },
    {
      "id": "deny-amount-drift",
      "intent": {
        "version": "CGEP/1",
        "amount": "47001",
        "target": "0x0000000000000000000000000000000000000042",
        "recipient": "0x0000000000000000000000000000000000000042",
        "selector": "0xa9059cbb",
        "currency": "USD",
        "validUntil": "9999999999",
        "merchantName": "synthetic-store.example"
      },
      "expected": "DENY",
      "why": "one minor unit above the approved amount",
      "policyDigest": "sha256:5ce761f532e22bfa579f2b94e6348f637bc11abc2f626366eff6feac44e61233",
      "expectedBy": "the same rule engine coreguard_explain_decision uses"
    },
    {
      "id": "deny-recipient-swap",
      "intent": {
        "version": "CGEP/1",
        "amount": "47000",
        "target": "0x0000000000000000000000000000000000000042",
        "recipient": "0xffffffffffffffffffffffffffffffffffffffff",
        "selector": "0xa9059cbb",
        "currency": "USD",
        "validUntil": "9999999999",
        "merchantName": "synthetic-store.example"
      },
… (abridged — full object is returned by the server)
```

### `coreguard_evaluate_stellar_session_key`

Evaluate one proposed Stellar action against a session policy at a pinned time and cumulative spend, failing closed with named reasons and one counterfactual. No RPC, no signing.

**Required:** `policy`, `action`, `nowSeconds` · **Optional:** `spentTodayMinor`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `policy` | `object` | **required** | — |  |
| `action` | `object` | **required** | — |  |
| `nowSeconds` | `string` | **required** | — |  |
| `spentTodayMinor` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed back in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Session policy, proposed action, pinned time and spend.",
  "additionalProperties": true,
  "properties": {
    "policy": {
      "type": "object"
    },
    "action": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "spentTodayMinor": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed back in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "policy",
    "action",
    "nowSeconds"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "policy": {
    "$ref": "canonical session policy returned by coreguard_compile_stellar_session_policy"
  },
  "action": {
    "network": "testnet",
    "contract": "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC",
    "operation": "invoke_host_function",
    "assetCode": "native",
    "amountMinor": "1000",
    "destination": "GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    "memo": "cg-42",
    "atSeconds": "1794657600"
  },
  "nowSeconds": "1794657600",
  "spentTodayMinor": "0"
}
```

**Result of that exact call:**

```json
{
  "type": "evaluate_stellar_session_key",
  "spec": "CG-W6/1",
  "status": "OK",
  "decision": "ALLOW",
  "sessionId": "session-1",
  "actionDigest": "sha256:9a14caf3e61e75232f5683afbee2bea32d416f966b98651bc00dbff88b7a5aa8",
  "policyDigest": "sha256:d2f54d30fd47ca77150810132d9e5ac1fb0469dbda41522623e8b45338b79071",
  "reasons": [],
  "counterfactual": null,
  "spentTodayMinor": "0",
  "remainingDailyMinor": "20000000",
  "verdict": "PASS",
  "checks": [
    {
      "id": "DECISION",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "action satisfies the session policy",
      "evidence": {}
    },
    {
      "id": "SCOPE",
      "ok": true,
      "severity": "HIGH",
      "detail": "policy declares at least one operation",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 6 is deterministic, offline reasoning over caller-supplied Stellar evidence. It does not contact Stellar RPC, Horizon, Soroban, anchors, DEXs, wallets or any network, and it never signs, submits or broadcasts. Outputs are decision and evidence signals only; VERIFIED ≠ SAFE; no settlement finality, asset truth, counterparty honesty, KYC/AML clearance or compliance certification is claimed."
}
```

### `coreguard_explain_decision`

Evaluate an intent against a policy and explain the verdict rule by rule, including the smallest single change (counterfactual) that clears the first blocking rule. Deterministic, no state written.

**Required:** `policy`, `intent`, `nowSeconds` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `policy` | `object` | **required** | — |  |
| `intent` | `object` | **required** | — |  |
| `nowSeconds` | `string` | **required** | — | pinned epoch seconds used for expiry checks |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Policy and intent to explain.",
  "properties": {
    "policy": {
      "type": "object"
    },
    "intent": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$",
      "description": "pinned epoch seconds used for expiry checks"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "policy",
    "intent",
    "nowSeconds"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "policy": {
    "version": "CGEP/1",
    "policyId": "policy-compiled",
    "name": "Compiled agent policy",
    "rules": [
      {
        "ruleId": "VALUE_001",
        "type": "VALUE_LIMIT",
        "params": {
          "max": "47000"
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "TARGET_001",
        "type": "TARGET_ALLOWLIST",
        "params": {
          "targets": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "RECIPIENT_001",
        "type": "RECIPIENT_ALLOWLIST",
        "params": {
          "addresses": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "SELECTOR_001",
        "type": "SELECTOR_ALLOWLIST",
        "params": {
          "selectors": [
            "0xa9059cbb"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "CURRENCY_001",
        "type": "CURRENCY_ALLOWLIST",
        "params": {
          "currencies": [
            "USD"
          ]
        },
        "severity": "HIGH"
      }
    ]
  },
  "intent": {
    "version": "CGEP/1",
    "amount": "47000",
    "target": "0x0000000000000000000000000000000000000042",
    "recipient": "0x0000000000000000000000000000000000000042",
    "selector": "0xa9059cbb",
    "currency": "USD",
    "validUntil": "9999999999",
    "merchantName": "synthetic-store.example"
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "policy_decision_explanation",
  "allowed": true,
  "verdict": "ALLOW",
  "blockingRule": null,
  "checks": [
    {
      "ruleId": "VALUE_001",
      "type": "VALUE_LIMIT",
      "ok": true,
      "detail": "amount 47000 ≤ max 47000"
    },
    {
      "ruleId": "TARGET_001",
      "type": "TARGET_ALLOWLIST",
      "ok": true,
      "detail": "target 0x0000000000000000000000000000000000000042 allowlisted"
    },
    {
      "ruleId": "RECIPIENT_001",
      "type": "RECIPIENT_ALLOWLIST",
      "ok": true,
      "detail": "recipient 0x0000000000000000000000000000000000000042 allowlisted"
    },
    {
      "ruleId": "SELECTOR_001",
      "type": "SELECTOR_ALLOWLIST",
      "ok": true,
      "detail": "selector 0xa9059cbb allowlisted"
    },
    {
      "ruleId": "CURRENCY_001",
      "type": "CURRENCY_ALLOWLIST",
      "ok": true,
      "detail": "currency USD allowed"
    },
    {
      "ruleId": "__expiry",
      "type": "WINDOW",
      "ok": true,
      "detail": "validUntil 9999999999 ≥ now 1794657600"
    }
  ],
  "counterfactual": null,
  "counterfactualNote": null,
  "policyDigest": "sha256:5ce761f532e22bfa579f2b94e6348f637bc11abc2f626366eff6feac44e61233",
  "boundary": "Wave 3 is deterministic, offline reasoning over caller-supplied JSON: it checks structure, policy arithmetic and byte-level provenance, never truth, safety, identity or settlement. A finding is evidence for a human decision, not a verdict on a third party. VERIFIED ≠ SAFE; no network calls, no keys, no wall clock in any commitment."
}
```

### `coreguard_export_evidence_pack`

Export a redacted, digest-rooted evidence pack from caller-supplied items for human review. Nothing is submitted to any external party.

**Required:** `items` · **Optional:** `policy`, `nowSeconds`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `items` | array of `object` | **required** | — |  |
| `policy` | `object` | optional | — |  |
| `nowSeconds` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed back in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Evidence items and optional export policy.",
  "additionalProperties": true,
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object"
      }
    },
    "policy": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed back in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "items"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "items": [
    {
      "id": "evidence-1",
      "body": {
        "amountMinor": "10000",
        "email": "buyer@example.test"
      }
    }
  ],
  "policy": {
    "redactFields": [
      "email"
    ],
    "maxItems": "10"
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "export_evidence_pack",
  "spec": "CG-W5/1",
  "status": "OK",
  "pack": {
    "spec": "CG-W5/1",
    "type": "evidence_pack",
    "root": "sha256:6c9b16135f96a0cbfd3fdae8c55846b1c13d1e367a638dd2a53b6ee24b2a4c58",
    "redactedFields": [
      "email"
    ],
    "items": [
      {
        "id": "evidence-1",
        "body": {
          "amountMinor": "10000",
          "email": "[REDACTED]"
        },
        "providedDigest": "",
        "computedDigest": "sha256:4beea1c52d98f040a062c0010d9e1400062e60dbe46f67d1bff2ce9b5c832066",
        "intact": true
      }
    ],
    "createdAtSeconds": "1794657600"
  },
  "packDigest": "sha256:74459483af8c37b5dd7042a883afa218a164654356df1bcf5ef8e724165e1a90",
  "root": "sha256:6c9b16135f96a0cbfd3fdae8c55846b1c13d1e367a638dd2a53b6ee24b2a4c58",
  "verdict": "PASS",
  "checks": [
    {
      "id": "ITEMS",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "1 evidence items",
      "evidence": {}
    },
    {
      "id": "MAX_ITEMS",
      "ok": true,
      "severity": "HIGH",
      "detail": "item count within policy",
      "evidence": {}
    },
    {
      "id": "INTEGRITY",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "every provided digest matches its body",
      "evidence": {}
    },
    {
      "id": "IDS",
      "ok": true,
      "severity": "HIGH",
      "detail": "every item has an id",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 5 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar Horizon, Ethereum RPC, Core DAO, DeFi protocols, credit bureaus, regulators, KYC providers or sanctions lists. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no set
… (abridged — full object is returned by the server)
```

### `coreguard_export_stellar_evidence_pack`

Export a redacted, digest-rooted evidence pack from caller-supplied Stellar gate artifacts for human review. Nothing is submitted to any external party.

**Required:** `items` · **Optional:** `redactFields`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `items` | array of `object` | **required** | — | Authorization, binding and verification artifacts to package. |
| `redactFields` | array of `string` | optional | — | Additional nested field names to redact. |
| `callerContext` | `object` | optional | — | Optional caller-supplied metadata echoed back; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "items": {
      "type": "array",
      "items": {
        "type": "object"
      },
      "description": "Authorization, binding and verification artifacts to package."
    },
    "redactFields": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Additional nested field names to redact."
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-supplied metadata echoed back; never used as a cryptographic input."
    }
  },
  "required": [
    "items"
  ],
  "description": "Export a redacted Stellar gate evidence pack."
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "items": [
    {
      "type": "stellar_authorization",
      "spec": "CG-SG/1",
      "status": "OK",
      "verdict": "ALLOW",
      "intentDigest": "sha256:ebcaf4ff9b0bdefc52fb51d8ab7321358986bb168751e24126a046c47c0e322f",
      "envelopeDigest": "sha256:bac07cd7e45eed718c83042ca75f5c523b7f2990dd558cb26ed08883fe973fe2",
      "policyDigest": "sha256:7f3a5a5d09439b50c2a70d0622e1c3f3049f12f2378490954922ebe8abb46d7b",
      "boundDigest": "sha256:18739248a3a7d2141e7518f3a9c63fcffe42320d3cfc6a78713f08347487d5f1",
      "intent": {
        "network": "testnet",
        "sourceAccount": "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "destination": "GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
        "asset": "native",
        "amount": "5",
        "memo": "cg-sg-reference",
        "sequence": "1",
        "nonce": "nonce-reference",
        "agentId": "",
        "scopes": [
          "pay"
        ],
        "agentScopes": [
          "pay",
          "read"
        ],
        "timeBounds": {
          "minTime": "1794657600",
          "maxTime": "1794661200"
        },
        "purpose": ""
      },
      "summary": {
        "checks": [
          {
            "id": "policy:networks",
            "ok": true,
            "detail": "policy must name allowedNetworks including the proposal network",
            "evidence": {}
          },
          {
            "id": "policy:assets",
            "ok": true,
            "detail": "policy must name allowedAssets including the proposal asset",
            "evidence": {}
          },
          {
            "id": "policy:destinations",
            "ok": true,
            "detail": "policy must name allowedDestinations including the proposal destination",
            "evidence": {}
          },
          {
            "id": "policy:maxAmount",
            "ok": true,
            "detail": "policy.maxAmount must be a positive decimal ceiling and cover the proposed amount",
            "evidence": {}
          },
          {
            "id": "policy:memo",
            "ok": true,
            "detail": "policy requires a memo",
            "evidence": {}
          },
          {
            "id": "policy:nonce",
            "ok": true,
            "detail": "policy requires a replay nonce",
            "evidence": {}
          },
          {
            "id": "replay:nonce",
            "ok": true,
            "detail": "replay nonce is already used",
            "evidence": {}
          },
          {
            "id": "authority:requiredScopes",
            "ok": true,
            "detail": "agent lacks required scopes: none",
            "evidence": {
              "missingScopes": []
            }
          },
          {
            "id": "authority:overreach",
            "ok": true,
            "detail": "requested scopes outside agent authority: none",
            "evidence": {
              "overreach": []
            }
          },
          {
            "id": "time:bounds",
            "ok": true,
            "detail": "policy requires pinned timeBounds",
            "evidence": {}
          },
          {
            "id": "time:pinned",
            "ok": true,
            "detail": "pinned nowSeconds must fall inside timeBounds",
            "evidence": {}
          },
          {
            "id": "envelope:projection",
            "ok": true,
            "detail": "envelope projection drift: none",
            "evidence": {
              "drift": []
            }
          },
          {
            "id": "envelope:digest",
            "ok": true,
            "detail": "declared envelopeDigest does not match envelopeXdr bytes",
            "evidence": {}
          }
        ],
        "passed": 13,
        "failed": 0,
        "breaks": []
      },
      "pinnedNowSeconds": "1794657600",
      "boundary": "CG-SG/1 is deterministic and offline. It binds caller-supplied intent bytes to caller-supplied Stellar XDR envelope bytes and verifies caller-supplied submission evidence; it makes no Stellar RPC, Horizon, Friendbot, wallet, network or external call, never signs or submits, and proves no settlement finality, sanctions clearance, KYC/AML approval, balance, asset truth or safety. VERIFIED ≠ SAFE."
    },
    {
      "type": "stellar_binding",
      "spec": "CG-SG/1",
      "status": "OK",
      "statusValue": "BOUND",
      "boundDigest": "sha256:18739248a3a7d2141e7518f3a9c63fcffe42320d3cfc6a78713f08347487d5f1",
      "intentDigest": "sha256:ebcaf4ff9b0bdefc52fb51d8ab7321358986bb168751e24126a046c47c0e322f",
      "envelopeDigest": "sha256:bac07cd7e45eed718c83042ca75f5c523b7f2990dd558cb26ed08883fe973fe2",
      "observed": {
        "network": "testnet",
        "sourceAccount": "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "destination": "GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
        "asset": "native",
        "amount": "5",
        "memo": "cg-sg-reference",
        "sequence": "1"
      },
      "summary": {
        "checks": [
          {
            "id": "binding:bytes",
            "ok": true,
            "detail": "envelopeXdr bytes drifted from the authorization",
            "evidence": {}
          },
          {
            "id": "binding:projection",
            "ok": true,
            "detail": "observed projection drift: none",
            "evidence": {
              "drift": []
            }
          },
          {
            "id": "binding:digest",
            "ok": true,
            "detail": "authorization has no valid boundDigest",
            "evidence": {}
          }
        ],
        "passed": 3,
        "failed": 0,
        "breaks": []
      },
      "boundary": "CG-SG/1 is deterministic and offline. It binds caller-supplied intent bytes to caller-supplied Stellar XDR envelope bytes and verifies caller-supplied submission evidence; it makes no Stellar RPC, Horizon, Friendbot, wallet, network or external call, never signs or submits, and proves no settlement finality, sanctions clearance, KYC/AML approval, balance, asset truth or safety. VERIFIED ≠ SAFE."
    },
    {
      "type": "stellar_submission",
      "spec": "CG-SG/1",
      "status": "OK",
      "verdict": "VERIFIED",
      "evidenceDigest": "sha256:7a99b2f7f31dfce849d988c96c6d01eb7f717a232659a3d65abd0300b8af7b36",
      "boundDigest": "sha256:18739248a3a7d2141e7518f3a9c63fcffe42320d3cfc6a78713f08347487d5f1",
      "txHash": "abababababababababababababababababababababababababababababababab",
      "summary": {
        "checks": [
          {
            "id": "submission:bytes",
            "ok": true,
            "detail": "submitted envelope bytes drifted from the bound envelope",
            "evidence": {}
          },
          {
            "id": "submission:txHash",
            "ok": true,
            "detail": "txHash must be 64 lowercase hex characters",
            "evidence": {}
          },
          {
            "id": "submission:success",
            "ok": true,
            "detail": "submission evidence does not report success",
            "evidence": {}
          },
          {
            "id": "submission:ledger",
            "ok": true,
            "detail": "ledger must be a positive integer",
            "evidence": {}
          },
          {
            "id": "submission:network",
            "ok": true,
            "detail": "network is required",
            "evidence": {}
          },
          {
            "id": "submission:resultXdr",
            "ok": true,
            "detail": "resultXdr is required",
            "evidence": {}
          },
          {
            "id": "submission:operation",
            "ok": true,
            "detail": "submitted operation drift: none",
            "evidence": {
              "drift": []
            }
          }
        ],
        "passed": 7,
        "failed": 0,
        "breaks": []
      },
      "boundary": "CG-SG/1 is deterministic and offline. It binds caller-supplied intent bytes to caller-supplied Stellar XDR envelope bytes and verifies caller-supplied submission evidence; it makes no Stellar RPC, Horizon, Friendbot, wallet, network or external call, never signs or submits, and proves no settlement finality, sanctions clearance, KYC/AML approval, balance, asset truth or safety. VERIFIED ≠ SAFE."
    }
  ],
  "redactFields": [
    "callerContext"
  ]
}
```

**Result of that exact call:**

```json
{
  "type": "stellar_evidence_pack",
  "spec": "CG-SG/1",
  "status": "OK",
  "itemCount": 3,
  "root": "sha256:e9087e7c66b4387c8f295ca98131e1e7071c19d918ce030aa289fd9addbeca61",
  "packDigest": "sha256:62a6e1c2a6715cbe0cb930317cc31849558a3fcedf88e2e3b0ea29ff4af01a6d",
  "items": [
    {
      "type": "stellar_authorization",
      "spec": "CG-SG/1",
      "status": "OK",
      "verdict": "ALLOW",
      "intentDigest": "sha256:ebcaf4ff9b0bdefc52fb51d8ab7321358986bb168751e24126a046c47c0e322f",
      "envelopeDigest": "sha256:bac07cd7e45eed718c83042ca75f5c523b7f2990dd558cb26ed08883fe973fe2",
      "policyDigest": "sha256:7f3a5a5d09439b50c2a70d0622e1c3f3049f12f2378490954922ebe8abb46d7b",
      "boundDigest": "sha256:18739248a3a7d2141e7518f3a9c63fcffe42320d3cfc6a78713f08347487d5f1",
      "intent": {
        "network": "testnet",
        "sourceAccount": "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
        "destination": "GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
        "asset": "native",
        "amount": "5",
        "memo": "cg-sg-reference",
        "sequence": "1",
        "nonce": "nonce-reference",
        "agentId": "",
        "scopes": [
          "pay"
        ],
        "agentScopes": [
          "pay",
          "read"
        ],
        "timeBounds": {
          "minTime": "1794657600",
          "maxTime": "1794661200"
        },
        "purpose": ""
      },
      "summary": {
        "checks": [
          {
            "id": "policy:networks",
            "ok": true,
            "detail": "policy must name allowedNetworks including the proposal network",
            "evidence": {}
          },
          {
            "id": "policy:assets",
            "ok": true,
            "detail": "policy must name allowedAssets includi
… (abridged — full object is returned by the server)
```

### `coreguard_freeze_agent`

Kill switch over a CGCP/1 control plane: revoke the agent, reject every pending approval it holds in one audited operation, and report approved-but-unexecuted approvals as superseded by the revocation. Returns the chain head and every affected id.

**Required:** `storePath`, `agentId` · **Optional:** `reason`, `decidedBy`, `nowSeconds`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `storePath` | `string` | **required** | — |  |
| `agentId` | `string` | **required** | — |  |
| `reason` | `string` | optional | — |  |
| `decidedBy` | `string` | optional | — |  |
| `nowSeconds` | `string` | optional | — | optional pinned epoch seconds; omit to let the local ledger stamp call time |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Control-plane path and the agent to freeze.",
  "properties": {
    "storePath": {
      "type": "string"
    },
    "agentId": {
      "type": "string"
    },
    "reason": {
      "type": "string"
    },
    "decidedBy": {
      "type": "string"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$",
      "description": "optional pinned epoch seconds; omit to let the local ledger stamp call time"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "storePath",
    "agentId"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "storePath": "tmp/mcprush-reference/control-plane.json",
  "agentId": "agent-0002",
  "reason": "policy violation drill",
  "decidedBy": "owner@example",
  "nowSeconds": "1794657600"
}
```

**Stable fields of that exact call** (the tool was executed; executed against the seeded control plane; the agent's open approvals are rejected in the same audited operation):

```json
{
  "spec": "CG-FZ/1",
  "agentId": "agent-0002",
  "reason": "policy violation drill",
  "approvals": {
    "open": 1,
    "rejected": 1,
    "failures": 0,
    "approvedSuperseded": 0
  },
  "openApprovalIds": [
    "approval-0002"
  ],
  "boundary": "revocation and rejection are recorded in the local hash-chained ledger; they do not reach a chain, a merchant or a payment network. Wave 3 is deterministic, offline reasoning over caller-supplied JSON: it checks structure, policy arithmetic and byte-level provenance, never truth, safety, identity or settlement. A finding is evidence for a human decision, not a verdict on a third party. VERIFIED ≠ SAFE; no network calls, no keys, no wall clock in any commitment.",
  "chain": {
    "ok": true,
    "length": 11
  }
}
```

### `coreguard_generate_boundary_cases`

Generate the cases that break naive policy tests: at the limit, one unit below, one above, unlisted target/recipient, closed window, wrong currency — each with the verdict the real rule engine computes.

**Required:** `policy`, `baseIntent`, `nowSeconds` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `policy` | `object` | **required** | — |  |
| `baseIntent` | `object` | **required** | — |  |
| `nowSeconds` | `string` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Policy and a representative intent.",
  "properties": {
    "policy": {
      "type": "object"
    },
    "baseIntent": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "policy",
    "baseIntent",
    "nowSeconds"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "policy": {
    "version": "CGEP/1",
    "policyId": "policy-compiled",
    "name": "Compiled agent policy",
    "rules": [
      {
        "ruleId": "VALUE_001",
        "type": "VALUE_LIMIT",
        "params": {
          "max": "47000"
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "TARGET_001",
        "type": "TARGET_ALLOWLIST",
        "params": {
          "targets": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "RECIPIENT_001",
        "type": "RECIPIENT_ALLOWLIST",
        "params": {
          "addresses": [
            "0x0000000000000000000000000000000000000042"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "SELECTOR_001",
        "type": "SELECTOR_ALLOWLIST",
        "params": {
          "selectors": [
            "0xa9059cbb"
          ]
        },
        "severity": "CRITICAL"
      },
      {
        "ruleId": "CURRENCY_001",
        "type": "CURRENCY_ALLOWLIST",
        "params": {
          "currencies": [
            "USD"
          ]
        },
        "severity": "HIGH"
      }
    ]
  },
  "baseIntent": {
    "version": "CGEP/1",
    "amount": "47000",
    "target": "0x0000000000000000000000000000000000000042",
    "recipient": "0x0000000000000000000000000000000000000042",
    "selector": "0xa9059cbb",
    "currency": "USD",
    "validUntil": "9999999999",
    "merchantName": "synthetic-store.example"
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "policy_boundary_cases",
  "spec": "CG-BC/1",
  "count": 7,
  "cases": [
    {
      "label": "amount at the limit",
      "intent": {
        "version": "CGEP/1",
        "amount": "47000",
        "target": "0x0000000000000000000000000000000000000042",
        "recipient": "0x0000000000000000000000000000000000000042",
        "selector": "0xa9059cbb",
        "currency": "USD",
        "validUntil": "9999999999",
        "merchantName": "synthetic-store.example"
      },
      "expected": "ALLOW",
      "blocking": []
    },
    {
      "label": "amount one minor unit below the limit",
      "intent": {
        "version": "CGEP/1",
        "amount": "46999",
        "target": "0x0000000000000000000000000000000000000042",
        "recipient": "0x0000000000000000000000000000000000000042",
        "selector": "0xa9059cbb",
        "currency": "USD",
        "validUntil": "9999999999",
        "merchantName": "synthetic-store.example"
      },
      "expected": "ALLOW",
      "blocking": []
    },
    {
      "label": "amount one minor unit above the limit",
      "intent": {
        "version": "CGEP/1",
        "amount": "47001",
        "target": "0x0000000000000000000000000000000000000042",
        "recipient": "0x0000000000000000000000000000000000000042",
        "selector": "0xa9059cbb",
        "currency": "USD",
        "validUntil": "9999999999",
        "merchantName": "synthetic-store.example"
      },
      "expected": "DENY",
      "blocking": [
        "VALUE_001"
      ]
    },
    {
      "label": "unlisted target",
      "intent": {
        "version": "CGEP/1",
        "amount": "47000",
        "target": "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
        "recipient": "0x0000000000000000000000000000000000000042",
        "selector": "0xa9059
… (abridged — full object is returned by the server)
```

### `coreguard_generate_payment_compliance_packet`

Bundle payment evidence into a redacted, hashed compliance packet for review/export. Local only; no regulatory submission.

**Required:** `payment` · **Optional:** `evidence`, `checks`, `redactFields`, `nowSeconds`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `payment` | `object` | **required** | — |  |
| `evidence` | `object` | optional | — |  |
| `checks` | array of `object` | optional | — |  |
| `redactFields` | array of `string` | optional | — |  |
| `nowSeconds` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Payment and supporting evidence.",
  "additionalProperties": true,
  "properties": {
    "payment": {
      "type": "object"
    },
    "evidence": {
      "type": "object"
    },
    "checks": {
      "type": "array",
      "items": {
        "type": "object"
      }
    },
    "redactFields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "payment"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "payment": {
    "paymentId": "p-1",
    "amountMinor": "10000",
    "currency": "USD",
    "buyerEmail": "buyer@example.test"
  },
  "evidence": {
    "invoiceMatch": "PASS"
  },
  "redactFields": [
    "buyerEmail"
  ],
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "payment_compliance_packet",
  "spec": "CG-W4/1",
  "status": "OK",
  "packet": {
    "spec": "CG-W4/1",
    "packetType": "payment_compliance_packet",
    "createdAtSeconds": "1794657600",
    "paymentDigest": "sha256:a271e4b960ae7b561a87fe3ad2ee0ffe49601dfbc97a65390fecfe84d964092e",
    "evidenceDigest": "sha256:12c993bf695ebae3637b99cbe9e00ff27f794e21c751d42de3ed953204cf0054",
    "redactedPayment": {
      "paymentId": "p-1",
      "amountMinor": "10000",
      "currency": "USD",
      "buyerEmail": "[REDACTED]"
    },
    "evidence": {
      "invoiceMatch": "PASS"
    },
    "checks": []
  },
  "packetDigest": "sha256:1ff8e30ff29fda032fc022c40fa5832fbbce7a3603adebb5fa058f3d024550bb",
  "redactedFields": [
    "buyerEmail"
  ],
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed."
}
```

### `coreguard_incident_timeline`

Assemble an incident timeline from a control-plane ledger (storePath or an audit report): sequence-ordered events, detected sequence gaps and audit-chain status. Ordering comes from the ledger, never from arrival time.

**Required:** `report` · **Optional:** `storePath`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `report` | `object` | **required** | — |  |
| `storePath` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "An audit report, or a storePath when no report is supplied.",
  "properties": {
    "report": {
      "type": "object"
    },
    "storePath": {
      "type": "string"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "report"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "report": {
    "$ref": "CGCP/1 audit report returned by coreguard_audit_transaction"
  }
}
```

**Stable fields of that exact call** (the tool was executed; executed on the audit report from the step above; the ordered `events` array is what an incident review reads):

```json
{
  "spec": "CG-IT/1",
  "count": 4,
  "gaps": [
    {
      "afterSeq": 3,
      "beforeSeq": 7
    }
  ],
  "note": "built from the ledger you supplied; ordering is by the ledger's own sequence number, never by arrival time",
  "chain": {
    "ok": true,
    "length": 9
  }
}
```

### `coreguard_inspect_identity`

Inspect CG-ID/1 identity split: recordId (who) vs contentDigest (what), with optional anchor facts and optional comparison to another identity. Offline and deterministic.

**Required:** `issuer`, `scope`, `subject`, `contentDigest` · **Optional:** `anchor`, `other`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `issuer` | `string` | **required** | — | identity issuer |
| `scope` | `string` | **required** | — | identity scope |
| `subject` | `string` | **required** | — | identity subject |
| `contentDigest` | `string` | **required** | — | content digest as 64-char lowercase hex (no 0x prefix) |
| `anchor` | `object` | optional | — | optional anchor reference |
| `other` | `object` | optional | — | optional other identity for comparison |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "issuer": {
      "type": "string",
      "description": "identity issuer"
    },
    "scope": {
      "type": "string",
      "description": "identity scope"
    },
    "subject": {
      "type": "string",
      "description": "identity subject"
    },
    "contentDigest": {
      "type": "string",
      "description": "content digest as 64-char lowercase hex (no 0x prefix)"
    },
    "anchor": {
      "type": "object",
      "description": "optional anchor reference"
    },
    "other": {
      "type": "object",
      "description": "optional other identity for comparison"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "issuer",
    "scope",
    "subject",
    "contentDigest"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "issuer": "did:example:issuer",
  "scope": "agent-commerce",
  "subject": "did:example:agent-0001",
  "contentDigest": "abababababababababababababababababababababababababababababababab",
  "anchor": {
    "kind": "chain",
    "locator": "eip155:0:block:65337"
  }
}
```

**Result of that exact call:**

```json
{
  "identity": {
    "identityVersion": "CG-ID/1",
    "schema": "coreguard.identity/1",
    "recordId": "7ca1fc5b808f1becf3a332a20c1760efaa5c0b97c4fa5181d2b720faff3b3f42",
    "contentDigest": "abababababababababababababababababababababababababababababababab",
    "anchorRef": {
      "kind": "chain",
      "locator": "eip155:0:block:65337"
    }
  },
  "anchorFacts": {
    "present": true,
    "evaluated": false,
    "outcome": "not_checked"
  }
}
```

### `coreguard_issue_receipt`

CGCP/1 mapping: record an execution receipt in a self-hosted file-backed control plane. This is a local execution record, not an on-chain proof or external payment receipt.

**Required:** `storePath`, `agentId` · **Optional:** `receiptId`, `policyId`, `approvalId`, `merchant`, `address`, `amountMinor`, `currency`, `status`, `txRef`, `metadata`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `storePath` | `string` | **required** | — |  |
| `receiptId` | `string` | optional | — |  |
| `agentId` | `string` | **required** | — |  |
| `policyId` | `string` | optional | — |  |
| `approvalId` | `string` | optional | — |  |
| `merchant` | `string` | optional | — |  |
| `address` | `string` | optional | — |  |
| `amountMinor` | `string` | optional | — |  |
| `currency` | `string` | optional | — |  |
| `status` | `string` | optional | — |  |
| `txRef` | `string` | optional | — |  |
| `metadata` | `object` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "storePath": {
      "type": "string"
    },
    "receiptId": {
      "type": "string"
    },
    "agentId": {
      "type": "string"
    },
    "policyId": {
      "type": "string"
    },
    "approvalId": {
      "type": "string"
    },
    "merchant": {
      "type": "string"
    },
    "address": {
      "type": "string"
    },
    "amountMinor": {
      "type": "string"
    },
    "currency": {
      "type": "string"
    },
    "status": {
      "type": "string"
    },
    "txRef": {
      "type": "string"
    },
    "metadata": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "storePath",
    "agentId"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "storePath": "tmp/mcprush-reference/control-plane.json",
  "receiptId": "receipt-0001",
  "agentId": "agent-0001",
  "policyId": "policy-01",
  "approvalId": "intent-0001",
  "merchant": "synthetic-store.example",
  "amountMinor": "47000",
  "currency": "USD",
  "status": "executed",
  "txRef": "0xexample"
}
```

**Stable fields of that exact call** (the tool was executed; the raw result also carries `at` / `hash`, stamped and chained at call time):

```json
{
  "type": "cgcp_receipt",
  "spec": "CGCP/1",
  "receipt": {
    "id": "receipt-0001",
    "agentId": "agent-0001",
    "policyId": "policy-01",
    "approvalId": "intent-0001",
    "merchant": "synthetic-store.example",
    "amountMinor": "47000",
    "currency": "USD",
    "status": "executed",
    "txRef": "0xexample"
  },
  "mapping": "coreguard_issue_receipt -> CGCP recordExecution (execution receipt record)"
}
```

### `coreguard_meter_agent_usage`

Deterministically meter agent usage/cost events into an auditable total. No billing custody or external payment.

**Required:** `agentId`, `events` · **Optional:** `currency`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `agentId` | `string` | **required** | — |  |
| `events` | array of `object` | **required** | — |  |
| `currency` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "agentId": {
      "type": "string"
    },
    "events": {
      "type": "array",
      "items": {
        "type": "object"
      }
    },
    "currency": {
      "type": "string"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "agentId",
    "events"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "agentId": "agent-0001",
  "currency": "USD",
  "events": [
    {
      "amount": "10"
    },
    {
      "amount": "25",
      "resource": "tool"
    }
  ]
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "agent_usage_meter",
  "agentId": "agent-0001",
  "eventCount": 2,
  "totalAmount": "35",
  "currency": "USD",
  "eventsDigest": "7002ca18f1ae4fa75200df57590dc983b011f267f8c147e39468b9cb5b254f0f",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE."
}
```

### `coreguard_parse_x402_challenge`

Parse and normalize an x402 payment challenge (HTTP 402 accepts). Offline deterministic validation only; no network contact, no payment execution.

**Required:** `challenge` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `challenge` | `object` | **required** | — | x402 challenge/402 body with accepts[] |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "challenge": {
      "type": "object",
      "description": "x402 challenge/402 body with accepts[]"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "challenge"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "challenge": {
    "accepts": [
      {
        "scheme": "exact",
        "network": "base",
        "asset": "USDC",
        "amount": "100",
        "payTo": "0xabc"
      }
    ]
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "x402_challenge",
  "verdict": "PARSED",
  "issues": [],
  "accepts": [
    {
      "scheme": "exact",
      "network": "base",
      "asset": "USDC",
      "amount": "100",
      "payTo": "0xabc",
      "resource": null
    }
  ],
  "challengeDigest": "5938fa55c4987269e3f7419a54771785424cae5f897a0e4d7d5fec38d23df326",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE."
}
```

### `coreguard_profile_reference`

Create or parse a CG-OUT/1 profile reference. action='make' requires receiptId; action='parse' requires reference.

**Required:** `action` · **Optional:** `receiptId`, `reference`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `action` | `make` \| `parse` | **required** | — | make or parse |
| `receiptId` | `string` | optional | — | receipt id for action=make |
| `reference` | any | optional | — | profile reference object/string for action=parse |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "make",
        "parse"
      ],
      "description": "make or parse"
    },
    "receiptId": {
      "type": "string",
      "description": "receipt id for action=make"
    },
    "reference": {
      "description": "profile reference object/string for action=parse"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "action"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "action": "make",
  "receiptId": "0x052d018d623a04167614dd15f0b4e7102b9dac85d8da39c460ce73ca9081ac0e"
}
```

**Result of that exact call:**

```json
{
  "action": "make",
  "profileReference": {
    "receipt_id": "0x052d018d623a04167614dd15f0b4e7102b9dac85d8da39c460ce73ca9081ac0e",
    "profile": "CG-OUT/1",
    "profile_version": 1
  }
}
```

### `coreguard_reconcile_payment`

Reconcile authorization, settlement evidence, and receipt. Deterministic evidence check only; no external ledger/custody.

**Required:** `authorization` · **Optional:** `challenge`, `settlement`, `receipt`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `authorization` | `object` | **required** | — |  |
| `challenge` | `object` | optional | — |  |
| `settlement` | `object` | optional | — |  |
| `receipt` | `object` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "authorization": {
      "type": "object"
    },
    "challenge": {
      "type": "object"
    },
    "settlement": {
      "type": "object"
    },
    "receipt": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "authorization"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "authorization": {
    "$ref": "authorization decision returned by coreguard_authorize_x402_payment"
  },
  "challenge": {
    "accepts": [
      {
        "scheme": "exact",
        "network": "base",
        "asset": "USDC",
        "amount": "100",
        "payTo": "0xabc"
      }
    ]
  },
  "settlement": {
    "network": "base",
    "asset": "USDC",
    "amount": "100",
    "payTo": "0xabc",
    "txRef": "0xexample",
    "status": "confirmed"
  },
  "receipt": {
    "authorizationId": "021c9338da4c286f33a659c90bc8656b49b4470e260b1bf48ff0d852a89bcad8",
    "txRef": "0xexample"
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "payment_reconciliation",
  "verdict": "RECONCILED",
  "issues": [],
  "authorizationId": "021c9338da4c286f33a659c90bc8656b49b4470e260b1bf48ff0d852a89bcad8",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE."
}
```

### `coreguard_register_machine`

Create a local machine registration record from a manifest. No external device attestation/TPM trust root verification performed.

**Required:** `machineId`, `manifest` · **Optional:** `owner`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `machineId` | `string` | **required** | — |  |
| `manifest` | `object` | **required** | — |  |
| `owner` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "machineId": {
      "type": "string"
    },
    "manifest": {
      "type": "object"
    },
    "owner": {
      "type": "string"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "machineId",
    "manifest"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "machineId": "machine-0001",
  "owner": "org-example",
  "manifest": {
    "capabilities": [
      "deliver",
      "scan"
    ],
    "model": "R2"
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "machine_registration",
  "verdict": "REGISTERED_LOCAL",
  "machineId": "machine-0001",
  "owner": "org-example",
  "capabilities": [
    "deliver",
    "scan"
  ],
  "manifestDigest": "6a2c4d835c5445eb16b890f9d732b39e34b92b7cdaa0bc01362ecba151d98b1d",
  "registrationId": "01cca1ebf9aa1015a09bde8e8869d95a59161dc044ea4d7528ffcf5297d3b69d",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE. Local registration record only; no external identity attestation performed."
}
```

### `coreguard_revoke_consent`

CGCP/1 mapping: revoke an approval, agent, or policy in a file-backed control plane. Local single-host revocation; no distributed propagation, no external IdP lifecycle.

**Required:** `storePath`, `targetType`, `targetId` · **Optional:** `reason`, `decidedBy`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `storePath` | `string` | **required** | — |  |
| `targetType` | `approval` \| `agent` \| `policy` | **required** | — |  |
| `targetId` | `string` | **required** | — |  |
| `reason` | `string` | optional | — |  |
| `decidedBy` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "storePath": {
      "type": "string"
    },
    "targetType": {
      "type": "string",
      "enum": [
        "approval",
        "agent",
        "policy"
      ]
    },
    "targetId": {
      "type": "string"
    },
    "reason": {
      "type": "string"
    },
    "decidedBy": {
      "type": "string"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "storePath",
    "targetType",
    "targetId"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "storePath": "tmp/mcprush-reference/control-plane.json",
  "targetType": "approval",
  "targetId": "intent-0001",
  "reason": "owner revoked before execution",
  "decidedBy": "owner@example"
}
```

**Stable fields of that exact call** (the tool was executed; the raw result also carries `requestedAt` / `decidedAt` / `hash`, stamped and chained at call time):

```json
{
  "type": "cgcp_revocation",
  "spec": "CGCP/1",
  "targetType": "approval",
  "targetId": "intent-0001",
  "result": {
    "id": "intent-0001",
    "agentId": "agent-0001",
    "status": "rejected",
    "decidedBy": "owner@example",
    "reason": "owner revoked before execution"
  },
  "mapping": "coreguard_revoke_consent -> CGCP revoke/decision mapping"
}
```

### `coreguard_verify_attestation`

Verify a CGXA/1 attestation against its consent and executed trace. Offline, fail-closed; no chain/network contact.

**Required:** `attestation`, `attestationId`, `consent`, `executedTrace` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `attestation` | `object` | **required** | — | CGXA/1 attestation |
| `attestationId` | `string` | **required** | — | attestation identifier |
| `consent` | `object` | **required** | — | CGCR/1 consent record |
| `executedTrace` | `object` | **required** | — | executed trace |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "attestation": {
      "type": "object",
      "description": "CGXA/1 attestation"
    },
    "attestationId": {
      "type": "string",
      "description": "attestation identifier"
    },
    "consent": {
      "type": "object",
      "description": "CGCR/1 consent record"
    },
    "executedTrace": {
      "type": "object",
      "description": "executed trace"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "attestation",
    "attestationId",
    "consent",
    "executedTrace"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "attestation": {
    "$ref": "CGXA/1 attestation object returned by coreguard_build_attestation"
  },
  "attestationId": "0xbfae4088c95871d639566d8c2506aacd4eb9e13da5ac8f5e654c2eefdc9f9ab0",
  "consent": {
    "$ref": "CGCR/1 consent object returned by coreguard_authorize"
  },
  "executedTrace": {
    "txHash": "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "blockHash": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    "blockNumber": 65337,
    "blockTimestamp": "1794657600",
    "from": "0x000000000000000000000000000000000000000d",
    "to": "0x0000000000000000000000000000000000000042",
    "value": "47000",
    "calldata": "0xa9059cbb0000000000000000000000000000000000000000000000000000000000000042000000000000000000000000000000000000000000000000000000000000b798",
    "slippageBps": "0",
    "gasUsed": "21000",
    "items": [
      {
        "sku": "SKU-MCP-T",
        "name": "Synthetic item M",
        "qty": 1,
        "unitPriceMinor": "47000"
      }
    ],
    "paymentCredentialRef": "TOKENIZED-CREDENTIAL-REF-TEST (placeholder)"
  }
}
```

**Result of that exact call:**

```json
{
  "decision": "VERIFIED",
  "code": null,
  "reasons": [],
  "attested": {
    "adapterId": "stellar-anchor",
    "network": "stellar-mainnet",
    "verificationLevel": "COMMITTED_EVIDENCE",
    "source": "docs/EVIDENCE-MATRIX.md"
  },
  "boundary": "attests that this arc's committed chain binding is the record the adapter cites; never bridge trust, never a relay, never delivery conformity (DDE/1); VERIFIED ≠ SAFE"
}
```

### `coreguard_verify_bank_transfer_evidence`

Verify bank transfer evidence against expected instruction fields. Offline evidence check; no bank API call.

**Required:** `evidence`, `expected` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `evidence` | `object` | **required** | — |  |
| `expected` | `object` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Bank transfer evidence and expected values.",
  "additionalProperties": true,
  "properties": {
    "evidence": {
      "type": "object"
    },
    "expected": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "evidence",
    "expected"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "evidence": {
    "status": "SETTLED",
    "amountMinor": "10000",
    "currency": "USD",
    "beneficiaryId": "ben-1",
    "reference": "inv-1"
  },
  "expected": {
    "amountMinor": "10000",
    "currency": "USD",
    "beneficiaryId": "ben-1"
  }
}
```

**Result of that exact call:**

```json
{
  "type": "bank_transfer_evidence",
  "spec": "CG-W4/1",
  "status": "OK",
  "reference": "inv-1",
  "verdict": "PASS",
  "checks": [
    {
      "id": "STATUS",
      "ok": true,
      "severity": "HIGH",
      "detail": "status=SETTLED",
      "evidence": {}
    },
    {
      "id": "AMOUNT",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "amount matches",
      "evidence": {}
    },
    {
      "id": "CURRENCY",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "currency matches",
      "evidence": {}
    },
    {
      "id": "BENEFICIARY",
      "ok": true,
      "severity": "HIGH",
      "detail": "beneficiary matches",
      "evidence": {}
    },
    {
      "id": "REFERENCE",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "reference present",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed."
}
```

### `coreguard_verify_batch_proof`

Verify a Merkle inclusion proof offline: recompute the root from the leaf digest and the supplied left/right path, and report the exact root mismatch if any.

**Required:** `leafDigest`, `root`, `proof` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `leafDigest` | `string` | **required** | — |  |
| `root` | `string` | **required** | — |  |
| `proof` | array of `object` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Leaf, root and proof to verify.",
  "properties": {
    "leafDigest": {
      "type": "string"
    },
    "root": {
      "type": "string"
    },
    "proof": {
      "type": "array",
      "items": {
        "type": "object",
        "description": "{ side: left|right, hash }"
      }
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed back; never a cryptographic input."
    }
  },
  "required": [
    "leafDigest",
    "root",
    "proof"
  ],
  "additionalProperties": true
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "leafDigest": "sha256:3ef7262a5a12b1cd01d2152ad7824944038f95071932a53343ab51bf580c559b",
  "root": "sha256:4e4632fa0849d195bea40ea88f61957be788e96e188f3002b21407acbcb3620a",
  "proof": [
    {
      "side": "left",
      "hash": "sha256:39d130423ccd571ccca19542aa340e343dee0334cacf146d232f3bd069655c94"
    },
    {
      "side": "right",
      "hash": "sha256:a3ebc79bce611d3415dbd9b474b1507092ccfb5ec9858990dd96406c00ae101a"
    }
  ]
}
```

**Result of that exact call:**

```json
{
  "type": "merkle_proof_verification",
  "spec": "CG-MT/1",
  "ok": true,
  "verdict": "VERIFIED",
  "issue": null,
  "recomputedRoot": "sha256:4e4632fa0849d195bea40ea88f61957be788e96e188f3002b21407acbcb3620a",
  "root": "sha256:4e4632fa0849d195bea40ea88f61957be788e96e188f3002b21407acbcb3620a",
  "steps": [
    {
      "side": "left",
      "hash": "sha256:39d130423ccd571ccca19542aa340e343dee0334cacf146d232f3bd069655c94"
    },
    {
      "side": "right",
      "hash": "sha256:a3ebc79bce611d3415dbd9b474b1507092ccfb5ec9858990dd96406c00ae101a"
    }
  ],
  "boundary": "inclusion in the supplied root only; the root's own trustworthiness is a separate question. Wave 3 is deterministic, offline reasoning over caller-supplied JSON: it checks structure, policy arithmetic and byte-level provenance, never truth, safety, identity or settlement. A finding is evidence for a human decision, not a verdict on a third party. VERIFIED ≠ SAFE; no network calls, no keys, no wall clock in any commitment."
}
```

### `coreguard_verify_beneficiary_change`

Detect beneficiary, account or bank drift between an approved instruction and an executed packet, with an explicit re-approval gate. Offline.

**Required:** `approved`, `executed` · **Optional:** `policy`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `approved` | `object` | **required** | — |  |
| `executed` | `object` | **required** | — |  |
| `policy` | `object` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed back in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Approved and executed beneficiary packets.",
  "additionalProperties": true,
  "properties": {
    "approved": {
      "type": "object"
    },
    "executed": {
      "type": "object"
    },
    "policy": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed back in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "approved",
    "executed"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "approved": {
    "beneficiaryId": "ben-1",
    "account": "ACC-2",
    "bank": "bank-a"
  },
  "executed": {
    "beneficiaryId": "ben-1",
    "account": "ACC-2",
    "bank": "bank-a"
  }
}
```

**Result of that exact call:**

```json
{
  "type": "verify_beneficiary_change",
  "spec": "CG-W5/1",
  "status": "OK",
  "changedFields": [],
  "reapprovalRequired": false,
  "reapprovalGateRequested": true,
  "digest": "sha256:116b7d7b1f13a7b51c11f91801b9161f4d066862fd507d6485b7038fd27bcf47",
  "verdict": "PASS",
  "checks": [
    {
      "id": "BENEFICIARY_ID",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "approved=ben-1 executed=ben-1",
      "evidence": {}
    },
    {
      "id": "ACCOUNT",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "approved=ACC-2 executed=ACC-2",
      "evidence": {}
    },
    {
      "id": "BANK",
      "ok": true,
      "severity": "HIGH",
      "detail": "bank matches approved instruction",
      "evidence": {}
    },
    {
      "id": "REAPPROVAL",
      "ok": true,
      "severity": "HIGH",
      "detail": "re-approval gate active",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 5 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar Horizon, Ethereum RPC, Core DAO, DeFi protocols, credit bureaus, regulators, KYC providers or sanctions lists. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, model correctness or compliance certification is claimed."
}
```

### `coreguard_verify_camt054_notification`

Parse and validate a caller-supplied camt.054-like credit notification with entries and balance. No bank statement API is contacted.

**Required:** `notification` · **Optional:** `expected`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `notification` | `object` | **required** | — |  |
| `expected` | `object` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed back in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Camt.054-like notification and optional expectations.",
  "additionalProperties": true,
  "properties": {
    "notification": {
      "type": "object"
    },
    "expected": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed back in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "notification"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "notification": {
    "messageId": "camt-1",
    "accountId": "acc-1",
    "statementId": "st-1",
    "balanceMinor": "20000",
    "entries": [
      {
        "amountMinor": "10000",
        "currency": "USD",
        "reference": "r-1",
        "creditDebit": "CRDT",
        "bookingDate": "2026-11-25"
      }
    ]
  },
  "expected": {
    "amountMinor": "10000"
  }
}
```

**Result of that exact call:**

```json
{
  "type": "verify_camt054_notification",
  "spec": "CG-W5/1",
  "status": "OK",
  "messageId": "camt-1",
  "entryCount": 1,
  "digest": "sha256:97fd70be5dc33265af69bff0341c1a3af2131fa61d9de923be51f84b62d5f6d5",
  "verdict": "PASS",
  "checks": [
    {
      "id": "MESSAGE_ID",
      "ok": true,
      "severity": "HIGH",
      "detail": "messageId present",
      "evidence": {}
    },
    {
      "id": "ACCOUNT",
      "ok": true,
      "severity": "HIGH",
      "detail": "accountId present",
      "evidence": {}
    },
    {
      "id": "ENTRIES",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "at least one notification entry",
      "evidence": {}
    },
    {
      "id": "ENTRY_0_AMOUNT",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "entry 0 amount parseable",
      "evidence": {}
    },
    {
      "id": "ENTRY_0_CURRENCY",
      "ok": true,
      "severity": "HIGH",
      "detail": "entry 0 currency present",
      "evidence": {}
    },
    {
      "id": "ENTRY_0_REFERENCE",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "entry 0 reference present",
      "evidence": {}
    },
    {
      "id": "BALANCE",
      "ok": true,
      "severity": "HIGH",
      "detail": "balanceMinor parseable",
      "evidence": {}
    },
    {
      "id": "EXPECTED_AMOUNT",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "an entry matches the expected amount",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 5 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar Horizon, Ethereum RPC, Core DAO, DeFi protocols, credit bureaus, regulators, KYC providers or sanctions lists. Outputs are evidence/risk s
… (abridged — full object is returned by the server)
```

### `coreguard_verify_collateral_packet`

Verify collateral evidence packet for valuation, expiry, owner, and evidence digest presence. No registry/custody verification.

**Required:** `collateral`, `policy`, `nowSeconds` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `collateral` | `object` | **required** | — |  |
| `policy` | `object` | **required** | — |  |
| `nowSeconds` | `string` | **required** | — |  |
| `callerContext` | `object` | optional | — | Optional caller context echoed in response (never a cryptographic input). |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "description": "Collateral packet, policy, pinned time.",
  "additionalProperties": true,
  "properties": {
    "collateral": {
      "type": "object"
    },
    "policy": {
      "type": "object"
    },
    "nowSeconds": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller context echoed in response (never a cryptographic input).",
      "additionalProperties": true
    }
  },
  "required": [
    "collateral",
    "policy",
    "nowSeconds"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "collateral": {
    "collateralId": "c-1",
    "ownerId": "a-1",
    "valuationMinor": "500000",
    "expiresAtSeconds": "1794744000",
    "evidenceDigest": "sha256:5555555555555555555555555555555555555555555555555555555555555555"
  },
  "policy": {
    "minValuationMinor": "200000"
  },
  "nowSeconds": "1794657600"
}
```

**Result of that exact call:**

```json
{
  "type": "collateral_packet_verification",
  "spec": "CG-W4/1",
  "status": "OK",
  "collateralId": "c-1",
  "verdict": "PASS",
  "checks": [
    {
      "id": "COLLATERAL_ID",
      "ok": true,
      "severity": "HIGH",
      "detail": "collateralId present",
      "evidence": {}
    },
    {
      "id": "OWNER",
      "ok": true,
      "severity": "HIGH",
      "detail": "ownerId present",
      "evidence": {}
    },
    {
      "id": "VALUE",
      "ok": true,
      "severity": "CRITICAL",
      "detail": "valuation meets minimum",
      "evidence": {}
    },
    {
      "id": "NOT_EXPIRED",
      "ok": true,
      "severity": "HIGH",
      "detail": "collateral not expired",
      "evidence": {}
    },
    {
      "id": "DIGEST",
      "ok": true,
      "severity": "MEDIUM",
      "detail": "evidence digest/object present",
      "evidence": {}
    }
  ],
  "failed": [],
  "critical": [],
  "boundary": "Wave 4 is deterministic, offline verification over caller-supplied evidence. It does not contact SWIFT, banks, card networks, PI Network, Stellar, Ethereum, Core DAO, DeFi protocols, credit bureaus, or regulators. Outputs are evidence/risk signals only; VERIFIED ≠ SAFE; no settlement finality, sanctions clearance, KYC/AML approval, or compliance certification is claimed."
}
```

### `coreguard_verify_consent`

Verify a consent record's integrity and binding: recompute every commitment against the record's own approved bytes. Any tampered byte fails closed.

**Required:** `consent` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `consent` | `object` | **required** | — | CGCR/1 consent record as returned by coreguard_authorize |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "consent": {
      "type": "object",
      "description": "CGCR/1 consent record as returned by coreguard_authorize"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "consent"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "consent": {
    "$ref": "CGCR/1 consent object returned by coreguard_authorize"
  }
}
```

**Result of that exact call:**

```json
{
  "receiptId": "0x052d018d623a04167614dd15f0b4e7102b9dac85d8da39c460ce73ca9081ac0e",
  "result": "VERIFIED",
  "verdict": "VERIFIED",
  "verdictCode": "RECEIPT_INTEGRITY",
  "verificationLevel": "L2",
  "required": [
    "RECEIPT_COMMITMENT",
    "STATE_PINNING",
    "INTENT_HASH",
    "POLICY_HASH",
    "TRACE_HASH",
    "INTENT_EXECUTION_BINDING"
  ],
  "requiredMissing": [],
  "failing": [],
  "checks": [
    {
      "check": "RECEIPT_COMMITMENT",
      "result": "PASS",
      "detail": "Receipt commitment matches"
    },
    {
      "check": "INTENT_HASH",
      "result": "PASS",
      "detail": "Intent hash matches"
    },
    {
      "check": "POLICY_HASH",
      "result": "PASS",
      "detail": "Policy hash matches"
    },
    {
      "check": "TRACE_HASH",
      "result": "PASS",
      "detail": "Execution trace hash matches"
    },
    {
      "check": "POLICY_EVAL",
      "result": "PASS",
      "detail": "Policy re-evaluation satisfied against observed execution"
    },
    {
      "check": "REPLAY_CONSISTENCY",
      "result": "PASS",
      "detail": "Replay plan coherent (0 frame(s))"
    },
    {
      "check": "INTENT_EXECUTION_BINDING",
      "result": "PASS",
      "detail": "Execution matches committed intent"
    },
    {
      "check": "STATE_PINNING",
      "result": "PASS",
      "detail": "State pinning is consistent"
    }
  ],
  "replay": {
    "digest": "0x0cc8a68b9fb79fad5d6f3a1a8169fc6d5ddf86762587bd9e0a8dfdc11354d8c8",
    "frames": 0
  },
  "verifierVersion": "0.1.0",
  "timestamp": "<unix-seconds at call time>"
}
```

<sub>Call-time clock fields (1) are shown as placeholders; they are read by the tool, not committed by it.</sub>

### `coreguard_verify_delegation_chain`

Verify delegation chain structure/continuity and optionally verify Ed25519 signatures when trust roots/public keys are supplied. Verification proves signatures over supplied payloads, not delegator identity beyond supplied key material.

**Required:** `chain` · **Optional:** `trust`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `chain` | array of `object` | **required** | — |  |
| `trust` | `object` | optional | — | Optional trust roots: { publicKeyPem } or { publicKeys: [{keyId,publicKeyPem}]\|{keyId:pem} } or { keyring } |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "chain": {
      "type": "array",
      "items": {
        "type": "object"
      }
    },
    "trust": {
      "type": "object",
      "description": "Optional trust roots: { publicKeyPem } or { publicKeys: [{keyId,publicKeyPem}]|{keyId:pem} } or { keyring }"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "chain"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "chain": [
    {
      "delegator": "did:example:hq",
      "delegate": "did:example:agent-0001",
      "scope": [
        "pay"
      ],
      "signature": "sig"
    }
  ]
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "delegation_chain_verification",
  "verdict": "CHAIN_STRUCTURALLY_VALID_UNVERIFIED_SIGNATURES",
  "issues": [],
  "depth": 1,
  "signaturesVerified": false,
  "chainDigest": "349bb78084441d395a9b10749c9dca0b3d8ea68ba06f74fb3ed436cef782c46e",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE. Cryptographic signature verification is performed only when trust roots/public keys are supplied; verification proves signature over the supplied payload, not delegator identity beyond the supplied key material."
}
```

### `coreguard_verify_execution`

Verify an executed order against a consent record, fail-closed: exact execution -> VERIFIED; any drift -> INVALID with the drifted field named (AGR/1). Single-use consents are consumed by first verified execution (process-local by default; file-backed host store via AC-CS/1 when supplied by caller integration).

**Required:** `consent`, `trace` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `consent` | `object` | **required** | — | CGCR/1 consent record |
| `trace` | `object` | **required** | — | the executed order payload as observed |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "consent": {
      "type": "object",
      "description": "CGCR/1 consent record"
    },
    "trace": {
      "type": "object",
      "description": "the executed order payload as observed"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "consent",
    "trace"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "consent": {
    "$ref": "CGCR/1 consent object returned by coreguard_authorize"
  },
  "trace": {
    "txHash": "0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "blockHash": "0xcccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
    "blockNumber": 65337,
    "blockTimestamp": "1794657600",
    "from": "0x000000000000000000000000000000000000000d",
    "to": "0x0000000000000000000000000000000000000042",
    "value": "47000",
    "calldata": "0xa9059cbb0000000000000000000000000000000000000000000000000000000000000042000000000000000000000000000000000000000000000000000000000000b798",
    "slippageBps": "0",
    "gasUsed": "21000",
    "items": [
      {
        "sku": "SKU-MCP-T",
        "name": "Synthetic item M",
        "qty": 1,
        "unitPriceMinor": "47000"
      }
    ],
    "paymentCredentialRef": "TOKENIZED-CREDENTIAL-REF-TEST (placeholder)"
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "AC-SDK/1",
  "verdict": "VERIFIED",
  "engineVerdict": "VERIFIED",
  "checks": [
    {
      "check": "RECEIPT_COMMITMENT",
      "result": "PASS",
      "detail": "Receipt commitment matches"
    },
    {
      "check": "INTENT_HASH",
      "result": "PASS",
      "detail": "Intent hash matches"
    },
    {
      "check": "POLICY_HASH",
      "result": "PASS",
      "detail": "Policy hash matches"
    },
    {
      "check": "TRACE_HASH",
      "result": "PASS",
      "detail": "Execution trace hash matches"
    },
    {
      "check": "POLICY_EVAL",
      "result": "PASS",
      "detail": "Policy re-evaluation satisfied against observed execution"
    },
    {
      "check": "REPLAY_CONSISTENCY",
      "result": "PASS",
      "detail": "Replay plan coherent (0 frame(s))"
    },
    {
      "check": "INTENT_EXECUTION_BINDING",
      "result": "PASS",
      "detail": "Execution matches committed intent"
    },
    {
      "check": "STATE_PINNING",
      "result": "PASS",
      "detail": "State pinning is consistent"
    }
  ],
  "risk": {
    "spec": "AGR/1",
    "classification": "CLEAN",
    "violations": [],
    "boundary": "deterministic authorization-drift taxonomy (AGR/1) — never a probabilistic fraud score; VERIFIED ≠ SAFE"
  },
  "driftNamed": [],
  "consumed": true,
  "consumedLedger": "caller-supplied ledger — process-local Set, AC-CS/1 file store (cross-process on this host), or an asynchronous shared store; a global register and on-chain anchoring are NOT_BUILT",
  "boundary": "execution verification never decides delivery conformity (DDE/1); VERIFIED ≠ SAFE; the actor is declared, never detected"
}
```

**Drift variant** — same consent, executed total `57000` instead of `47000`: verdict `INVALID`, classification `VIOLATIONS`.

### `coreguard_verify_receipt`

CGCP/1 mapping: verify a receipt record and the audit chain in a file-backed control plane. No external anchor/witness/on-chain verification is performed.

**Required:** `storePath` · **Optional:** `receiptId`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `storePath` | `string` | **required** | — |  |
| `receiptId` | `string` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "storePath": {
      "type": "string"
    },
    "receiptId": {
      "type": "string"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "storePath"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "storePath": "tmp/mcprush-reference/control-plane.json",
  "receiptId": "receipt-0001"
}
```

**Stable fields of that exact call** (the tool was executed; the raw result also carries the full receipt record and the audit chain's `headHash`, both stamped at call time):

```json
{
  "type": "cgcp_receipt_verification",
  "spec": "CGCP/1",
  "verdict": "VERIFIED",
  "issues": [],
  "receiptId": "receipt-0001",
  "receiptFound": true,
  "auditChain": {
    "ok": true,
    "length": 5,
    "brokenAt": null
  },
  "mapping": "coreguard_verify_receipt -> CGCP audit chain verification + receipt lookup in audit report"
}
```

### `coreguard_verify_task_completion`

Verify task completion evidence against task record. Evidence acceptance is not physical-world proof; independent verification required for high-stakes actions.

**Required:** `task`, `completion` · **Optional:** `telemetryVerification`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `task` | `object` | **required** | — |  |
| `completion` | `object` | **required** | — |  |
| `telemetryVerification` | `object` | optional | — |  |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "task": {
      "type": "object"
    },
    "completion": {
      "type": "object"
    },
    "telemetryVerification": {
      "type": "object"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "task",
    "completion"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server; the `$ref` items are the exact objects returned by the earlier steps — paste those instead of the placeholder):

```json
{
  "task": {
    "$ref": "machine task record returned by coreguard_create_machine_task"
  },
  "completion": {
    "taskId": "task-0001",
    "machineId": "machine-0001",
    "status": "completed",
    "evidence": [
      {
        "type": "photo",
        "ref": "hash://1"
      }
    ]
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "task_completion_verification",
  "verdict": "EVIDENCE_ACCEPTED",
  "issues": [],
  "taskDigest": "7c8827e0e2086576d7d5d40eddca6203a090f29246c15836128159ba35eec2ea",
  "completionDigest": "291ded293a38c5dfe63fc80795a86aa3052b8b960dac988d48bd7cfdbf34a319",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE. Evidence acceptance is not physical-world proof. Independent verification/oracle required for high-stakes actions."
}
```

### `coreguard_verify_telemetry`

Verify caller-supplied telemetry evidence structure/digest and optionally verify Ed25519 signature when trust roots/public keys are supplied. Signature trust/physical-world truth not proven beyond supplied key material.

**Required:** `taskId`, `telemetry` · **Optional:** `trust`, `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `taskId` | `string` | **required** | — |  |
| `telemetry` | `object` | **required** | — |  |
| `trust` | `object` | optional | — | Optional trust roots: { publicKeyPem } or { publicKeys: [{keyId,publicKeyPem}]\|{keyId:pem} } or { keyring } |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "taskId": {
      "type": "string"
    },
    "telemetry": {
      "type": "object"
    },
    "trust": {
      "type": "object",
      "description": "Optional trust roots: { publicKeyPem } or { publicKeys: [{keyId,publicKeyPem}]|{keyId:pem} } or { keyring }"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "taskId",
    "telemetry"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "taskId": "task-0001",
  "telemetry": {
    "machineId": "machine-0001",
    "timestamp": 1,
    "readings": [
      {
        "k": "temp",
        "v": 1
      }
    ]
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "telemetry_verification",
  "verdict": "INVALID",
  "issues": [
    "MISSING_SIGNATURE_EVIDENCE"
  ],
  "taskId": "task-0001",
  "machineId": "machine-0001",
  "keyId": null,
  "signatureVerified": false,
  "trustStatus": "NO_TRUST_ROOT",
  "telemetryDigest": "57e5822638431fa59b45ec0c1e63701a450aeaa12a6c6a13991cdde5604f86dc",
  "computedDigest": "416d707ea412b599fdd665a7f1343a814ecbf7d4e669a18f8208e10811ee576f",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE. Cryptographic signature verification is performed only when a trust root/public key is supplied; supplied-key verification does NOT prove device identity, key custody, or physical-world truth."
}
```

### `coreguard_verify_x402_settlement`

Verify caller-supplied x402 settlement evidence against a challenge. No network confirmation performed; evidence-only, fail-closed.

**Required:** `challenge`, `settlement` · **Optional:** `callerContext`

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `challenge` | `object` | **required** | — |  |
| `settlement` | `object` | **required** | — | caller-supplied settlement evidence (network, asset, amount, payTo, txRef, status) |
| `callerContext` | `object` | optional | — | Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input. |

<details><summary>Input schema (from tools/list)</summary>

```json
{
  "type": "object",
  "properties": {
    "challenge": {
      "type": "object"
    },
    "settlement": {
      "type": "object",
      "description": "caller-supplied settlement evidence (network, asset, amount, payTo, txRef, status)"
    },
    "callerContext": {
      "type": "object",
      "description": "Optional caller-provided trace/context metadata. Echoed in structuredContent.callerContext; never used as a cryptographic input."
    }
  },
  "required": [
    "challenge",
    "settlement"
  ]
}
```

</details>

**Example arguments** (executed against the shipped server, paste as-is):

```json
{
  "challenge": {
    "accepts": [
      {
        "scheme": "exact",
        "network": "base",
        "asset": "USDC",
        "amount": "100",
        "payTo": "0xabc"
      }
    ]
  },
  "settlement": {
    "network": "base",
    "asset": "USDC",
    "amount": "100",
    "payTo": "0xabc",
    "txRef": "0xexample",
    "status": "confirmed"
  }
}
```

**Result of that exact call:**

```json
{
  "spec": "CG-ME/1",
  "type": "x402_settlement_verification",
  "verdict": "VERIFIED",
  "issues": [],
  "challengeDigest": "5938fa55c4987269e3f7419a54771785424cae5f897a0e4d7d5fec38d23df326",
  "settlementDigest": "5bcb69ba0a034e15c2271469392bacb71045fb36a5c90e2db1e992ef882b3a6f",
  "boundary": "deterministic offline verification/planning surface; no payment custody, no broadcast, no network calls; x402 settlement/telemetry/physical completion verified only from caller-supplied evidence; VERIFIED != SAFE. Settlement verified only from caller-supplied evidence; no network confirmation performed."
}
```

---

## Calling conventions

- One JSON-RPC 2.0 object per line over stdio; start with `initialize`, then `tools/list`, then `tools/call`.
- Every tool accepts an optional `callerContext` object echoed back in `structuredContent.callerContext`; it is never used as a cryptographic input.
- Time is never read from the wall clock inside a commitment: pass a pinned `nowSeconds` digit string.
- Errors use a stable contract (`code` + `detail`) and never crash the server; unknown tools, missing arguments and wrong types are rejected before execution.
