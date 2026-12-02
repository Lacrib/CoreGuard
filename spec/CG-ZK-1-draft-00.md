# CG-ZK/1 — draft-00

**Protocol:** CG-ZK/1 · **Revision:** draft-00 · **Status:** RESEARCH · **zkClaim:** NONE · **proofBackend:** NOT_BUILT

This page is the front matter of a numbered draft. It does not restate the protocol; it fixes what a citation means and what may change without one.

## What draft-00 is

Draft-00 is the first numbered revision of CG-ZK/1: the envelope, the binding rules, the three proof families, the privacy modes, the adapter contract and the refusal vocabulary — with **no circuit, no prover and no verifier**.

A citation of the form "CG-ZK/1 draft-00 §4.2" resolves to a normative section of the documents listed below, at this revision. A citation without a revision is a citation of a moving target, and a reader is entitled to reject it.

## Normative index

These documents define behaviour. An implementation that disagrees with them is non-conforming.

| § | Document | What it fixes |
|---|---|---|
| §1 | `spec/CG-ZK-1.md` | protocol identity, the two-axis verdict, the non-claims |
| §2 | `spec/zk-terminology.md` | the words: privacy, confidentiality, zero-knowledge, disclosure |
| §3 | `spec/zk-proof-envelope-v0.1.md` | canonical form, the three digests, the six domain fields, refusal semantics |
| §4 | `spec/zk-public-private-inputs-v0.1.md` | what may be public, what must stay witness, the hygiene rule |
| §5 | `spec/zk-privacy-modes.md` | the three modes and the disclosure resolution rule |
| §6 | `spec/zk-proof-system-adapters.md` | the adapter contract, setup models, the reserved system names |
| §7 | `spec/zk-http-api-v0.1.md` | the minimal wire surface and its status codes |

## Informative index

These describe intent, research or reasoning. They inform; they do not bind.

- `spec/zk-circuit-requirements-v0.1.md` — the constraints a future circuit must satisfy
- `spec/zk-threat-model-v0.1.md` — attack classes and residual risk
- `research/zk/` — prior art, proof-system comparison, leakage analysis, benchmark plan, decisions log
- `research/zk/measurement-preregistration-v0.1.md` — thresholds published before any number
- `docs/KNOWN-GAPS.md` — generated list of what does not exist
- `conformance/README.md` and `conformance/vectors.v0.1.json` — how a second implementation is graded
- `docs/zk-reviewer-kit.md`, `docs/zk-vendor-evaluation.md` — how to review, and what to ask anyone

## Change control

1. **A behaviour change needs a decision.** Any change to a normative document is recorded as a `DEC-ZK-*` entry in `research/zk/research-decisions.md` **before** the text changes, with the reason and what it costs an implementation that already shipped.
2. **A decision change needs a test.** If the decision can be tested, it does not land without one. A rule that cannot be tested is stated as a boundary, not as a rule.
3. **No silent upgradability.** Adding a field to the domain, changing a digest tag, or changing a refusal code is a protocol version change, not an edit. Envelopes are verified under the version they declare; there is no "latest" for an old envelope to drift into.
4. **Refusals only get stricter within a revision.** A patch-level change may add a refusal. It may not remove one, and it may not reclassify a refusal as a warning.
5. **Editorial changes do not bump a revision.** Typo, formatting and clarity edits are editorial. Any edit that changes what a conforming implementation does is not.

## Revision discipline

- `draft-00` is the current revision. There is no `-01` until a behaviour change lands with its decision and its test.
- A revision bump records what a previous implementer must change, not only what is new.
- The conformance corpus is regenerated on every behaviour change and checked for freshness on every run, so a revision cannot be published without a corpus that matches it.

## What this draft explicitly does not establish

- It does not establish that a proof was produced, verified or is possible on this implementation. No circuit, prover or verifier exists.
- It does not establish soundness, completeness, zero-knowledge, or a security level.
- It does not establish a deployment, an integration, a partnership or an audit.
- It does not make **L4** claimable. L4 remains RESEARCH.

A draft that says this out loud is more useful than one that leaves the reader to infer it — and it is the only kind of draft this protocol intends to publish.
