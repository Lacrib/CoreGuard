/**
 * corpus-pin.test.mjs — CG-CORPUS-PIN/1, the annex's refresh rule as code.
 *
 * The annex in PR #175 carried one item it did not answer: what a corpus head
 * move does to a pin when the data files are byte-identical. The rule here is
 * the answer, and these tests are what makes it a rule rather than a sentence:
 *
 *   - the same bytes at a new head keep the pin (and the pin digest proves it,
 *     because `head` is not an input to that digest);
 *   - any pinned data digest that moves breaks it, by name;
 *   - a missing or malformed digest is `incomparable` and exits 2, never a pass.
 *
 * The head-move case is the one both reviewers reproduced on 2026-11-29
 * (cf47361 → de36cfd, data files byte-identical). Those values are QUOTED from
 * PR #175, not measured here: this tree has no network and does not vendor that
 * corpus. `de36cfd` is the abbreviated head exactly as it was quoted.
 */

import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

import {
  CORPUS_PIN_SCHEMA,
  CORPUS_PIN_DATA_FIELDS,
  CORPUS_PIN_RELATIONS,
  CORPUS_CITATION_SCHEMA,
  CORPUS_CITATION_RELATIONS,
  CORPUS_DIGEST_ALGORITHMS,
  citationVerdict,
  compareCorpusPin,
  formatCitationVerdict,
  formatCorpusPinVerdict,
  isPinnedDigest,
  pinDigest,
  readCorpusPin,
} from "../../packages/agent-commerce/corpus-pin.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CLI = join(REPO, "scripts", "corpus-pin.mjs");

/** Quoted from PR #175 §2 / Zambo's run: the annex's pinned corpus record. */
const PINNED = Object.freeze({
  head: "cf47361bd79d1bdb54d4c4d2627c71992442aee0",
  manifest_sha256: "b5e3f61ba91b72182fdd73587e6c039f5b2a7efc5e19f8bccd961e6d7237eb64",
  vectors_sha256: "0c5174620a193e172937fe278ea84cbc14d89129d1d58c2503020c6cb9600a04",
  rows_sha256: "c1de781c39e86fef0b44ef7772ab134a4f55cfbb67b45fe724757b7083255691",
});

const withHead = (head, data = PINNED) => ({ ...data, head });

test("the schema names four relations and three data fields, and head is not one of them", () => {
  assert.equal(CORPUS_PIN_SCHEMA, "CG-CORPUS-PIN/1");
  assert.deepEqual([...CORPUS_PIN_DATA_FIELDS], ["manifest_sha256", "vectors_sha256", "rows_sha256"]);
  assert.deepEqual([...CORPUS_PIN_RELATIONS], [
    "unchanged",
    "head-moved-data-identical",
    "data-changed",
    "incomparable",
  ]);
  assert.equal(CORPUS_PIN_DATA_FIELDS.includes("head"), false);
});

test("an unchanged record is unchanged, and needs no replay", () => {
  const verdict = compareCorpusPin(PINNED, withHead(PINNED.head));
  assert.equal(verdict.relation, "unchanged");
  assert.equal(verdict.action, "none");
  assert.equal(verdict.exitCode, 0);
  assert.equal(verdict.requiresReplay, false);
  assert.equal(verdict.headMoved, false);
  assert.equal(verdict.dataIdentical, true);
  assert.equal(verdict.pinnedDigest, verdict.observedDigest);
});

test("a head move with byte-identical data keeps the pin — the case PR #175 left open", () => {
  const verdict = compareCorpusPin(PINNED, withHead("de36cfd"));
  assert.equal(verdict.relation, "head-moved-data-identical");
  assert.equal(verdict.action, "refresh");
  assert.equal(verdict.exitCode, 0);
  assert.equal(verdict.requiresReplay, false);
  assert.equal(verdict.headMoved, true);
  assert.equal(verdict.dataIdentical, true);
  // The rule, asserted rather than described: same bytes, same pin identity.
  assert.equal(verdict.observedDigest, verdict.pinnedDigest);
  assert.equal(pinDigest(withHead("de36cfd")), pinDigest(PINNED));
  assert.match(formatCorpusPinVerdict(verdict), /cf47361bd79d1bdb54d4c4d2627c71992442aee0 → de36cfd/);
});

