# CG-ZK/1 HTTP surface v0.1

**Status:** IMPLEMENTED AS A LOCAL STUB · **zkClaim:** NONE · **proofBackend:** NOT_BUILT

The protocol had no wire surface: everything was a module and a document. This is the smallest surface an integrator can build against — two operations and one probe, with the gate behind all three.

The reference implementation is `scripts/zk-api-stub.mjs`. It is a **stub**: no persistence, no authentication, no keys, no network egress, bound to loopback by default. It exists so that an integration can start from something that answers, and so that the failure semantics are observable rather than described.

## Operations

### GET /v1/health

Returns the scope, not a capability.

```json
{
  "protocol": "CG-ZK/1",
  "protocolVersion": "0.1",
  "status": "RESEARCH",
  "zkClaim": "NONE",
  "proofBackend": "NOT_BUILT",
  "l4Claimable": false,
  "operations": ["POST /v1/seal", "POST /v1/verify"],
  "families": ["PRIVATE_EXECUTION_VERIFICATION", "PRIVATE_SPENDING_LIMITS", "PRIVATE_AGENT_AUTHORIZATION"],
  "privacyModes": ["SELECTIVE_PRIVACY", "FULL_PRIVATE_EXECUTION", "ADAPTIVE_PRIVACY"],
  "proofSystems": ["GROTH16", "PLONK_HALO2", "STARK"],
  "limits": ["..."]
}
```

A health endpoint that answers `ok: true` without saying what it cannot do is a lie of omission. `l4Claimable: false` is part of the contract.

### POST /v1/seal

Request body: `proofFamily`, `privacyMode`, `proofSystemId`, `domain`, `publicInputs`, optional `disclosures`.

- **201** — the canonical envelope, plus `zkClaim: "NONE"` and `proofBackend: "NOT_BUILT"`.
- **400** — a refusal with its code: `ENVELOPE_INVALID`, `PUBLIC_INPUTS_LEAK`, `FAMILY_UNKNOWN`, `PRIVACY_MODE_UNKNOWN`, `PROOF_SYSTEM_UNKNOWN`, `DOMAIN_INVALID`.

A refusal is never a 500. A sealing error is a client error with a name.

### POST /v1/verify

Request body: `envelope`, optional `expectation`.

- **200** — always, when the request is well-formed. The body carries `bindingVerdict` (`VERIFIED` / `INVALID`), `verdict` (`NOT_PROVEN` / `INVALID`), `code` (a named refusal or `PROOF_BACKEND_ABSENT` for a bound envelope with no backend), `l4Verdict` (`INCONCLUSIVE`), `zkClaim`, and the per-check booleans.
- **400** — the request carried no envelope, or was not JSON.

**A verification failure is not an HTTP failure.** The gate's verdict is data; conflating the two is how integrators end up treating a 200 as approval. There is no `proofValid` field on the wire, for the same reason there is none in the module.

## Codes and status, together

| Situation | HTTP | `verdict` | `code` |
|---|---|---|---|
| Bound, no backend | 200 | `NOT_PROVEN` | `PROOF_BACKEND_ABSENT` |
| Another chain's envelope | 200 | `INVALID` | `DOMAIN_MISMATCH` |
| Another receipt | 200 | `INVALID` | `COMMITMENT_MISMATCH` |
| Another policy hash | 200 | `INVALID` | `POLICY_MISMATCH` |
| Circuit version drift | 200 | `INVALID` | `CIRCUIT_VERSION_MISMATCH` |
| Edited envelope | 200 | `INVALID` | `ENVELOPE_INVALID` |
| Unregistered system | 200 | `INVALID` | `PROOF_SYSTEM_UNKNOWN` |
| Witness in public inputs at seal | 400 | — | `PUBLIC_INPUTS_LEAK` |
| Missing envelope | 400 | — | `ENVELOPE_INVALID` |
| Unknown route | 404 | — | `NOT_FOUND` |

## What this surface will not become

- It will not accept a proof and return `valid: true`. There is no verifier, and the surface has no field for that answer.
- It will not persist an envelope and call it an audit log. Storage is a separate concern with its own retention and deletion rules.
- It will not hold a key. Sealing is not signing, and this protocol does not claim authorship of an envelope.
- It will not claim L4. `l4Claimable: false` is returned on every response that could be read as an approval.

## Limits of the stub, stated

Loopback only by default, no TLS, no authentication, no rate limiting, no persistence, and a 64 KiB request cap. Anyone who reads this as a production service has misread the status line at the top of this page — which is why it is at the top.
