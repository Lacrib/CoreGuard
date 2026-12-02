# #997 — three replies, one per answer

Not posted. Pick the one that matches the maintainer's reply and send only that
one. No PR is opened unless the reply explicitly invites one.

---

## If they say: a docs snippet is welcome

Thanks — a snippet is the right size, and I will keep it to the mapping rather
than a second description of the trait.

Proposed content, for `packages/accounts` README or wherever you prefer: read
the rule with `get_context_rule(id)` for signers, `valid_until` and policy
addresses; read the effective weight from the policy contract state keyed by
`(smart_account, context_rule_id)`, not from the rule; treat the two reads as
separate ledger reads and carry the ledger each one came from. The rule lists
policy addresses, not policy types, so nothing in the snippet should flatten
custom or multi-policy constraints into a single weight.

I can open one small PR against the file you name, with no new API and no
network call added. If you would rather keep it as an external note, say so and
I will leave your docs untouched.

## If they say: an example would be more useful

Understood — an example under `examples/multisig-smart-account` fits better than
prose, and it can stay read-only.

Shape I would send: call `kit.rules.get(ruleId)` and `kit.policyClients`, map
`Delegated(G…)` and `External(verifier, keyData)` into a plain snapshot, attach
the threshold and the ledger each read came from, then print the snapshot. No
signing, no deploy, no new package surface. The example would state in its
header that the two reads are separate `simulateTransaction` calls and are not
one atomic ledger view, so nobody reads the output as a stronger claim than it
is.

Tell me the directory and the command you want it runnable with, and I will
shape the PR to that. If you would rather I not add a file to the examples
tree, the same content can live in my repo and be linked from the issue.

## If they say: nowhere, the trait already documents it

Fair, and I will not open a PR. The trait is the authoritative description; a
second list in the README would only be another thing to keep in sync, and that
is a real maintenance cost for no new information.

I will record the outcome in our own integration note — that the on-chain trait
documents the fields, that policy weights are read separately and keyed by
account and rule, and that our adapter stays consumer-side. If a canonical
snapshot format lands later, I would rather consume it than keep a local shape;
point me at it and I will follow it.

Thanks for the direct answer. Closing from my side.
