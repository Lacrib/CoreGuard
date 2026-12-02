#!/usr/bin/env node
/**
 * aer1-profile.mjs — run the "aer1" resolver profile on an exported AER-1 record.
 *
 * Usage:
 *   node scripts/aer1-profile.mjs <record.json> [--expected-id <uuid>] [--resolved <record.json>] [--anchor <fact.json>] [--json]
 *
 * The rule lives in `packages/agent-commerce/aer1-profile.mjs`; this file reads
 * the files, prints the report and exits with it. Exit 0 only for `verified`;
 * every other §6 outcome is 2, because `not_checked` and `absent` are not
 * partial passes.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { resolveAer1Profile } from "../packages/agent-commerce/aer1-profile.mjs";

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
  console.log(
    [
      "node scripts/aer1-profile.mjs <record.json> [--expected-id <uuid>] [--resolved <record.json>] [--anchor <fact.json>] [--json]",
      "",
      "  --expected-id  an id the caller independently expects",
      "  --resolved     a record the receipt id resolved to",
      "  --anchor       the anchor fact set: {present, evaluated, outcome}",
      "  --json         print the report as JSON",
      "",
      "Exit: 0 = verified, 2 = any other §6 outcome (never a partial pass).",
    ].join("\n"),
  );
  process.exit(args.length === 0 ? 2 : 0);
}

let recordPath = null;
let expectedId = null;
let resolvedPath = null;
let anchorPath = null;
let asJson = false;

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--expected-id") expectedId = args[++i] ?? null;
  else if (arg === "--resolved") resolvedPath = args[++i] ?? null;
  else if (arg === "--anchor") anchorPath = args[++i] ?? null;
  else if (arg === "--json") asJson = true;
  else if (arg.startsWith("--")) {
    console.error(`aer1-profile: unknown argument ${JSON.stringify(arg)}`);
    process.exit(2);
  } else if (recordPath === null) recordPath = arg;
  else {
    console.error(`aer1-profile: one record at a time (got ${JSON.stringify(arg)})`);
    process.exit(2);
  }
}

if (recordPath === null) {
  console.error("aer1-profile: a record file is required");
  process.exit(2);
}

function readJson(path, label) {
  try {
    const text = readFileSync(resolve(path), "utf8");
    return { text, value: JSON.parse(text) };
  } catch (error) {
    console.error(`aer1-profile: ${label}: ${error.message}`);
    process.exit(2);
  }
}

const record = readJson(recordPath, recordPath);
const anchor = anchorPath === null ? undefined : readJson(anchorPath, anchorPath).value;
const resolved = resolvedPath === null ? undefined : readJson(resolvedPath, resolvedPath).value;

const report = resolveAer1Profile({
  record: record.value,
  rawText: record.text,
  expectedId: expectedId ?? undefined,
  resolvedRecord: resolved,
  anchor,
});

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`${report.profile} ${report.profile_version}: ${report.outcome}`);
  if (report.reason) console.log(`  reason    ${report.reason}`);
  if (report.detail) console.log(`  detail    ${report.detail}`);
  console.log(`  digest    ${report.digest.computed ?? "(none)"} ${report.digest.ok ? "(matches output_hash)" : "(does not match or not comparable)"}`);
  console.log(`  id        ${report.id.state}${report.id.verdict ? ` / ${report.id.verdict}` : ""}${report.id.bound_by ? ` (bound by ${report.id.bound_by})` : " (checked against nothing)"}`);
  if (report.anchor) console.log(`  anchor    present=${report.anchor.present} evaluated=${report.anchor.evaluated} outcome=${report.anchor.outcome}`);
  for (const limit of report.limits) console.log(`  limit     ${limit}`);
  console.log(`  exit      ${report.outcome === "verified" ? 0 : 2} (${report.outcome})`);
}

process.exit(report.outcome === "verified" ? 0 : 2);
