# CG-ZK/1 — Public and Private Inputs v0.1

**Status**: SPECIFIED · **Parent**: [`spec/CG-ZK-1.md`](CG-ZK-1.md) · **Envelope**: [`spec/zk-proof-envelope-v0.1.md`](zk-proof-envelope-v0.1.md)

This document fixes, per proof family and privacy mode, **what the verifier may learn** and **what only the prover may know**. It is the specification the circuits must satisfy; no circuit exists yet.

---

## 1. Universal public inputs

Every family, every mode:

| Public input | Why public | Form |
|---|---|---|
| `protocol` / `protocolVersion` | which rules apply | literal |
| `proofFamily` | which claim is being made | enum |
| `privacyMode` | how much is being disclosed | enum |
| `proofSystem.id` / `adapterVersion` | which backend produced it | literal |
| `domainDigest` | the binding target | sha-256 |
| `custody` | `chainId`, `networkDomain`, `protocolVersion` | literal / hash |
| `authorizationCommitment` | what authorized the operation | sha-256 |
| `receiptCommitment` | which receipt the claim is about | sha-256 |
| `policyHash` | which policy version | sha-256 |
| `circuitVersion` | which circuit/key generation | literal |
| `claimPredicate` | the exact statement proven, in canonical form | enum + literals |

`claimPredicate` is load-bearing: "spend ≤ limit" and "spend < limit" are different claims and must never be the same string. A verifier that cannot read the predicate cannot know what it accepted.

---

## 2. Per-family witness and public inputs

### PEV — Private Execution Verification

| | Fields |
|---|---|
| **Public** | `executionCommitment`, `authorizationCommitment`, `policyHash`, `receiptCommitment`, `evidenceRoot` (when L3 evidence exists), `claimPredicate: "execution-matches-authorization"` |
| **Witness** | execution fields (amounts, counterparty, target, calldata digest, ordering), authorization material (scope, constraints), commitment openings |
| **Must not appear publicly** | any execution value, any counterparty, any wallet identity, the raw trace |
| **What it does not prove** | that the execution was *wise*, *profitable* or *legally compliant* — only that it conformed to the committed authorization |

### PSL — Private Spending Limits

| | Fields |
|---|---|
| **Public** | `limitCommitment`, `policyHash`, `periodId` (hashed or literal window), `receiptCommitment`, `claimPredicate: "spend-within-policy-limit"` |
| **Witness** | `spendAmount`, `limitValue`, policy parameters (currency, window, aggregation rule), openings |
| **Must not appear publicly** | the amount, the limit value, budget composition, the number of operations in the window |
| **What it does not prove** | that the limit itself is economically sane, or that the policy is the one a human intended — those are authorization-layer questions |

### PAA — Private Agent Authorization

| | Fields |
|---|---|
| **Public** | `mandateCommitment`, `agentCommitment` (hashed agent identity), `scopeCommitment`, `delegationDepth`, `claimPredicate: "agent-authority-chain-valid"` |
| **Witness** | the delegation chain, signer openings, principal identity, scope contents, revocation evidence |
| **Must not appear publicly** | principal identity, agent identity in the clear, delegation contents, revocation list membership |
| **What it does not prove** | that the human *intended* the mandate, or that the agent is trustworthy — CoreGuard proves authority, never intent or character |

---

## 3. Matrix: family × privacy mode

`RAW` = value disclosed · `PRED` = predicate only · `COMMIT` = commitment only · `HIDE` = absent entirely

| Field | Selective | Full Private | Adaptive |
|---|---|---|---|
| `claimPredicate` | RAW | RAW | RAW |
| `receiptCommitment` | COMMIT | COMMIT | COMMIT |
| `policyHash` | COMMIT | COMMIT | COMMIT |
| `authorizationCommitment` | COMMIT | COMMIT | COMMIT |
| `limitCommitment` | COMMIT | HIDE | per role |
| spend amount | PRED ("within limit") | HIDE | per role |
| counterparty | PRED ("in allow-list") | HIDE | per role |
| identity | HIDE | HIDE | PRED to a named auditor only |
| execution evidence root | COMMIT | HIDE | COMMIT |
| delegation depth | RAW | HIDE | per role |

Adaptive is not "everything to everyone": it resolves through the disclosure policy engine (`spec/zk-privacy-modes.md`) and the resolved set is digested into the envelope, so it cannot be widened after sealing.

---

## 4. Invariants the circuits must enforce

1. **No witness in public inputs.** Enforced today at the envelope layer (`PUBLIC_INPUTS_LEAK`); must also be enforced structurally by the circuit's input layout.
2. **Domain inside the statement.** `chainId`, `networkDomain`, `protocolVersion`, `policyHash`, `receiptCommitment`, `circuitVersion` are constrained by the circuit, not merely attached to the envelope. Otherwise a proof can be re-targeted.
3. **Predicate exactness.** The circuit constrains the exact predicate named in `claimPredicate`; a `≤` circuit must not be presented as `<`.
4. **Range soundness.** Every value compared must be range-constrained to the field size; an unconstrained "amount" is how overflow proofs are forged.
5. **No unconstrained public output.** Every public output is bound to a public input by a constraint; an unbound public output is a free variable an attacker fills.
6. **Freshness where required.** If a claim is time-bounded, the bound is a public input and is constrained; otherwise no freshness claim is made.
7. **Nullifier/replay marker** (optional, per deployment): if the integrator needs single-use proofs, the circuit exposes a nullifier derived from the receipt commitment. Not required by v0.1, and not claimed.

---

## 5. What a verifier must never be asked to accept

- a public-input set that contains a raw witness value "for debugging";
- a claim predicate it cannot parse;
- a proof whose domain was supplied out-of-band ("the chain is implied");
- a proof with no `circuitVersion` (`"latest"` is not a version);
- a proof whose verification key id is not pinned.

Each of these is an `INVALID`, not a warning.

---

## 6. Open questions (tracked as decisions, not silently assumed)

| ID | Question | Why it matters |
|---|---|---|
| `DEC-ZK-010` | Is `evidenceRoot` (L3) always required for PEV, or optional? | ties ZK to the existing Merkle layer; affects circuit size |
| `DEC-ZK-011` | Should `periodId` be raw or hashed in PSL? | raw leaks activity windows |
| `DEC-ZK-012` | How is revocation evidence represented in PAA without leaking membership? | classic set-membership problem |
| `DEC-ZK-013` | Nullifier: protocol-level or deployment-level? | replay policy differs per integrator |

*End of Public and Private Inputs v0.1 — SPECIFIED, no circuit implemented.*