test("one pinned data digest moving breaks the pin by field name and demands a replay", () => {
  const moved = { ...PINNED, head: "de36cfd", rows_sha256: "0".repeat(64) };
  const verdict = compareCorpusPin(PINNED, moved);
  assert.equal(verdict.relation, "data-changed");
  assert.equal(verdict.action, "repin");
  assert.equal(verdict.exitCode, 1);
  assert.equal(verdict.requiresReplay, true);
  assert.equal(verdict.dataIdentical, false);
  assert.deepEqual([...verdict.movedFields], ["rows_sha256"]);
  assert.notEqual(verdict.observedDigest, verdict.pinnedDigest);
  assert.ok(verdict.reasons.some((reason) => reason.includes("rows_sha256")));
});

test("control: a missing or malformed digest is incomparable, never a match", () => {
  for (const broken of [
    { ...PINNED, rows_sha256: undefined },
    { ...PINNED, rows_sha256: "abc123" },
    { ...PINNED, vectors_sha256: "g".repeat(64) },
  ]) {
    const verdict = compareCorpusPin(PINNED, broken);
    assert.equal(verdict.relation, "incomparable");
    assert.equal(verdict.action, "pin-required");
    assert.equal(verdict.exitCode, 2);
    assert.equal(verdict.dataIdentical, false);
    assert.ok(verdict.unreadableFields.length > 0);
    assert.equal(verdict.observedDigest, null);
  }
  assert.equal(isPinnedDigest("abc123"), false);
  assert.equal(isPinnedDigest("A".repeat(64)), true, "uppercase hex is the same 32 bytes");
});

test("the pin digest ignores key order and capitalization, and follows only the data", () => {
  const reordered = {
    rows_sha256: PINNED.rows_sha256,
    head: "de36cfd",
    vectors_sha256: PINNED.vectors_sha256,
    manifest_sha256: PINNED.manifest_sha256,
  };
  const upper = Object.fromEntries(
    Object.entries(PINNED).map(([key, value]) => [key, key === "head" ? value : value.toUpperCase()]),
  );
  assert.equal(pinDigest(reordered), pinDigest(PINNED));
  assert.equal(pinDigest(upper), pinDigest(PINNED));
  assert.equal(pinDigest({ ...PINNED, rows_sha256: "0".repeat(64) }) === pinDigest(PINNED), false);
  assert.deepEqual(readCorpusPin(PINNED), { ...PINNED, head: PINNED.head });
});

