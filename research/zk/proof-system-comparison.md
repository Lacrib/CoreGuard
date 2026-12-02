# CG-ZK/1 — Proof-System Comparison (decision input, not a decision)

**Status**: RESEARCH · **Parent**: [`spec/CG-ZK-1.md`](../../spec/CG-ZK-1.md)
**Registry**: [`packages/zk-privacy/proof-systems.mjs`](../../packages/zk-privacy/proof-systems.mjs)

**Reading rule**: this file contains **no measured number of ours**. Where a number is missing it says `NOT MEASURED`. Quoting a library's README into a customer deck is how a benchmark becomes a lie; the benchmark plan (`circuit-benchmark-plan.md`) exists to replace every blank cell with our own measurement.

---

## 1. The three candidates

| Dimension | Groth16-class | PLONK / Halo2-class | STARK-class |
|---|---|---|---|
| Setup model | per-circuit trusted setup | universal or updatable setup | transparent setup |
| Proof size | typically smallest | larger than Groth16 | largest of the three |
| Verification cost | typically lowest | moderate | highest |
| Prover cost | high | high | highest (hash-heavy) |
| Circuit flexibility | low; new circuit → new ceremony | high; reusable setup | high |
| Recursion / aggregation | possible, needs care | mature tooling story | natural fit |
| Post-quantum posture | depends on curve (not PQ by default) | depends on curve (not PQ by default) | plausible with a PQ-safe hash/field choice — a property of the instantiation, never of the acronym |
| Tooling maturity (our assessment) | mature, narrow | mature, more flexible | maturing quickly |
| Ceremony risk | highest (per circuit) | lower (one setup, many circuits) | lowest (none) |
| Our measurement | `NOT MEASURED` | `NOT MEASURED` | `NOT MEASURED` |

None of the qualitative cells above is a benchmark. They are selection criteria, and every one of them must be re-checked against our own circuit.

---

## 2. What actually decides it for CG-ZK/1

The decision is not "which is fastest". It is ordered by what the protocol needs:

1. **Binding inside the circuit.** Whichever system lets us constrain the six domain fields cleanly and cheaply wins points, because envelope-only binding is bypassable (threat TM-01).
2. **Three small circuits, not one giant one.** We need PEV, PSL and PAA. A system that makes three focused circuits cheap to maintain beats one that makes a universal circuit easy.
3. **Ceremony honesty.** If we choose a trusted setup, our published artifacts must survive a reviewer. If we cannot commit to that, choose transparency even at a size cost.
4. **Verifier cost on the target chains.** An on-chain verifier that costs more than the transaction it guards is a non-starter on Stellar/Soroban and on EVM.
5. **Aggregation path.** Recursive aggregation is the only way verification cost stops scaling with operation count for an agent that acts thousands of times. It is a Phase-later requirement, but the choice must not foreclose it.
6. **Post-quantum trajectory.** Not a purchase criterion today; a reason to prefer a design whose hash/field choice can migrate.

---

## 3. Cost model (what we will measure, in what units)

| Metric | Unit | Why it decides something |
|---|---|---|
| Proof size | bytes | on-chain storage and calldata cost |
| Prover time | ms, p50/p95 | agent latency budget |
| Verifier time (native) | ms | server-side verification throughput |
| Verifier cost (on-chain) | instructions / gas | whether on-chain verification is viable at all |
| Peak prover memory | MiB | whether an agent host can run it |
| Setup time / artifact size | minutes / MiB | ceremony practicality |
| Constraint count per family | count | reviewability and future flexibility |

Every number is published with: hardware, node/toolchain version, circuit version, and the exact command. A number without those four is not evidence.

---

## 4. Provisional posture (revisable, recorded as `DEC-ZK-001..003`)

- **Do not choose now.** Build the envelope and the adapter contract first (done), then benchmark on real circuits.
- **Default candidate for the first prototype**: a transparent-setup or universal-setup system, because ceremony risk is the one risk we cannot test our way out of.
- **Keep Groth16 in the registry** for deployments where proof size dominates and the ceremony can be published properly.
- **Never present the choice as "supporting" a system.** Registration is a reserved name; support means `conforms: true`, which no entry has.

---

## 5. What would change this posture

| Signal | Effect |
|---|---|
| our own benchmark shows a transparent system is affordable on Soroban and EVM | transparent becomes the default |
| ceremony artifacts cannot be published credibly | trusted-setup systems barred from claims above RESEARCH |
| recursion becomes a hard requirement from a real integrator | systems with weak aggregation lose |
| a PQ requirement appears in a regulated deployment | hash/field choice becomes the deciding axis |

*End of proof-system comparison — RESEARCH, nothing measured.*
