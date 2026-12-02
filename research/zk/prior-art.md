# CG-ZK/1 — Prior Art (research notes)

**Status**: RESEARCH · **Parent**: [`spec/CG-ZK-1.md`](../../spec/CG-ZK-1.md)
**Rule for this file**: every entry states what the system actually does, what it does not do, and how it differs. No entry here is an endorsement, a partnership, or a claim that we integrated anything.

---

## 1. Why the survey exists

ZK is a crowded field and "we use ZK" is not a differentiator. The differentiator CG-ZK/1 targets is narrower and harder: **binding a privacy proof to a verified execution receipt, across chains, with an authorization layer underneath it.** This survey exists to check that nobody has already built exactly that — and to learn from the systems that got closest.

---

## 2. Authorization-at-request

| System | What it does | Where it stops relative to CG-ZK/1 |
|---|---|---|
| **x401 (Proof)** — recorded in this repository's own prior-art survey as the closest conceptual neighbour | a proof of *who authorized an action at what scope*, carried at HTTP request time | authorization of a *request*; no post-execution receipt, no replay-verified execution evidence, no L4 privacy layer |

The distinction that matters: x401 answers "was this caller allowed to ask?". CG-ZK/1 answers "did the execution that happened match the authorization that was granted, and can you prove it without seeing the details?".

## 3. Human ↔ agent binding

| System | What it does | Gap |
|---|---|---|
| **Self Protocol** (zk human↔agent binding on ERC-8004, as recorded in this repository's prior-art file) | binds a human identity to an agent with a zk proof, mostly for sybil resistance | identity binding, not execution verification; privacy of *identity*, not of *execution* |
| **World ID / AgentKit** (dated in this repository's competitive wave) | proof-of-human for agents | same gap, different issuer |

CG-ZK/1 deliberately does **not** build a personhood system. The PAA family proves *authority to act*, not *who the human is*.

## 4. Private execution / general-purpose proving

| System class | Examples | What it gives | What it does not give |
|---|---|---|---|
| General zkVM / proving marketplaces | RiscZero, SP1, Binius-class systems | a way to prove a computation ran | any notion of a receipt, a policy version, a chain domain or an authorization commitment. You must build the binding layer yourself — which is the layer CG-ZK/1 specifies |
| Shielded ledgers | Zcash-style shielded pools, Aztec-style private rollups | strong on-chain confidentiality | hide the whole ledger, not "prove compliance with an off-chain policy while settling publicly" |
| Identity/anonymity sets | Semaphore-style membership proofs | anonymous membership | policy compliance, spend limits, delegation chains |

The zkVM route is attractive and expensive: it proves "this program ran", and the program is then the entire trust surface. CG-ZK/1's approach is the opposite direction — small, explicit circuits per family, with the protocol layer doing the binding.

## 5. Intent-centric / execution-privacy protocols

| System | What it does | Gap |
|---|---|---|
| **Anoma** (per this repository's competitive matrix: ZK execution circuits in development) | intent-centric execution with shielded state | an execution *environment*; adopting it means adopting a chain, not adding a privacy layer to an existing evidence protocol |
| ZK-based limit/allowance research (academic) | proves `spend ≤ limit` with hidden values | the primitive, not the protocol: no receipt binding, no cross-chain domain, no disclosure policy |

## 6. Standards and reference material

| Source | Use in this project |
|---|---|
| **NIST, Zero-Knowledge Proofs project** | vocabulary, security-definition rigour, and the discipline of separating soundness from zero-knowledge |
| Proof-system literature (Groth16; PLONK/Halo2 lineage; STARK lineage) | choosing the adapter contract's shape, not choosing a winner in advance |
| This repository's own prior-art gates (`spec/agent-provenance-prior-art.md`, `docs/competitive-intelligence-overtake-2026-09-20.md`) | the dated, sourced boundary the project already maintains |

External claims in this file are **notes**, not verified facts about other vendors: they are dated, they may change, and no filing or sales document may cite them as established without re-checking the source.

---

## 7. The gap CG-ZK/1 is aiming at

| Capability | x401-class | zkVM-class | shielded-ledger-class | CG-ZK/1 target |
|---|---|---|---|---|
| proof of authorization at request time | yes | no | no | yes (authorization layer) |
| verified post-execution receipt (replay) | no | no | partial | yes (L2) |
| proof bound to receipt + policy + domain + circuit version | no | no | no | **yes (implemented envelope)** |
| three explicit proof families | no | no | no | yes (PEAF/PSL/PAA) |
| three explicit privacy modes with role matrix | no | no | no | yes (specified) |
| cross-chain domain separation | no | no | no | yes (specified + envelope implemented) |
| real ZK circuit / prover / verifier | varies | yes | yes | **no — research** |

The last row is the honest one and belongs in every comparison table we publish.

*End of prior art notes — RESEARCH.*
