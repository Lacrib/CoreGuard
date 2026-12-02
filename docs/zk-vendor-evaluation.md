# Ten questions for any zero-knowledge vendor

This page is not about us. It is the list we would use against ourselves, and the list we would hand to a counterparty evaluating anyone in this category — including a competitor. If a vendor cannot answer these in ten minutes, the honest conclusion is not "they are hiding something", it is "there is nothing to evaluate yet".

Answer each one with a **file, a command or a number**, not a sentence.

## 1. Where is the circuit?

Ask for the constraint system: the file, the framework, the version, the constraint count. A circuit that cannot be pointed at is a slide.

## 2. Where is the prover?

Ask what runs to produce proof bytes, on what inputs, and what it writes. "Our backend" is not an answer; the binary or the package is.

## 3. Where is the verifier?

Ask for the verification function and its inputs — and whether it returns a boolean or a named failure. A verifier that can only say `false` cannot distinguish "invalid proof" from "wrong key" from "encoding bug".

## 4. What does the proof bind to?

Ask which fields are inside the proof's public inputs, and what happens when one of them changes. A valid proof attached to the wrong receipt, policy version or chain proves something true about nothing. This is the most common real-world failure and the cheapest to test.

## 5. What is the setup, and who could have subverted it?

Per-circuit trusted setup, universal/updatable, or transparent. Ask for the ceremony artifacts and the transcript. A trusted setup whose participants are unnamed is an assumption, not a feature.

## 6. What is measured, by whom, on what?

Ask for proof size, prover time, verifier time and memory — with hardware, toolchain, circuit version and the command that produced each row. A number quoted from a library README is not evidence for their circuit.

## 7. What happens when the proof is missing?

Ask what the system does when there is no proof: refuse, degrade, or pass with a warning. The answer tells you whether the cryptography is load-bearing or decorative.

## 8. What leaks besides the witness?

Ask about logs, error payloads, metric labels, timing and the disclosure set. Ask whether those surfaces are tested, and where the tests are. A privacy system that logs the amount is not private, it is private-looking.

## 9. What is NOT claimed?

Ask for the sentence they refuse to say. A vendor with a boundary document has thought about it; a vendor without one will overclaim the moment a deal depends on it.

## 10. Who else can reproduce the verdict?

Ask for a second implementation, a conformance corpus, or a stranger who has run their own. A protocol fact is only as strong as the weakest independent verifier that confirms it.

---

## How we answer these ourselves

Short version, with the file that carries the detail:

1. **Circuit** — none. `spec/zk-circuit-requirements-v0.1.md` states the constraints that would be needed; nothing implements them.
2. **Prover** — none. `packages/zk-privacy/proof-systems.mjs` registers three systems, all `NOT_BUILT`.
3. **Verifier** — none for proof bytes. The binding gate returns named codes and refuses to say `VERIFIED` about a proof.
4. **Binding** — six fields, digested and pinned: chain, network domain, protocol version, policy hash, receipt commitment, circuit version. See `spec/zk-proof-envelope-v0.1.md`.
5. **Setup** — described per system, no artifacts exist. `spec/zk-proof-system-adapters.md`.
6. **Measurements** — none, and the thresholds are pre-registered before any number: `research/zk/measurement-preregistration-v0.1.md`.
7. **Missing proof** — `PROOF_BACKEND_ABSENT`, and the aggregate verdict stays `NOT_PROVEN`. There is no path to a pass.
8. **Leaks** — tested at the envelope level, timing declared `NOT_MEASURED` because there is no prover. `research/zk/privacy-leakage-analysis.md`.
9. **Not claimed** — no circuit, prover, verifier, benchmark, on-chain verification, partnership, pilot or audit. L4 is RESEARCH and not claimable.
10. **Reproduction** — a 12-vector corpus for a second implementation: `conformance/vectors.v0.1.json`.

If a vendor's answers are weaker than this list, that is information. If they are stronger, ask for the files.
