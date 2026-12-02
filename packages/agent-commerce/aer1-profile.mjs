/**
 * AER-1 resolver profile — the "aer1" profile promised in ACP SEP #329.
 *
 * The profile answers one question in the vocabulary the AER-1 draft defines,
 * not in ours: given an exported record (and, optionally, a receipt id or a
 * resolved record), what is the run-level outcome under
 * `draft-zambo-aer1-26` §6?
 *
 *     verified                     the record's commitment recomputes and the
 *                                  checks this profile ran all held
 *     verification_failed          the record is present and a check failed
 *     rejected: unresolvable record the record verifies but its anchor cannot
 *                                  be resolved
 *     not_checked                  the profile could not evaluate it (for
 *                                  example a schema this build does not implement)
 *     absent                       no record was presented
 *
 * Two facts about the format drive the whole design, and both are easy to get
 * wrong in a way that reads as a stronger result than it is:
 *
 * 1. The receipt id is a label OUTSIDE the committed payload. It cannot be
 *    recomputed from the record's bytes, because the commitment does not cover
 *    it. What can be recomputed is the committed digest — SHA-256 over
 *    `canonical_bytes`, compared with `output_hash`. The id is bound only
 *    against an external expectation: an expected id, or a resolved record
 *    whose committed digest agrees. With neither, the id is `unverified`, and a
 *    `verified` outcome here explicitly does not cover it.
 *
 * 2. `verified` is a statement about this profile's checks. It is not a claim
 *    that the corpus is complete, that a kit run happened, or that the work a
 *    record describes actually occurred.
 */

import { createHash } from "node:crypto";

import { parseAer1Record } from "./aer1.mjs";

export const AER1_PROFILE_ID = "aer1";
export const AER1_PROFILE_VERSION = "CG-AER1-PROFILE/1";

/** The five run-level outcomes named in draft-zambo-aer1-26 §6, in draft order. */
export const AER1_SECTION6_OUTCOMES = Object.freeze([
  "verified",
  "verification_failed",
  "rejected: unresolvable record",
  "not_checked",
  "absent",
]);

/** The one reason this profile uses for `not_checked`, from the frozen set. */
export const AER1_NOT_CHECKED_REASON = "schema_not_implemented";

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * recomputeReceiptDigest(record)
 *
 * Recompute the commitment a record carries: SHA-256 over the decoded
 * `canonical_bytes`, against the `output_hash` the record states. No verdicts,
 * no id: this is the part of the record that is derivable from its own bytes.
 */
export function recomputeReceiptDigest(record) {
  const claimed = isObject(record) && typeof record.output_hash === "string" ? record.output_hash : null;
  const encoded = isObject(record) && typeof record.canonical_bytes === "string" ? record.canonical_bytes : null;
  if (encoded === null || encoded.length === 0) {
    return Object.freeze({ claimed, computed: null, ok: false, byte_length: null });
  }
  const bytes = Buffer.from(encoded, "base64");
  const computed = `sha256:${createHash("sha256").update(bytes).digest("hex")}`;
  return Object.freeze({ claimed, computed, ok: claimed !== null && claimed === computed, byte_length: bytes.length });
}

/**
 * resolveAer1Profile({ presented, record, rawText, expectedId, resolvedRecord, anchor })
 *
 * `presented` defaults to `record !== undefined && record !== null`. Pass
 * `presented: false` to resolve an absence explicitly, which is the one case
 * that must never be filled in from a neighbouring record.
 *
 * `anchor` is the anchor-layer fact set the caller measured:
 * `{ present, evaluated, outcome }` where `outcome` is one of `verified`,
 * `absent`, `not_checked`, `unresolvable`. Only `evaluated: true` with
 * `outcome: "unresolvable"` turns a verified record into
 * `rejected: unresolvable record`; an anchor nobody evaluated leaves the record
 * outcome alone and is reported as a gap, not as a failure.
 *
 * Returns a frozen report. Nothing here throws on a malformed artifact: a
 * caller handing us garbage is evidence, not a program defect.
 */
export function resolveAer1Profile({ presented, record, rawText, expectedId, resolvedRecord, anchor } = {}) {
  const wasPresented = presented === undefined ? record !== undefined && record !== null : Boolean(presented);
  const recordId = isObject(record) && typeof record.id === "string" ? record.id : null;

  if (!wasPresented) {
    return report({
      outcome: "absent",
      parsed: null,
      reason: "no AER-1 record was presented",
      anchor,
      recordId,
    });
  }

  if (!isObject(record)) {
    return report({
      outcome: "verification_failed",
      parsed: null,
      reason: "the presented artifact is not a record object",
      anchor,
      recordId,
    });
  }

  const parsed = parseAer1Record(record, { expectedId, resolvedRecord, rawText });

  if (!parsed.supportedVersion) {
    return report({
      outcome: "not_checked",
      parsed,
      reason: AER1_NOT_CHECKED_REASON,
      detail: `this build implements AER-1 receipt schemas ${parsed.version === null ? "(none declared)" : "0.1–0.4"}, not ${JSON.stringify(parsed.version)}`,
      anchor,
      recordId,
    });
  }

  if (parsed.verdict !== "pass") {
    return report({
      outcome: "verification_failed",
      parsed,
      reason: parsed.code ?? "a check on the record failed",
      detail: parsed.id.verdict === "mismatched" ? "the record is not the one the external expectation names" : undefined,
      anchor,
      recordId,
    });
  }

  if (isObject(anchor) && anchor.evaluated === true && anchor.outcome === "unresolvable") {
    return report({
      outcome: "rejected: unresolvable record",
      parsed,
      reason: "the record verifies, and the anchor it names cannot be resolved",
      anchor,
      recordId,
    });
  }

  return report({
    outcome: "verified",
    parsed,
    reason: null,
    detail:
      parsed.id.verdict === "unverified"
        ? "the committed digest recomputes; the receipt id was checked against nothing and is reported unverified"
        : undefined,
    anchor,
  });
}

function report({ outcome, parsed, reason, detail, anchor, recordId = null }) {
  const id = parsed
    ? Object.freeze({
        record_id: recordId,
        state: parsed.id.state,
        verdict: parsed.id.verdict,
        bound_by: parsed.id.state === "verified-expected" ? "expected_id" : parsed.id.state === "verified-resolved" ? "resolved_record" : null,
      })
    : Object.freeze({ claimed: null, state: "absent", verdict: "absent", bound_by: null });

  return Object.freeze({
    profile: AER1_PROFILE_ID,
    profile_version: AER1_PROFILE_VERSION,
    outcome,
    outcome_source: "draft-zambo-aer1-26 §6",
    reason,
    ...(detail === undefined ? {} : { detail }),
    digest: parsed ? parsed.digest : Object.freeze({ claimed: null, computed: null, ok: false, byteLength: null, byteLengthClaimed: null }),
    id,
    anchor: isObject(anchor) ? Object.freeze({ ...anchor }) : null,
    checks: parsed ? parsed.structure : Object.freeze([]),
    limits: Object.freeze([
      "The receipt id is a label outside the committed payload: it is not recomputed from bytes, only bound against an expected id or a resolved record.",
      "`verified` covers the checks this profile ran. It is not a conformance result, not a kit run, and not a claim that the described work occurred.",
      "No network, no clock, no anchor resolution: the caller supplies the anchor fact set and this profile only composes it.",
    ]),
  });
}
