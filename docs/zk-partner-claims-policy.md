# Claims policy for partners and integrations

A partner's biggest risk in working with a protocol team is not that the code fails. It is that the team's announcement is stronger than the code, and the partner inherits the sentence.

This page is the rule we hold ourselves to, in writing, before there is anything to announce. It is also the rule a partner can hold us to — with a specific remedy, below.

## What we will say about you

With your written approval, and only after the work exists:

- that an integration exists, in the terms you approve;
- what the integration does, in the language of the specification — which fields, which mode, which direction;
- that you reviewed the specification, if you did;
- a link to your own description, if you want one.

Nothing else. Not "valued partner", not "strategic alliance", not "production scale" unless you have told us, in writing, that we may use those words about you.

## What we will never say

| Never | Why |
|---|---|
| "Partner" when the relationship is a conversation | The most common inflation in this industry, and the one that costs the most trust |
| "Pilot" when nothing is running | A pilot has users, dates and an outcome |
| "In production" when it is a testnet, a demo or a branch | Deployment is not adoption |
| "Audited" without the auditor's name and the report | An audit is a document, not a feeling |
| "Zero-knowledge" about this build | There is no circuit, prover or verifier. `zkClaim` is `NONE` |
| "Compliant with" any regulation | Compliance is a deployment and a jurisdiction, not a protocol |
| "Bank-grade", "military-grade", "unbreakable" | Meaningless adjectives that imply a threat model nobody wrote |
| A customer logo, ever, without a signed permission that names the logo | Permission to integrate is not permission to advertise |
| A number we did not measure | See the pre-registration; a quote from a library is not our measurement |
| A security guarantee derived from someone else's review | Their review is theirs; cite it, don't absorb it |

## How a claim gets approved

1. **It has a file.** A claim about behaviour points at the document or the test that carries it. A claim without a file is an opinion.
2. **It passes the boundary test.** If the claim would be false in a world where the backend is missing, it must say so — which today means every cryptographic claim must say "not built".
3. **The partner reads it.** The exact sentence goes to the partner before publication, with the context it will appear in.
4. **Change control.** If the code changes, the claim changes in the same commit. A stale claim is treated as a defect, not as marketing debt.

## If we get it wrong

- We correct the sentence in the same place it was published, with a visible note saying what it said before.
- We tell the partner before we publish the correction, not after.
- We do not quietly delete a post and pretend it never existed. A protocol that asks to be trusted with evidence should keep its own record.
- If a correction affects something a partner repeated, we give them the replacement sentence in the same message.

## What a partner should ask us for

- the specification revision a claim refers to (`CG-ZK/1 draft-00`);
- the file that supports it;
- the scope line: what the system does not do;
- a written statement of what we will and will not say about them.

If any of those four is missing, the claim is not ready and the honest answer is "not yet".

## The asymmetry we accept

A partner can describe their own use of this protocol however they like, including more ambitiously than we would. We will not correct them publicly unless their statement attributes a capability to *this protocol* that it does not have — and in that case we will say so plainly, because a false attribution is the one failure that damages everyone who reads the specification and believes it.

## Status

There is no partnership, pilot, customer, audit or funding to announce. This policy exists before any of them so that when one exists, the sentence describing it has already been limited by rules written when nobody was excited.