test("the CLI carries the rule end to end: exit 0 on a refresh, 1 on a break, 2 on garbage", () => {
  const dir = mkdtempSync(join(tmpdir(), "cg-corpus-pin-"));
  try {
    const pinnedPath = join(dir, "pinned.json");
    const movedHeadPath = join(dir, "observed-head.json");
    const movedDataPath = join(dir, "observed-data.json");
    const brokenPath = join(dir, "observed-broken.json");

    writeFileSync(pinnedPath, JSON.stringify({ verification: { corpus: PINNED } }, null, 2));
    writeFileSync(movedHeadPath, JSON.stringify(withHead("de36cfd"), null, 2));
    writeFileSync(movedDataPath, JSON.stringify({ ...PINNED, head: "de36cfd", rows_sha256: "1".repeat(64) }, null, 2));
    writeFileSync(brokenPath, JSON.stringify({ ...PINNED, rows_sha256: null }, null, 2));

    const run = (observed) =>
      spawnSync(process.execPath, [CLI, "--pinned", pinnedPath, "--observed", observed, "--json"], {
        cwd: REPO,
        encoding: "utf8",
      });

    const refresh = run(movedHeadPath);
    assert.equal(refresh.status, 0, refresh.stderr);
    const refreshVerdict = JSON.parse(refresh.stdout);
    assert.equal(refreshVerdict.relation, "head-moved-data-identical");
    assert.equal(refreshVerdict.observedDigest, refreshVerdict.pinnedDigest);

    const broken = run(movedDataPath);
    assert.equal(broken.status, 1, broken.stderr);
    assert.equal(JSON.parse(broken.stdout).relation, "data-changed");

    const garbage = run(brokenPath);
    assert.equal(garbage.status, 2, garbage.stderr);
    assert.equal(JSON.parse(garbage.stdout).relation, "incomparable");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("every verdict prints its limit: bytes, not history", () => {
  const verdict = compareCorpusPin(PINNED, withHead("de36cfd"));
  assert.ok(verdict.limits.some((limit) => /descends/.test(limit)));
  assert.ok(verdict.limits.some((limit) => /network/i.test(limit)));
  assert.equal(Object.isFrozen(verdict), true);
});

// ── CG-CITE/1 ──
//
// The two corpora here are the ones the SEP #329 thread actually contains, and
// they are hashed under two different rules. Every value below is QUOTED from
// that thread and its public records — this tree vendors neither corpus.

const DIVERGENCE_CORPUS = Object.freeze({
  id: "verifier-divergence-corpus",
  algorithm: "sha256-file",
  digest: "0c5174620a193e172937fe278ea84cbc14d89129d1d58c2503020c6cb9600a04",
  scope: null,
  source: "Zenodo DOI 10.5281/zenodo.24618874, head cf47361 (quoted from SEP #329)",
});

const AER1_CORPUS = Object.freeze({
  id: "aer1-kit-corpus",
  algorithm: "manifest-path-nul-sha256",
  digest: "4ea44dc07125a6f9b7fa472450a30fb56265771cfe87b1772a02b03d1fc166f2",
  scope: "draft-zambo-aer1-26",
  source: "zambo.dev/aer1/corpus.json, evaluated_set_digest cited by scope (quoted from SEP #329)",
});

const REGISTRY = Object.freeze([DIVERGENCE_CORPUS, AER1_CORPUS]);

const citationOf = (corpus, overrides = {}) => ({ corpus: corpus.id, algorithm: corpus.algorithm, digest: corpus.digest, scope: corpus.scope, ...overrides });

test("both real citations are identified, each by its own corpus and algorithm", () => {
  assert.equal(CORPUS_CITATION_SCHEMA, "CG-CITE/1");
  assert.deepEqual([...CORPUS_DIGEST_ALGORITHMS], ["sha256-file", "manifest-path-nul-sha256"]);
  assert.ok(CORPUS_CITATION_RELATIONS.includes("algorithm-mismatch"));

  const divergence = citationVerdict(citationOf(DIVERGENCE_CORPUS), REGISTRY);
  assert.equal(divergence.relation, "identified");
  assert.equal(divergence.identified, true);
  assert.equal(divergence.citation.algorithm, "sha256-file");

  const aer1 = citationVerdict(citationOf(AER1_CORPUS), REGISTRY);
  assert.equal(aer1.relation, "identified");
  assert.equal(aer1.citation.scope, "draft-zambo-aer1-26");
  assert.match(formatCitationVerdict(aer1), /manifest-path-nul-sha256/);
});

test("control: a digest quoted under another corpus's algorithm is refused, not compared", () => {
  // The exact cross-citation the thread warns about: same string shape, two rules.
  const crossed = citationVerdict(citationOf(AER1_CORPUS, { algorithm: "sha256-file" }), REGISTRY);
  assert.equal(crossed.relation, "algorithm-mismatch");
  assert.equal(crossed.identified, false);
  assert.ok(crossed.reasons.some((reason) => reason.includes("not convertible")));

  const swapped = citationVerdict(
    { corpus: AER1_CORPUS.id, algorithm: AER1_CORPUS.algorithm, digest: DIVERGENCE_CORPUS.digest, scope: AER1_CORPUS.scope },
    REGISTRY,
  );
  assert.equal(swapped.relation, "digest-mismatch");
  assert.equal(swapped.identified, false);
});

test("control: a citation without an algorithm is not identified", () => {
  const bare = citationVerdict({ corpus: AER1_CORPUS.id, digest: AER1_CORPUS.digest }, REGISTRY);
  assert.equal(bare.relation, "algorithm-missing");
  assert.equal(bare.identified, false);
  assert.equal(bare.citation.algorithm, null);

  const foreign = citationVerdict(citationOf(AER1_CORPUS, { algorithm: "blake3-256" }), REGISTRY);
  assert.equal(foreign.relation, "algorithm-unknown");
});

test("control: an unknown corpus is never a pass, and a malformed digest is named", () => {
  const unknown = citationVerdict({ corpus: "some-other-corpus", algorithm: "sha256-file", digest: DIVERGENCE_CORPUS.digest }, REGISTRY);
  assert.equal(unknown.relation, "unknown-corpus");
  assert.equal(unknown.identified, false);
  assert.equal(unknown.registered, null);

  const malformed = citationVerdict(citationOf(DIVERGENCE_CORPUS, { digest: "abc123" }), REGISTRY);
  assert.equal(malformed.relation, "malformed-digest");
  assert.equal(malformed.identified, false);
});

test("control: a scoped digest cited without its scope does not identify what was checked", () => {
  const unscoped = citationVerdict(citationOf(AER1_CORPUS, { scope: null }), REGISTRY);
  assert.equal(unscoped.relation, "scope-mismatch");
  assert.equal(unscoped.identified, false);
  assert.ok(unscoped.reasons.some((reason) => reason.includes("draft-zambo-aer1-26")));
  assert.ok(unscoped.limits.some((limit) => /never that the corpus is correct/.test(limit)));
});
