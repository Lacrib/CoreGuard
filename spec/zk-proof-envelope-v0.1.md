# CG-ZK/1 — Proof Envelope v0.1

**Status**: IMPLEMENTED (envelope + binding) / RESEARCH (proof bytes) · **Parent**: [`spec/CG-ZK-1.md`](CG-ZK-1.md)
**Implementation**: [`packages/zk-privacy/index.mjs`](../packages/zk-privacy/index.mjs) · **Tests**: `test/zk/zk-privacy.test.mjs`

The envelope is the only CG-ZK/1 object that exists in code today. It is deliberately boring: a canonical, digested container that makes an unbound proof impossible to accept.

---

## 1. Shape

```json
{
  "protocol": "CG-ZK/1",
  "protocolVersion": "0.1",
  "proofFamily": "PRIVATE_SPENDING_LIMITS",
  "privacyMode": "SELECTIVE_PRIVACY",
  "proofSystem": { "id": "GROTH16", "adapterVersion": null },
  "domain": {
    "chainId": 1116,
    "networkDomain": "core-dao:mainnet",
    "protocolVersion": "CGEP/1",
    "policyHash": "sha256:…",
    "receiptCommitment": "sha256:…",
    "circuitVersion": "cgzk1/spending/0.0.0-unimplemented"
  },
  "domainDigest": "sha256:…",
  "publicInputs": { "claim": "spend-within-policy-limit", "limitCommitment": "sha256:…" },
  "publicInputsDigest": "sha256:…",
  "disclosures": [],
  "proof": null,
  "envelopeDigest": "sha256:…"
}
```

Rules that are enforced, not suggested:

- `proofFamily` ∈ {`PRIVATE_EXECUTION_VERIFICATION`, `PRIVATE_SPENDING_LIMITS`, `PRIVATE_AGENT_AUTHORIZATION`}. No default.
- `privacyMode` ∈ {`SELECTIVE_PRIVACY`, `FULL_PRIVATE_EXECUTION`, `ADAPTIVE_PRIVACY`}. No default.
- `proofSystem.id` must be a **registered** system. Registration means a name is reserved; it does **not** mean a backend exists.
- All six domain fields are mandatory. An under-specified domain is refused at seal time.
- `proof` is `null` until a conforming adapter exists. It is deliberately excluded from the envelope digest so that proof bytes can be added later without re-binding the claim.

---

## 2. Digests

Three tagged digests, each with the tag inside the preimage:

| Digest | Tag | Over |
|---|---|---|
| `domainDigest` | `CG-ZK/1/domain` | the six canonicalized domain fields |
| `publicInputsDigest` | `CG-ZK/1/public-inputs` | the canonicalized public-input object |
| `envelopeDigest` | `CG-ZK/1/envelope` | every top-level field **except** `proof` and `envelopeDigest` |

Canonicalization: sorted keys, no whitespace, no floating-point values, no undefined. Same bytes in, same digest out, on every machine and every Node version. Tag separation is the same discipline used by `packages/selective-disclosure` (leaf/node domain separation) and prevents an envelope digest from ever colliding with a domain or public-input digest.

---

## 3. Binding rules (the real product)

| Binding | Field | Failure code |
|---|---|---|
| Receipt identity | `domain.receiptCommitment` vs pinned expectation | `COMMITMENT_MISMATCH` |
| Policy version | `domain.policyHash` | `POLICY_MISMATCH` |
| Chain | `domain.chainId` + `domain.networkDomain` | `DOMAIN_MISMATCH` |
| Circuit / key generation | `domain.circuitVersion` | `CIRCUIT_VERSION_MISMATCH` |
| Receipt protocol version | `domain.protocolVersion` | `PROTOCOL_VERSION_MISMATCH` |
| Envelope protocol version | `protocolVersion` | `PROTOCOL_VERSION_MISMATCH` |
| Family / mode / system pin | `proofFamily` / `privacyMode` / `proofSystem.id` | `FAMILY_UNKNOWN` / `PRIVACY_MODE_UNKNOWN` / `PROOF_SYSTEM_UNKNOWN` |
| Public-input integrity | `publicInputsDigest` | `PUBLIC_INPUTS_MISMATCH` |
| Public-input hygiene | witness-class keys | `PUBLIC_INPUTS_LEAK` |
| Envelope integrity | `envelopeDigest` | `ENVELOPE_INVALID` |

A mismatch is `INVALID`. There is no "close enough", no partial acceptance and no majority vote: one `INVALID` envelope can never be rescued by a `VERIFIED` one.

---

## 4. Public-input hygiene

A public input may name a witness-class fact only as a commitment, hash, digest, root or id:

- legal: `amountCommitment`, `counterpartyHash`, `receiptCommitment`, `policyHash`, `limitCommitment`, `evidenceRoot`
- illegal: `amount`, `recipient`, `counterparty`, `balance`, `memo`, `witnessSalt`, `principal`

Illegal shapes are refused **twice**: at seal time (the writer cannot leak by accident) and at verification time (a hand-built envelope that bypasses sealing is still refused). This is the cheapest real privacy control available without a circuit, and it is the one most integrations get wrong.

---

## 5. Replay domains

An envelope is a bearer object; anyone can resubmit it. Three defences, all structural:

1. **Chain/domain binding** — a Stellar/Soroban envelope is inert on EVM and on Core DAO.
2. **Receipt binding** — the same envelope is inert for another receipt, even on the same chain.
3. **Version binding** — a policy edit or a circuit upgrade invalidates the envelope by construction (`POLICY_MISMATCH`, `CIRCUIT_VERSION_MISMATCH`).

What is **not** provided today: a nonce/epoch registry that prevents resubmission of the *same valid envelope for the same receipt* to a verifier. That is a service-level concern (idempotency + audit log), listed as an open decision (`DEC-ZK-006`) and not claimed.

---

## 6. Versioning

- Envelope shape changes bump `protocolVersion` and must keep the previous verifier available (a verifier that cannot verify an old envelope must say `NOT_PROVEN`/`UNVERIFIED`, never guess).
- Circuit changes bump `circuitVersion`; a circuit upgrade **invalidates every outstanding envelope by design**.
- Proof-system adapter changes bump `adapterVersion`; the envelope records the version it was sealed under, and drift breaks the envelope digest.
- No silent migration: an envelope is verified by the rules of the version it declares, or it is refused.

---

## 7. What the envelope deliberately does not carry

- No raw witness, no trace, no identity, no amount.
- No "valid: true" flag. There is nowhere to write a proof verdict that was never computed.
- No free-form metadata blob (a metadata field is where leaks and unversioned semantics go to live). Role-scoped disclosure goes in `disclosures`, which is inside the digest.
- No wall-clock timestamp inside the digest (determinism > convenience; time belongs to the receipt).

---

## 8. Verification output

Every call returns the same shape:

| Field | Values | Meaning |
|---|---|---|
| `bindingVerdict` | `VERIFIED` / `INVALID` | is the envelope intact and bound to this exact claim? |
| `proofVerdict` | `NOT_PROVEN` | always, until a conforming backend exists |
| `l4Verdict` | `INCONCLUSIVE` | always today; `l4Code: LEVEL_UNAVAILABLE` |
| `verdict` | `INVALID` / `NOT_PROVEN` | the only aggregate a caller may gate on |
| `zkClaim` | `NONE` | the capability claim, always absent |
| `proofBackend` | `NOT_BUILT` | the backend state, always honest |
| `checks` | named booleans | exactly which binding held or failed |

There is no `proofValid` field, and its absence is load-bearing: a consumer cannot read a field that does not exist.

*End of Proof Envelope v0.1.*
