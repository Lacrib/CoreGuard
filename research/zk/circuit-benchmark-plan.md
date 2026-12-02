# CG-ZK/1 — Circuit Benchmark Plan

**Status**: RESEARCH (plan only, nothing measured) · **Parent**: [`spec/CG-ZK-1.md`](../../spec/CG-ZK-1.md)
**Comparison inputs**: [`proof-system-comparison.md`](proof-system-comparison.md)

A benchmark plan is a promise about evidence. This one is written so that a reviewer can tell, from the output alone, whether the numbers are real.

---

## 1. Principles

1. **Measured here or absent.** No number enters a document without hardware, toolchain version, circuit version and command.
2. **Median and tail.** p50 and p95, never a best-of run.
3. **Fixed input vectors.** Committed fixtures; the same bytes for every system compared.
4. **Cold and warm.** First run (compilation/setup) reported separately from steady-state.
5. **Negative control per benchmark.** A deliberately invalid witness must fail; a benchmark that cannot fail proves nothing.
6. **No cherry-picked circuit size.** Each family is benchmarked at three sizes (small / typical / large), with the sizes published.

---

## 2. Circuits to benchmark (one per family, fixed predicates)

| Family | Predicate | Witness shape (fixed) | Public inputs |
|---|---|---|---|
| PEV | `execution-matches-authorization` | execution fields + authorization scope + openings | commitments, policy hash, domain |
| PSL | `spend-within-policy-limit` | amount + limit + window rule + openings | limit commitment, policy hash, domain |
| PAA | `agent-authority-chain-valid` | delegation chain (depth 1/3/5) + scope + openings | mandate/agent/scope commitments, depth |

Sizes: PEV 3 field counts; PSL 3 amount magnitudes and 3 limits; PAA depth 1, 3, 5. Every combination published, not averaged away.

---

## 3. Metrics and units

| Metric | Unit | Reported as |
|---|---|---|
| proof size | bytes | per (family, size, system) |
| prover time | ms | p50 / p95 over N runs, N stated |
| verifier time (native) | ms | p50 / p95 |
| verifier cost (on-chain) | instructions (Soroban) / gas (EVM) | measured on a real testnet, or `NOT MEASURED` |
| peak prover memory | MiB | max resident |
| setup time / artifact size | s / MiB | one-shot, per system |
| constraint count | count | per circuit version |
| public-input count | count | per circuit version |

N must be at least 30 for p95 to mean anything; the plan fixes N in the harness, not in prose.

---

## 4. Environment capture (mandatory per row)

```text
host:            CPU model, cores, RAM, OS, kernel
runtime:         node version / rust toolchain / prover binary hash
system:          proof-system id + adapterVersion
circuit:         circuitVersion + constraint inventory hash
vectors:         fixture directory hash
command:         the exact command line
date:            ISO-8601
```

A row missing any of these fields is discarded, not annotated.

---

## 5. Harness shape

```text
bench/
  vectors/{pev,psl,paa}/…        committed fixtures (valid + invalid + unbound)
  run.mjs                        runs one (system, family, size) and emits one JSON row
  aggregate.mjs                  verifies every row's environment block and prints the table
  expected-schema.json           row schema; aggregate refuses a malformed row
```

Rules for the harness itself:

- a run that cannot produce an invalid-witness failure is marked `HARNESS_INVALID`;
- rows are append-only artifacts with a date; re-running appends, never rewrites history;
- the aggregate exits non-zero if any committed claim cites a row that does not exist.

---

## 6. On-chain cost measurement

| Chain | What to measure | Honest fallback |
|---|---|---|
| Stellar / Soroban | instructions consumed by the verifier contract for one proof | `NOT MEASURED` if no contract is deployed |
| EVM / Core DAO | gas for `verifyProof(...)` at the pinned key | `NOT MEASURED` if no contract is deployed |

Deploying a verifier contract is a separate, owner-gated decision. Until it happens, the on-chain column stays `NOT MEASURED` — a quote from a paper is not our measurement.

---

## 7. What the benchmark must NOT be used for

- choosing a proof system on a single metric (proof size alone has repeatedly picked the wrong system);
- marketing "fastest" without stating the circuit, the host and the N;
- proving privacy (benchmarks say nothing about leakage — see `privacy-leakage-analysis.md`);
- justifying a claim above RESEARCH (the circuit requirements gate comes first).

---

## 8. Exit criteria for Phase 2 (prototype)

The prototype is "measured" only when:

```text
[ ] three family circuits exist with committed constraint inventories
[ ] one system's adapter reports conforms: true
[ ] all metric cells filled or explicitly NOT MEASURED
[ ] invalid-witness negative control fails on every (system, family, size)
[ ] envelope binding verified against the real proof, not a placeholder
[ ] an independent verifier reproduces the verdict from public inputs alone
```

Until then, CG-ZK/1 remains a binding protocol with a research programme attached to it — which is exactly what the status table says.

*End of benchmark plan — plan only, no measurements.*
