/**
 * CG-ZK/1 terminology conformance.
 *
 * The rule the specification insists on: privacy, confidentiality and
 * zero-knowledge are three different promises. A document that uses one as a
 * synonym for another — or that asserts a zero-knowledge capability without
 * naming its boundary — is a document that will mislead a buyer, and this test
 * fails the build on it.
 *
 * Two independent checks, each with its own control:
 *   1. no conflation literals (e.g. "confidential proof", "anonymous proof");
 *   2. every document mentioning zero-knowledge must also carry a boundary
 *      marker from the closed set below — so a future doc cannot say
 *      "CoreGuard supports ZK" without saying what is actually true.
 *
 * Controls are proven in-memory on the SAME scanner, so a scanner that breaks
 * to always-pass is caught by its own negative control ([C30]/[C31] discipline).
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** Every document that is part of the CG-ZK/1 claim surface. */
const CG_ZK_DOCUMENTS = Object.freeze([
  "spec/CG-ZK-1.md",
  "spec/zk-terminology.md",
  "spec/zk-proof-envelope-v0.1.md",
  "spec/zk-public-private-inputs-v0.1.md",
  "spec/zk-circuit-requirements-v0.1.md",
  "spec/zk-threat-model-v0.1.md",
  "spec/zk-proof-system-adapters.md",
  "spec/zk-privacy-modes.md",
  "research/zk/prior-art.md",
  "research/zk/proof-system-comparison.md",
  "research/zk/privacy-leakage-analysis.md",
  "research/zk/circuit-benchmark-plan.md",
  "research/zk/research-decisions.md",
  "docs/CG-ZK-1-RESEARCH-BRIEF-2026-12.md",
]);

/** Phrases that conflate the three properties. Each is an assertion we refuse. */
const CONFLATION_LITERALS = Object.freeze([
  "confidential proof",
  "confidential zero-knowledge",
  "confidential zk",
  "zk-confidential",
  "anonymous proof",
  "proof of privacy",
  "privacy guarantee" + " delivered by cryptography",
]);

/**
 * Boundary markers. A document that mentions zero-knowledge must state at
 * least one of these — the whole point of a claim discipline is that the
 * limitation travels with the claim.
 */
const BOUNDARY_MARKERS = Object.freeze([
  "research",
  "not claimable",
  "not implemented",
  "not_measured",
  "no circuit",
  "no prover",
  "no verifier",
  "not a capability",
  "not claimed",
  "no fake implementation",
]);

const reads = (rel) => readFileSync(join(REPO, rel), "utf8");

/** The scanner, kept pure so the controls exercise the real logic. */
export function scanTerminology(text) {
  const lower = text.toLowerCase();
  const violations = [];

  for (const literal of CONFLATION_LITERALS) {
    if (lower.includes(literal.toLowerCase())) {
      violations.push({ code: "CONFLATION", literal });
    }
  }

  const mentionsZK = /zero[- ]knowledge|\bzk\b/.test(lower);
  if (mentionsZK && !BOUNDARY_MARKERS.some((m) => lower.includes(m))) {
    violations.push({ code: "UNBOUNDED_ZK_CLAIM", literal: "(zero-knowledge mentioned with no boundary marker)" });
  }

  return { ok: violations.length === 0, violations };
}

test("live: every CG-ZK/1 document is free of conflated claims", () => {
  const offenders = [];
  for (const rel of CG_ZK_DOCUMENTS) {
    const r = scanTerminology(reads(rel));
    for (const v of r.violations) offenders.push(`${rel}: ${v.code} ${v.literal}`);
  }
  assert.deepEqual(offenders, [], `conflated or unbounded claims found:\n${offenders.join("\n")}`);
});

test("live: every document that mentions zero-knowledge carries its boundary", () => {
  const checked = [];
  for (const rel of CG_ZK_DOCUMENTS) {
    const text = reads(rel).toLowerCase();
    if (!/zero[- ]knowledge|\bzk\b/.test(text)) continue;
    checked.push(rel);
    assert.ok(
      BOUNDARY_MARKERS.some((m) => text.includes(m)),
      `${rel} mentions zero-knowledge without a boundary marker (RESEARCH / NOT CLAIMABLE / NOT IMPLEMENTED / no circuit …)`,
    );
  }
  assert.ok(checked.length >= 10, `the boundary scan must cover the real document set, not an empty list (covered ${checked.length})`);
});

test("live: the three properties are defined as three different things", () => {
  const terminology = reads("spec/zk-terminology.md").toLowerCase();
  for (const term of ["privacy", "confidentiality", "zero knowledge"]) {
    assert.ok(terminology.includes(term), `zk-terminology.md must define "${term}"`);
  }
  assert.match(terminology, /not to be confused|does \*\*not\*\* give you|does not give you/i);
  // The brief mirrors the split so the marketing surface cannot drift from the spec.
  const brief = reads("docs/CG-ZK-1-RESEARCH-BRIEF-2026-12.md").toLowerCase();
  for (const term of ["privacy", "confidentiality", "zero knowledge"]) {
    assert.ok(brief.includes(term), `the bilingual brief must keep the three-term split ("${term}")`);
  }
});

test("live: the honest status table is present in the spec and the brief", () => {
  const spec = reads("spec/CG-ZK-1.md");
  for (const row of ["SPECIFIED", "IMPLEMENTED", "TESTED", "NOT IMPLEMENTED", "NOT CLAIMABLE"]) {
    assert.ok(spec.includes(row), `spec/CG-ZK-1.md must state the "${row}" status row`);
  }
  const brief = reads("docs/CG-ZK-1-RESEARCH-BRIEF-2026-12.md");
  for (const row of ["SPECIFIED", "IMPLEMENTED", "NOT IMPLEMENTED", "NOT CLAIMABLE"]) {
    assert.ok(brief.includes(row), `the brief must state the "${row}" status row`);
  }
});

test("[controls] the scanner bites on a conflation and on an unbounded claim", () => {
  // A document that conflates the properties is flagged by name.
  const conflated = scanTerminology("We provide a confidential proof of execution.");
  assert.equal(conflated.ok, false);
  assert.ok(conflated.violations.some((v) => v.code === "CONFLATION" && v.literal === "confidential proof"));

  // A present-tense capability claim with no boundary marker is flagged.
  const unbounded = scanTerminology("CoreGuard supports zero-knowledge proofs today.");
  assert.equal(unbounded.ok, false);
  assert.ok(unbounded.violations.some((v) => v.code === "UNBOUNDED_ZK_CLAIM"));

  // The same claim WITH its boundary passes — the guard is about travelling
  // limitations, not about forbidding the word.
  const bounded = scanTerminology("CoreGuard does not support zero-knowledge proofs; L4 is RESEARCH and NOT CLAIMABLE.");
  assert.equal(bounded.ok, true, JSON.stringify(bounded.violations));

  // A document that never mentions zero-knowledge is not forced to carry a marker.
  assert.equal(scanTerminology("Execution receipts bind intent and policy hashes.").ok, true);
});
