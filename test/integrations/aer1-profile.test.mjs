import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

import {
  AER1_PROFILE_ID,
  AER1_SECTION6_OUTCOMES,
  recomputeReceiptDigest,
  resolveAer1Profile,
} from "../../packages/agent-commerce/aer1-profile.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..");
const VECTORS = JSON.parse(readFileSync(join(REPO, "test/fixtures/aer1-corpus-v1.5.7/id-binding-vectors.json"), "utf8"));
const CLI = join(REPO, "scripts/aer1-profile.mjs");

const vector = (name) => {
  const found = VECTORS.vectors.find((v) => v.name === name);
  assert.ok(found, `missing vector ${name}`);
  return found;
};

test("the profile reports draft-26 §6's five outcomes and no others", () => {
  assert.equal(AER1_PROFILE_ID, "aer1");
  assert.deepEqual([...AER1_SECTION6_OUTCOMES], [
    "verified",
    "verification_failed",
    "rejected: unresolvable record",
    "not_checked",
    "absent",
  ]);
});

test("the committed digest recomputes from canonical_bytes, and the id is not derivable from it", () => {
  const v = vector("id-alone-unverified");
  const digest = recomputeReceiptDigest(v.receipt);
  assert.equal(digest.ok, true);
  assert.equal(digest.computed, v.receipt.output_hash);
  assert.equal(digest.byte_length, v.receipt.canonical_byte_length);
  // The id is a label outside the payload: parsing the bytes must not produce it.
  const payload = JSON.parse(Buffer.from(v.receipt.canonical_bytes, "base64").toString("utf8"));
  assert.equal("id" in payload, false);
  assert.notEqual(digest.computed, v.receipt.id);
});

test("every pinned id-binding vector lands on the outcome its corpus row expects", () => {
  const rows = VECTORS.vectors.map((v) => {
    const report = resolveAer1Profile({
      record: v.receipt,
      expectedId: v.expected_id,
      resolvedRecord: v.resolved_record,
    });
    const expected = v.expected_verdict === "pass" ? "verified" : "verification_failed";
    return { name: v.name, outcome: report.outcome, expected, idVerdict: report.id.verdict, expectedIdVerdict: v.expected_id_verdict };
  });
  for (const row of rows) {
    assert.equal(row.outcome, row.expected, `${row.name}: outcome`);
    assert.equal(row.idVerdict, row.expectedIdVerdict, `${row.name}: id verdict`);
  }
  assert.equal(rows.length, 6);
  // The unbound case is a pass on the record and a stated gap on the id.
  const alone = rows.find((r) => r.name === "id-alone-unverified");
  assert.equal(alone.outcome, "verified");
  assert.equal(alone.idVerdict, "unverified");
});

test("an explicit absence is absent, and is never filled in from a neighbouring record", () => {
  assert.equal(resolveAer1Profile({ presented: false }).outcome, "absent");
  assert.equal(resolveAer1Profile({}).outcome, "absent");
  assert.equal(resolveAer1Profile({ presented: false, record: vector("id-alone-unverified").receipt }).outcome, "absent");
});

test("a schema this build does not implement is not_checked with its frozen reason, never a failure", () => {
  const v = vector("id-alone-unverified");
  const report = resolveAer1Profile({ record: { ...v.receipt, receipt_schema_version: "9.9" } });
  assert.equal(report.outcome, "not_checked");
  assert.equal(report.reason, "schema_not_implemented");
});

test("a verified record with an unresolvable anchor is rejected: unresolvable record; an unevaluated one is not", () => {
  const v = vector("id-alone-unverified");
  const base = { record: v.receipt };
  assert.equal(
    resolveAer1Profile({ ...base, anchor: { present: true, evaluated: true, outcome: "unresolvable" } }).outcome,
    "rejected: unresolvable record",
  );
  assert.equal(
    resolveAer1Profile({ ...base, anchor: { present: true, evaluated: true, outcome: "verified" } }).outcome,
    "verified",
  );
  // An anchor fact nobody evaluated is a gap, not a rejection.
  assert.equal(
    resolveAer1Profile({ ...base, anchor: { present: true, evaluated: false, outcome: "not_checked" } }).outcome,
    "verified",
  );
});

test("a tampered payload fails the digest check and is verification_failed", () => {
  const v = vector("id-alone-unverified");
  const tampered = { ...v.receipt, canonical_bytes: Buffer.from('{"tampered":true}').toString("base64") };
  const report = resolveAer1Profile({ record: tampered });
  assert.equal(report.digest.ok, false);
  assert.equal(report.outcome, "verification_failed");
});

test("the CLI exits 0 only for verified and 2 for every other outcome", () => {
  const v = vector("id-alone-unverified");
  const dir = mkdtempSync(join(tmpdir(), "cg-aer1-profile-"));
  try {
    const good = join(dir, "record.json");
    writeFileSync(good, JSON.stringify(v.receipt, null, 2));
    const ok = spawnSync(process.execPath, [CLI, good], { cwd: REPO, encoding: "utf8" });
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /aer1 CG-AER1-PROFILE\/1: verified/);

    const tampered = join(dir, "tampered.json");
    writeFileSync(tampered, JSON.stringify({ ...v.receipt, canonical_bytes: Buffer.from("{}").toString("base64") }, null, 2));
    const bad = spawnSync(process.execPath, [CLI, tampered], { cwd: REPO, encoding: "utf8" });
    assert.equal(bad.status, 2, bad.stderr);
    assert.match(bad.stdout, /verification_failed/);

    const notChecked = join(dir, "future.json");
    writeFileSync(notChecked, JSON.stringify({ ...v.receipt, receipt_schema_version: "9.9" }, null, 2));
    const nc = spawnSync(process.execPath, [CLI, notChecked], { cwd: REPO, encoding: "utf8" });
    assert.equal(nc.status, 2, nc.stderr);
    assert.match(nc.stdout, /not_checked/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
