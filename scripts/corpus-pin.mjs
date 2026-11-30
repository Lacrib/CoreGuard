#!/usr/bin/env node
/**
 * corpus-pin.mjs — run CG-CORPUS-PIN/1 and CG-CITE/1 from the shell.
 *
 * Two questions, one entry point, because they are asked of the same artifacts:
 *
 *   pin mode       when a pinned corpus head moves, does the pin still hold?
 *   citation mode  does a citation name the corpus, algorithm, digest and scope
 *                  a reader can actually look up?
 *
 * The rules live in `packages/agent-commerce/corpus-pin.mjs`; this file reads
 * JSON, prints the verdict and exits with it.
 *
 * Usage:
 *   node scripts/corpus-pin.mjs --pinned <record.json> --observed <record.json> [--release <spec>] [--json] [--out <file>]
 *   node scripts/corpus-pin.mjs --citation <citation.json|inline-json> --registry <registry.json> [--json] [--out <file>]
 *   node scripts/corpus-pin.mjs --anchor <anchor.json|inline-json> --resolved <anchor.json|inline-json> [--json] [--out <file>]
 *
 * A pin record carries `{head, manifest_sha256, vectors_sha256, rows_sha256, release?}`
 * (the annex's `verification.corpus` shape, or a file that contains one).
 * `--release` stamps the observed record with a release identity the file does
 * not carry, which is how a release move is checked without editing the record.
 *
 * A citation carries `{corpus, algorithm, digest, scope?}`. The registry is a
 * JSON array of `{id, algorithm, digest?, scope?, source?}` entries, or an object
 * with that array under `corpora` / `registry`.
 *
 * Exit, pin mode:      0 = the pin stands (unchanged, or head moved with identical data)
 *                      1 = the data or the release moved; a new pin is required
 *                          (a replay only when the data moved)
 *                      2 = a digest or release is missing or malformed
 *
 * Exit, citation mode: 0 = identified (corpus, algorithm, digest and scope agree)
 *                      2 = refused (every other relation)
 *
 * Exit, anchor mode:   0 = anchor-matches, 1 = anchor-stale, 2 = anchor-unresolvable
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  citationVerdict,
  compareCorpusAnchor,
  compareCorpusPin,
  formatCitationVerdict,
  formatCorpusPinVerdict,
} from "../packages/agent-commerce/corpus-pin.mjs";

function usage(code = 2) {
  const out = code === 0 ? console.log : console.error;
  out(
    [
      "node scripts/corpus-pin.mjs --pinned <record.json> --observed <record.json> [--release <spec>] [--json] [--out <file>]",
      "node scripts/corpus-pin.mjs --citation <citation.json|inline-json> --registry <registry.json> [--json] [--out <file>]",
      "node scripts/corpus-pin.mjs --anchor <anchor.json|inline-json> --resolved <anchor.json|inline-json> [--json] [--out <file>]",
      "",
      "  --pinned    the corpus record a verifier already pins",
      "  --observed  the corpus record just read",
      "  --release   stamp the observed record with a release identity:",
      "              tag:v1.2.3, tag:v1.2.3:signed, or doi:10.5281/zenodo.1234567",
      "  --citation  the citation to identify: a JSON file, or the JSON itself",
      "  --registry  a JSON registry of corpora (array, or {corpora: [...]})",
      "  --anchor    the anchor the pin states: an anchor object or a record with .anchor",
      "  --resolved  the record the caller resolved the DOI to",
      "  --json      print the verdict as JSON",
      "  --out       also write the verdict to this path",
      "",
      "Pin exit:      0 = pin stands, 1 = data or release moved (repin), 2 = incomparable.",
      "Citation exit: 0 = identified, 2 = refused (never a partial pass).",
      "Anchor exit:   0 = anchor-matches, 1 = anchor-stale, 2 = anchor-unresolvable.",
    ].join("\n"),
  );
  process.exit(code);
}

function fail(message) {
  console.error(`corpus-pin: ${message}`);
  process.exit(2);
}

/** Read a JSON record, unwrapping `verification.corpus` when present. */
function readRecord(path) {
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(resolve(path), "utf8"));
  } catch (error) {
    fail(`${path}: ${error.message}`);
  }
  if (parsed && typeof parsed === "object" && parsed.corpus && typeof parsed.corpus === "object") {
    return parsed.corpus;
  }
  if (parsed && typeof parsed === "object" && parsed.verification && parsed.verification.corpus) {
    return parsed.verification.corpus;
  }
  return parsed;
}

