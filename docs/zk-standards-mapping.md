# CG-ZK/1 and the standards it touches

A bank's counsel does not want an explanation of the protocol. They want the sentence they can paste next to a field in their own filing. This page is that mapping: what each element of CG-ZK/1 corresponds to, and — more usefully — where the correspondence stops.

**Informative only.** This is not legal advice, not a compliance certification, and not a statement that any deployment satisfies any of these instruments. Where a mapping is aspirational, the row says so.

## General data protection regulation (GDPR)

| GDPR element | What CG-ZK/1 offers | Where it stops |
|---|---|---|
| Art. 5(1)(c) — data minimisation | Disclosure is a named set, resolved per role and mode; the envelope carries the set it was sealed with | The protocol cannot prove the controller disclosed nothing extra outside the envelope |
| Art. 25 — data protection by design | The public/witness split is normative, and a witness-class name in public inputs is refused (`PUBLIC_INPUTS_LEAK`) | Design cannot substitute for a DPIA or for organisational measures |
| Art. 32 — security of processing | Tamper evidence through three tagged digests and version pinning | Confidentiality of the witness depends on the (unbuilt) proving system and on the operator's storage |
| Art. 15 — right of access | The disclosure mechanism can produce a predicate-level statement without exposing the record | A data subject asking "what do you hold about me" is not answered by a predicate about a payment |
| Art. 17 — erasure | Commitments can be deleted while the audit trail retains digests | A digest of personal data is still personal data under a broad reading; erasure of a pinned digest breaks the audit trail, and that collision is unresolved here |
| Art. 22 — automated decisions | An authorisation predicate can record *that* a rule decided | It does not record *why* in a form a data subject can contest; explainability is out of scope |

The honest summary: this protocol is a **minimisation and tamper-evidence mechanism**, not a compliance framework. It makes some obligations cheaper to discharge and none of them automatic.

## ISO 20022 (payments messaging)

| ISO 20022 element | CG-ZK/1 counterpart | Note |
|---|---|---|
| `InstdAmt` / `IntrBkSttlmAmt` | Amount stays witness; a predicate may assert a bound | A payment message still carries the amount to the clearing system; privacy here is about *additional* parties, not the settlement rail |
| `Dbtr` / `Cdtr` | Party identifiers stay witness; allowlist membership can be predicate-proven | The scheme's own identification rules govern what must be present |
| `Purp` / `CtgyPurp` | A category predicate can prove membership in an allowed set | Category semantics remain the scheme's, not the protocol's |
| `EndToEndId` / `TxId` | `receiptCommitment` binds an envelope to one operation | The commitment is not a replacement identifier and must never be used as one on the rail |
| `SttlmMtd`, dates | Not modelled | Time and settlement method are outside the envelope; cut-off assertions need an external anchor |
| Message versioning | `protocolVersion` and `circuitVersion` are pinned per envelope | Version drift is refused (`CIRCUIT_VERSION_MISMATCH`), which is the property an auditor cares about most |

The useful claim is narrow: an envelope can accompany a message as **evidence about a rule**, without changing the message. It is not a message format, and it must never be inserted into a field the scheme defines.

## eIDAS and electronic signatures

| eIDAS concept | CG-ZK/1 counterpart | Where it stops |
|---|---|---|
| Advanced electronic signature | None. Sealing is not signing, and the protocol does not claim authorship | A signed envelope is a declared extension; no signature is verified in this build |
| Qualified electronic signature | Out of scope entirely | Requires a qualified trust service provider; the protocol has no relationship with one |
| Qualified timestamp | The envelope carries no clock | Cut-off needs an external timestamp authority |
| Identification assurance levels | `networkDomain` and `chainId` pin *where*, not *who* | Identity assurance is the operator's problem, and role custody decides whether an authorisation predicate means anything |

A reader looking for "legally binding" in this table will not find it, and that absence is the accurate answer.

## Assurance and security frameworks

| Framework | Relevant control area | What CG-ZK/1 contributes |
|---|---|---|
| SOC 2 (security, availability, processing integrity) | Change management, processing integrity | Version pinning and refusal of drift; generated conformance vectors; a formal binding model |
| ISO/IEC 27001 (A.8, A.14) | Asset integrity, system change | Deterministic digests; no silent upgrade path between protocol versions |
| NIST Privacy Framework | Data minimisation, inventory | A declared disclosure set per envelope, sealed rather than inferred |
| FATF travel rule | Originator/beneficiary information | Does **not** satisfy it: the rule requires the information to travel, and this protocol is about not disclosing it to additional parties. Never cite this protocol as a travel-rule solution |

That last row is deliberately included. A mapping table that only lists agreements is a marketing artifact; the disagreement is the part a compliance officer needs.

## How to use this page

1. Find the instrument your filing cites.
2. Read the "where it stops" column before the "what it offers" column.
3. If a row you need is missing, that is a finding against this page — the mapping is meant to be extended by the people who have to file, not by the people who wrote the protocol.

Nothing in this page, and nothing in this repository, states that a deployment is compliant, certified, audited or approved. There is no circuit, prover or verifier in this build; the mapping describes a design surface, not an operating system.
