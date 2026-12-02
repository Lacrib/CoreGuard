/**
 * second-dimension.test.mjs — CG-CORPUS-PIN/1, the second dimension: a Zenodo
 * version DOI alongside the head.
 *
 * The pin names the verifier-divergence corpus by head and by three data
 * digests. The rows in that corpus are replays of the AER-1 kit corpus, and
 * the kit has its own versioned home outside any git host: Zenodo record
 * 24513883, kit v1.6.1, DOI 10.5281/zenodo.24513883. The extension EslaM-X
 * offered on PR #175, with his condition attached: "I would rather it came
 * with a failing test than with a paragraph." This file is the failing test.
 * It is written against the comparator as shipped, and it fails because the
 * comparator has no anchor dimension: `readCorpusPin` drops the field and no
 * verdict carries one.
 *
 * What the anchor can and cannot say, from the record itself (read live on
 * 2026-11-29 from https://zenodo.org/api/records/24513883):
 *
 * - the record publishes an evaluated-set digest for the KIT corpus,
 *   sha256:4ea44dc07125a6f9b7fa472450a30fb56265771cfe87b1772a02b03d1fc166f2,
 *   in its description and as `evaluated_set_digest` in its corpus.json;
 * - the record carries NO verifier-divergence corpus files (its files are
 *   conformance.py, conformance.js and the kit's own corpus.json, with MD5
 *   checksums), so none of the pin's three data digests can be recomputed
 *   from it, and nothing here asks for that;
 * - the anchor is therefore compared AS VALUES, like everything else in
 *   this module: the pin states the DOI, the record it expects, and the
 *   digest that record publishes; the caller resolves the DOI (the module
 *   never fetches), and the comparator reports the anchor dimension beside
 *   the data dimension, in its own vocabulary:
 *
 *       anchor-matches       the resolved record is the stated record and
 *                            its published digest is the stated digest
 *       anchor-stale         the DOI resolves, but to a different record or
 *                            version, or the record's published digest is
 *                            not the one the pin states
 *       anchor-unresolvable  no anchor on the pin, a malformed anchor, or a
 *                            DOI that does not resolve — its own relation,
 *                            never `data-changed`, because the data did not
 *                            move
 *
 * Placement: test/integrations/, beside corpus-pin.test.mjs.
 */

import test from "node:test";
import assert from "node:assert/strict";

import {
  compareCorpusPin,
  pinDigest,
  readCorpusPin,
} from "../../packages/agent-commerce/corpus-pin.mjs";

/**
 * The repinned record, quoted from Zambo's reply on PR #175 (2026-11-29):
 * the annex pin after the TPV-003 refresh moved only the manifest. The head
 * is abbreviated exactly as recorded there.
 */
const REPINNED = Object.freeze({
  head: "5a67313",
  manifest_sha256: "36e80c1c42249e8af99433acf4bb38572d8a8e814b75487d96d4b79fbb3ac853",
  vectors_sha256: "0c5174620a193e172937fe278ea84cbc14d89129d1d58c2503020c6cb9600a04",
  rows_sha256: "c1de781c39e86fef0b44ef7772ab134a4f55cfbb67b45fe724757b7083255691",
});

/**
 * The anchor the repin states. Values read live on 2026-11-29 from
 * https://zenodo.org/api/records/24513883 (version DOI; the concept DOI is
 * 10.5281/zenodo.23677114). `evaluated_set_digest` is the digest the record
 * publishes for its evaluated set, in its description and its corpus.json.
 */
const ANCHOR = Object.freeze({
  kind: "zenodo-version-doi",
  doi: "10.5281/zenodo.24513883",
  record_id: 24513883,
  version: "1.6.1",
  evaluated_set_digest: "sha256:4ea44dc07125a6f9b7fa472450a30fb56265771cfe87b1772a02b03d1fc166f2",
});

/**
 * What resolving the version DOI returns today: the same record, restated
 * as the caller's observation. The module compares values; it never fetches.
 */
const RESOLVED_SAME = Object.freeze({ ...ANCHOR });

/**
 * What the previous version resolves to: record 23677115, kit v1.5.7 (id and
 * DOI read live on 2026-11-29 from https://zenodo.org/api/records/23677115).
 * Its evaluated-set digest is the one the 1.6.1 record's corpus.json
 * publishes for the 1.5.7 set as `base_corpus_digest`.
 */
const RESOLVED_PREVIOUS = Object.freeze({
  kind: "zenodo-version-doi",
  doi: "10.5281/zenodo.23677115",
  record_id: 23677115,
  version: "1.5.7",
  evaluated_set_digest: "sha256:60bf73f325793e16843370cfa24903bb0d017525cb297e42bebc35857e2db0d2",
});

const pinnedWithAnchor = { ...REPINNED, anchor: ANCHOR };
const observedWithAnchor = (anchor) => ({ ...REPINNED, anchor });

test("control: the anchor field does not move the first dimension, and the repin digest is the one quoted on PR #175", () => {
  assert.equal(pinDigest(REPINNED), "55e98b7e2ec50058796bc14a448c7c9944f8472df60438a67539f1cc3515d617");
  const verdict = compareCorpusPin(pinnedWithAnchor, observedWithAnchor(RESOLVED_SAME));
  assert.equal(verdict.relation, "unchanged");
  assert.equal(verdict.dataIdentical, true);
  assert.equal(verdict.pinnedDigest, "sha256:55e98b7e2ec50058796bc14a448c7c9944f8472df60438a67539f1cc3515d617");
});

test("the pin record carries its anchor through the reader, the way it carries the digests", () => {
  assert.deepEqual(readCorpusPin(pinnedWithAnchor).anchor, { ...ANCHOR });
});

test("an anchor that resolves to the stated record and its published digest is anchor-matches", () => {
  const verdict = compareCorpusPin(pinnedWithAnchor, observedWithAnchor(RESOLVED_SAME));
  assert.equal(verdict.anchor?.relation, "anchor-matches");
  assert.equal(verdict.anchor?.doi, "10.5281/zenodo.24513883");
  assert.equal(verdict.anchor?.evaluated_set_digest, ANCHOR.evaluated_set_digest);
});

test("an anchor that resolves to the previous version is anchor-stale, and the data relation does not move", () => {
  const verdict = compareCorpusPin(pinnedWithAnchor, observedWithAnchor(RESOLVED_PREVIOUS));
  assert.equal(verdict.anchor?.relation, "anchor-stale");
  // The bytes did not move; only the anchor did. A stale anchor is not a
  // repin, and it must never be reported as one.
  assert.equal(verdict.relation, "unchanged");
  assert.equal(verdict.requiresReplay, false);
});

test("an anchor that cannot be resolved is anchor-unresolvable, never data-changed", () => {
  // The caller resolved the DOI and got nothing back.
  const unresolved = compareCorpusPin(pinnedWithAnchor, { ...REPINNED });
  assert.equal(unresolved.anchor?.relation, "anchor-unresolvable");
  assert.equal(unresolved.relation, "unchanged");

  // The pin's own anchor is malformed: not a DOI at all.
  const malformed = compareCorpusPin(
    { ...REPINNED, anchor: { ...ANCHOR, doi: "not-a-doi" } },
    observedWithAnchor(RESOLVED_SAME),
  );
  assert.equal(malformed.anchor?.relation, "anchor-unresolvable");
  assert.notEqual(malformed.relation, "data-changed");
});
