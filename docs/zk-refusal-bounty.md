# The refusal bounty

A privacy gate is worth exactly what it refuses. This programme pays for one thing: **turning a refusal into a pass**.

There is no cryptography to break here — no circuit, no prover, no verifier. The attack surface is the binding layer: canonicalisation, digests, domain separation, identity pinning, public-input hygiene, the refusal vocabulary and the wire stub. That surface is small, real and fully readable, which is what makes a bounty on it meaningful today rather than theatre.

## What pays

Any input where a claim the gate should refuse is accepted, or where a refusal returns the wrong code.

| Class | Example | Why it matters |
|---|---|---|
| Refusal becomes a pass | An envelope whose `receiptCommitment` differs still reports `bindingVerdict: VERIFIED` | The whole point of binding |
| Wrong code | Cross-chain replay returns `ENVELOPE_INVALID` instead of `DOMAIN_MISMATCH` | A verifier that cannot name the failure cannot fail closed |
| Digest substitution | Two different domain tuples produce the same `domainDigest` | Replay across chains |
| Hygiene bypass | A witness value reaches public inputs through nesting, pluralisation or unicode look-alikes | The leak the gate exists to stop |
| Silent widening | The disclosure set can grow between seal and verify without breaking the envelope | Scope escalation |
| Version drift | An envelope sealed under one protocol/circuit version verifies under another | Old envelopes under new rules |
| Wire confusion | The stub returns 200 with a passing shape for something it refused | Integrators trust status codes |

## What does not pay

- "This design is weak" without an input that shows it. It is still worth posting; it just is not a claim on the programme.
- Attacks that require breaking a hash. Those are out of scope by assumption, and assuming them is how every design in this category is written.
- Anything that needs a prover, a verifier or a circuit to demonstrate — because none exists.
- Duplicates of an already-reported finding. First repro wins.

## How to submit

One report per finding, containing:

1. the smallest input that shows it — a JSON envelope or a request body;
2. what the gate returned (code and verdict fields, verbatim);
3. what it should have returned, and the specification sentence that says so;
4. a one-line description of the root cause if you have it.

Post it on the public binding-review thread. A private route exists for anything that would harm a live integration, and it is offered on request — but the default is public, because a fix nobody can see is not trust.

## How a report is handled

- Acknowledged with a triage class: **accept**, **duplicate**, **out of scope**, or **needs-repro**.
- An accepted finding gets a test that fails before the fix and passes after it, in the same commit as the fix.
- No fix weakens a refusal to make a demonstration pass. If the only fix is to relax a rule, the rule was wrong and that is a specification change, recorded as a decision.
- Publication: the finding, the fix and the test are public. An accepted finding is credited by name unless the reporter prefers otherwise.

## Amounts

The programme has **no committed amounts published here**, on purpose. A number that is advertised before it is funded is a marketing claim, and paying it in a token nobody can value is worse than paying nothing. Amount per class, and whether the programme is funded at all, is an owner decision recorded in the repository — an unfunded programme still triages and fixes, it just does not pay.

## Why this is published before there is a crowd

Because the value of a refusal is highest before the design is copied. A binding bug found now costs a test and a patch. The same bug found after three integrations have shipped costs a migration, an incident review and the trust of everyone who read the specification and believed it.