/** A JSON argument is a file when the path exists, otherwise inline JSON. */
function readJsonArg(raw, label) {
  const asPath = resolve(raw);
  const text = existsSync(asPath) ? readFileSync(asPath, "utf8") : raw;
  try {
    return JSON.parse(text);
  } catch (error) {
    fail(`${label} is neither a readable file nor JSON: ${error.message}`);
  }
}

/** A registry is an array, or an object that carries one. */
function readRegistry(path) {
  const parsed = readRecord(path);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.corpora)) return parsed.corpora;
  if (parsed && Array.isArray(parsed.registry)) return parsed.registry;
  fail(`${path}: expected a JSON array of corpora, or an object with .corpora / .registry`);
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--help") || args.includes("-h")) usage(args.length === 0 ? 2 : 0);

let pinnedPath = null;
let observedPath = null;
let releaseSpec = null;
let citationArg = null;
let registryPath = null;
let anchorArg = null;
let resolvedArg = null;
let asJson = false;
let outPath = null;

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--pinned") pinnedPath = args[++i];
  else if (arg === "--observed") observedPath = args[++i];
  else if (arg === "--release") releaseSpec = args[++i];
  else if (arg === "--citation") citationArg = args[++i];
  else if (arg === "--registry") registryPath = args[++i];
  else if (arg === "--anchor") anchorArg = args[++i];
  else if (arg === "--resolved") resolvedArg = args[++i];
  else if (arg === "--json") asJson = true;
  else if (arg === "--out") outPath = args[++i];
  else {
    console.error(`corpus-pin: unknown argument ${JSON.stringify(arg)}`);
    usage(2);
  }
}

if (anchorArg !== null || resolvedArg !== null) {
  if (anchorArg === null || resolvedArg === null) {
    fail("--anchor and --resolved are both required in anchor mode");
  }
  const verdict = compareCorpusAnchor(readJsonArg(anchorArg, "anchor"), readJsonArg(resolvedArg, "resolved"));
  if (outPath) writeFileSync(resolve(outPath), `${JSON.stringify(verdict, null, 2)}\n`);
  if (asJson) console.log(JSON.stringify(verdict, null, 2));
  else {
    console.log(`${verdict.schema} ${verdict.relation}`);
    console.log(`  pinned    ${verdict.doi ?? "(none)"}${verdict.version ? ` v${verdict.version}` : ""}`);
    console.log(`  resolved  ${verdict.resolved ? `${verdict.resolved.doi} v${verdict.resolved.version}` : "(none)"}`);
    console.log(`  digest    ${verdict.evaluated_set_digest ?? "(none)"}`);
    for (const reason of verdict.reasons) console.log(`  reason    ${reason}`);
    for (const limit of verdict.limits) console.log(`  limit     ${limit}`);
    console.log(`  exit      ${verdict.exitCode} (${verdict.relation})`);
  }
  process.exit(verdict.exitCode);
}

if (citationArg !== null || registryPath !== null) {
  if (citationArg === null || registryPath === null) {
    fail("--citation and --registry are both required in citation mode");
  }
  const verdict = citationVerdict(readJsonArg(citationArg, "citation"), readRegistry(registryPath));
  if (outPath) writeFileSync(resolve(outPath), `${JSON.stringify(verdict, null, 2)}\n`);
  if (asJson) console.log(JSON.stringify(verdict, null, 2));
  else {
    console.log(formatCitationVerdict(verdict));
    for (const reason of verdict.reasons) console.log(`  reason    ${reason}`);
    for (const limit of verdict.limits) console.log(`  limit     ${limit}`);
    console.log(`  exit      ${verdict.exitCode} (${verdict.identified ? "identified" : "refused"})`);
  }
  process.exit(verdict.exitCode);
}

if (!pinnedPath || !observedPath) {
  console.error("corpus-pin: --pinned and --observed are both required");
  usage(2);
}

const observed = readRecord(observedPath);
if (releaseSpec !== null) observed.release = releaseSpec;

const verdict = compareCorpusPin(readRecord(pinnedPath), observed);

if (outPath) writeFileSync(resolve(outPath), `${JSON.stringify(verdict, null, 2)}\n`);
if (asJson) console.log(JSON.stringify(verdict, null, 2));
else {
  console.log(formatCorpusPinVerdict(verdict));
  for (const reason of verdict.reasons) console.log(`  reason    ${reason}`);
  for (const limit of verdict.limits) console.log(`  limit     ${limit}`);
}

process.exit(verdict.exitCode);
