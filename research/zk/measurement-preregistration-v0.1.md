# Measurement pre-registration v0.1 — CG-ZK/1

**Status:** pre-registered · **Measurements taken:** none · **zkClaim:** NONE

A benchmark published after the design is chosen is a justification, not a measurement. This page exists so that our numbers, when they exist, cannot move the goalposts that judge them.

The thresholds below are decided **before** there is a circuit, a prover or a verifier. They are the acceptance criteria a future implementation is held to, and a result that fails one is reported as a failure — including in the specification, where the honest sentence would be "the design does not meet its own threshold".

## Thresholds

| Metric | Threshold | Why this number | What failing it means |
|---|---|---|---|
| Verifier instructions (Soroban) | ≤ 100,000,000 | A verification that costs more than the transaction it guards is a demo | On-chain verification is not viable for single operations; aggregation becomes a day-one requirement |
| Verifier gas (EVM) | ≤ 300,000 | A comparable order of magnitude to a complex transfer | Same, on EVM |
| Proof size | ≤ 4,096 bytes | Above this, calldata cost dominates the fee | A transparent-setup design must shrink or wrap |
| Prover time (p50) | ≤ 10,000 ms | A user waiting longer than ten seconds routes around the gate | Proving must move off the interactive path |
| Verifier time (client) | ≤ 100 ms | A verifier slower than a page load is not used inline | Verification moves to a service, which changes the trust model |
| Runs per row | ≥ 30, with p50 and p95 | A best-of run is not a measurement | Row is discarded, not annotated |

`scripts/zk-measure-harness.mjs` carries these numbers as constants, so the document and the instrument cannot drift apart without a test failing.

## What a row must carry

Every measured row carries its environment block — hardware, toolchain, circuit version, the exact command, and the number of runs. A row without one is `INCOMPLETE`; a row with numbers but no traceable command is `UNTRACEABLE`; a row with every field is judged `ACCEPT` or `REJECT` against the table above. Nothing is inferred, and nothing is filled in by a later edit.

## Rules fixed now, in advance

1. **The thresholds are the thresholds.** Changing one requires a decision entry in the decisions log, with the reason and the version it applies from — and the change is published after the fact, so a result produced under the old threshold keeps its verdict.
2. **No best-of reporting.** p50 and p95 over N ≥ 30, per row, per environment.
3. **No citation as evidence.** A number from a library README, a paper or a competitor's blog is not a row. Rows are produced by our harness, on our circuits.
4. **No aggregate before components.** A "total" number is never published before the per-family, per-chain rows it is derived from.
5. **Negative results are published with the same prominence as positive ones.** A threshold that is missed is stated in the specification, in the same table that would have carried the pass.
6. **Costs travel with the number.** A ledger fee or gas price is recorded as it was at measurement time. A number without its price is not interpretable six months later.

## What would make this pre-registration dishonest

- Publishing a threshold after seeing a result that would have failed it.
- Re-measuring on better hardware without re-stating the environment block.
- Reporting a p50 without a p95 because the tail is embarrassing.
- Reporting a proof size from a different circuit generation.
- Calling a `NOT_MEASURED` cell a pass because nothing contradicted it.

Each of these is a defect in this document, not merely in a report, and the corrections belong here.

## Why publish this before there is anything to measure

Because the value of a pre-registration is entirely in its timing. After the fact, it is a press release with a table in it. Today it is a promise about method — and a method is the only thing in this field that a reader can check before the results arrive.

None of this changes the scope: there is no circuit, no prover and no verifier, every measurement cell is `null`, and **L4 remains RESEARCH and not claimable**.
