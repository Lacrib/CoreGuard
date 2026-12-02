/**
 * proof-systems.mjs — CG-ZK/1 proof-system layer (PROOF-SYSTEM AGNOSTIC).
 *
 * Why this file exists: CG-ZK/1 must not be welded to one proving system. A
 * circuit, a prover and a verifier are an ADAPTER behind a versioned contract;
 * the protocol speaks only that contract. Swapping Groth16 for PLONK/Halo2 or a
 * STARK-based system must be an adapter change, never a protocol redesign.
 *
 * HONEST BOUNDARY (read before trusting any name here):
 *   - Nothing in this file proves anything. Every entry is `NOT_BUILT`.
 *   - `measurements` is `null` on purpose: no proof size, prover time, verifier
 *     time, memory or setup-cost number has been measured here, and inventing
 *     one would be a fabricated benchmark.
 *   - `conforms: false` is the correct answer for every adapter today, because
 *     the contract's `verify()` entry point does not exist yet.
 *   - A registered id only means "the protocol has reserved a name for this
 *     system", NOT "CoreGuard supports it".
 *
 * Statuses use the vocabulary the boundary audit allows (`NOT_BUILT`,
 * `DRY-RUN`, `NOT_AUTHORIZED`, `UNKNOWN`), so an emitted registry can never
 * look like a shipped capability.
 */

export const PROOF_SYSTEM_ADAPTER_SCHEMA = "CG-ZK/1/PSA/0.1";

/**
 * The contract any future proving system must satisfy to be usable by the
 * envelope layer. These are the ONLY things the protocol is allowed to assume;
 * everything else is adapter-internal.
 */
export const PROOF_SYSTEM_ADAPTER_CONTRACT = Object.freeze([
  { field: "id", kind: "string", required: true },
  { field: "adapterVersion", kind: "string", required: true },
  { field: "setupModel", kind: "enum", required: true },
  { field: "proofEncoding", kind: "string", required: true },
  { field: "publicInputEncoding", kind: "string", required: true },
  { field: "verificationKeyId", kind: "string", required: true },
  { field: "verify", kind: "function", required: true },
]);

/** Setup models differ in what they demand from the world — and in risk. */
export const SETUP_MODELS = Object.freeze([
  "PER_CIRCUIT_TRUSTED_SETUP",
  "UNIVERSAL_OR_UPDATABLE_SETUP",
  "TRANSPARENT_SETUP",
]);

/**
 * The three systems the research phase compares. Each one is a NAME ONLY.
 * `status: "NOT_BUILT"` and `measurements: null` are load-bearing: they stop
 * any consumer from reading a table row as a capability.
 */
export const PROOF_SYSTEMS = Object.freeze({
  GROTH16: Object.freeze({
    id: "GROTH16",
    family: "SNARK",
    setupModel: "PER_CIRCUIT_TRUSTED_SETUP",
    status: "NOT_BUILT",
    adapterVersion: null,
    verificationKeyId: null,
    proofEncoding: null,
    publicInputEncoding: null,
    measurements: null,
    notes: "Small proofs / fast verification are the advertised trade-off; every number must be measured by us, not quoted as fact.",
  }),
  PLONK_HALO2: Object.freeze({
    id: "PLONK_HALO2",
    family: "SNARK",
    setupModel: "UNIVERSAL_OR_UPDATABLE_SETUP",
    status: "NOT_BUILT",
    adapterVersion: null,
    verificationKeyId: null,
    proofEncoding: null,
    publicInputEncoding: null,
    measurements: null,
    notes: "Circuit-friendly and setup-flexible; recursion story and tooling maturity are open research questions for us.",
  }),
  STARK: Object.freeze({
    id: "STARK",
    family: "STARK",
    setupModel: "TRANSPARENT_SETUP",
    status: "NOT_BUILT",
    adapterVersion: null,
    verificationKeyId: null,
    proofEncoding: null,
    publicInputEncoding: null,
    measurements: null,
    notes: "Transparent setup; post-quantum resistance is a property of the chosen hash/field instantiation, never of the word 'STARK'.",
  }),
});

export const PROOF_SYSTEM_IDS = Object.freeze(Object.keys(PROOF_SYSTEMS));

/** Pure lookup. Unknown id → null (the caller decides fail-closed, never default). */
export function getProofSystem(id) {
  if (typeof id !== "string") return null;
  return Object.prototype.hasOwnProperty.call(PROOF_SYSTEMS, id) ? PROOF_SYSTEMS[id] : null;
}

/**
 * Contract conformance for one proof system. Today this is always `conforms:
 * false` with the missing contract fields named — that is the honest result,
 * and a future adapter must make it flip by adding the fields, not by adding a
 * flag.
 */
export function proofSystemConformance(id) {
  const system = getProofSystem(id);
  if (!system) {
    return Object.freeze({
      id: typeof id === "string" ? id : null,
      registered: false,
      conforms: false,
      status: "UNKNOWN",
      missing: PROOF_SYSTEM_ADAPTER_CONTRACT.filter((f) => f.required).map((f) => f.field),
      reason: "proof system is not registered in PROOF_SYSTEMS; fail-closed",
    });
  }
  const missing = PROOF_SYSTEM_ADAPTER_CONTRACT
    .filter((f) => f.required)
    .filter((f) => system[f.field] === null || system[f.field] === undefined)
    .map((f) => f.field);
  return Object.freeze({
    id: system.id,
    registered: true,
    conforms: missing.length === 0,
    status: system.status,
    missing,
    reason: missing.length === 0
      ? "adapter satisfies the CG-ZK/1 proof-system contract"
      : `adapter is not implemented; missing ${missing.length} contract field(s)`,
  });
}

/** Registry view used by CLIs, tests and docs — never a capability claim. */
export function proofSystemRegistry() {
  return PROOF_SYSTEM_IDS.map((id) => {
    const c = proofSystemConformance(id);
    return {
      id,
      family: PROOF_SYSTEMS[id].family,
      setupModel: PROOF_SYSTEMS[id].setupModel,
      status: PROOF_SYSTEMS[id].status,
      adapterVersion: PROOF_SYSTEMS[id].adapterVersion,
      measurements: PROOF_SYSTEMS[id].measurements,
      conforms: c.conforms,
      missing: c.missing,
    };
  });
}
