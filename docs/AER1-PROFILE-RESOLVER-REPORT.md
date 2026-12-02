# `aer1` resolver profile — local results

**Status:** local run, offered for recomputation. Not a conformance claim, not a kit result, not a submission.

This is the profile promised in ACP SEP #329: an AER-1 resolver that reports in `draft-zambo-aer1-26` §6's five outcomes rather than in CoreGuard's vocabulary, and that states exactly what it recomputed.

## The fact that shapes the profile

The receipt id is a label **outside** the committed payload. It cannot be recomputed from a record's bytes, because the commitment does not cover it. What is derivable is the committed digest: SHA-256 over the decoded `canonical_bytes`, compared with the record's `output_hash`.

The id is bound only against an external expectation — an expected id, or a resolved record whose committed digest agrees. With neither, the id is reported `unverified`, and a `verified` outcome explicitly does not cover it.

So "recompute the receipt id from the record" is not a thing this format allows. Recomputing the id and comparing it to itself is the failure this report exists to avoid.

## What was run

Pinned inputs: `test/fixtures/aer1-corpus-v1.5.7/id-binding-vectors.json` — six vectors from the published v1.5.7 corpus, schema 0.3, with their real published `canonical_bytes`.

The profile's own tests: `node --test test/integrations/aer1-profile.test.mjs` → `ℹ tests 8 / ℹ pass 8 / ℹ fail 0`.

The resolver entry point: `node scripts/aer1-profile.mjs <record.json> [--expected-id <uuid>] [--resolved <record.json>] [--anchor <fact.json>]`. Exit 0 only for `verified`; every other §6 outcome exits 2, because `not_checked` and `absent` are not partial passes.

Measured over the six pinned vectors, with the profile's CLI/library entry point unmodified:

| Vector | §6 outcome | id state / verdict | digest recomputed |
| --- | --- | --- | --- |
| `id-alone-unverified` | `verified` | unverified / unverified | `sha256:0492c18e090…b9f1`, 520 bytes |
| `id-expected-match` | `verified` | verified-expected / matched | same digest |
| `id-expected-mismatch` | `verification_failed` | mismatch / mismatched | same digest |
| `id-resolution-agreement` | `verified` | verified-resolved / resolved | same digest |
| `id-resolution-disagreement` | `verification_failed` | mismatch / mismatched | same digest |
| `id-absent` | `verification_failed` | unverified / absent | same digest |

Six of six land on the outcome their corpus row expects, and six of six report the pinned `expected_id_verdict`. The first row is the one worth reading twice: the record verifies, the id was checked against nothing, and the profile says so instead of presenting verification as covering the id.

Outcome mapping used, and nothing outside it:

- `verified` — the commitment recomputes and every check this profile ran held.
- `verification_failed` — the record is present and a check failed (structure, digest, or the id's binding to an expectation).
- `rejected: unresolvable record` — the record verifies, and the anchor fact set the caller supplied says `evaluated: true, outcome: "unresolvable"`.
- `not_checked` — this build does not implement the declared schema (`schema_not_implemented`); an anchor nobody evaluated does not move the record outcome.
- `absent` — no record was presented (`presented: false` is explicit and is never filled in from a neighbouring record).

## What this is not

- **Not the 143-vector corpus, and not the 146 kit checks.** Only the six pinned id-binding vectors were read here.
- **Not an anchor run.** No DOI, log or proof was fetched or resolved. The anchor is a caller-supplied fact set, and the profile only composes it.
- **Not a conformance or certification result**, and not a claim that any described work happened. `verified` covers the checks this profile ran, nothing else.
- **Not a second implementation of the gate.** The policy decision is out of scope, as it is in the AER-1 draft's own division.

## Recompute it

`git clone https://github.com/coreguard-global/CoreGuard && cd CoreGuard`, then `node --test test/integrations/aer1-profile.test.mjs`.

The module is `packages/agent-commerce/aer1-profile.mjs`; the CLI is `scripts/aer1-profile.mjs`; the tests name every outcome above, including the negative controls (tampered payload, unevaluated anchor, unsupported schema).

Verified ≠ safe. A verified record is a record whose commitment recomputes; it is not a statement that the work it describes occurred.
