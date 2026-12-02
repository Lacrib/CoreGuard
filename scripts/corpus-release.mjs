#!/usr/bin/env node
/**
 * corpus-release.mjs — apply the release dimension of CG-CORPUS-PIN/1.
 *
 * `scripts/corpus-pin.mjs` compares two corpus records and answers whether the
 * pin still holds. This is its sibling for the second dimension: it answers the
 * release question on its own, so a tag or DOI move can be read and reported
 * without carrying a corpus record, which is what a release bump asks.
 *
 * The rule is in `packages/agent-commerce/corpus-pin.mjs` (`parseCorpusRelease`
 * and `compareCorpusRelease`); this file only reads arguments and prints the
 * verdict.
 *
 * Usage:
 *   node scripts/corpus-release.mjs --release <spec> [--json]
 *   node scripts/corpus-release.mjs --pinned <spec> --observed <spec> [--json] [--out <file>]
 *
 * A spec is `tag:<id>[:signed|:unsigned]` or `doi:<id>`, or `@<record.json>` for
 * a JSON record that carries one under `.release`.
 *
 * Exit: 0 = readable, or the same release
 *       1 = the release moved; the pin identity changes (new release, same bytes)
 *       2 = a release is missing or malformed; incomparable is not a pass
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { compareCorpusRelease, parseCorpusRelease } from "../packages/agent-commerce/corpus-pin.mjs";

function usage(code = 2) {
  const out = code === 0 ? console.log : console.error;
  out(
    [
      "node scripts/corpus-release.mjs --release <spec> [--json]",
      "node scripts/corpus-release.mjs --pinned <spec> --observed <spec> [--json] [--out <file>]",
      "",
      "  --release   explain one release identity and print its canonical form",
      "  --pinned    the release a verifier already pins",
      "  --observed  the release just read",
      "  --json      print the verdict as JSON",
      "  --out       also write the verdict to this path",
      "",
      "  spec: tag:<id>, tag:<id>:signed, tag:<id>:unsigned, doi:<id>, or @<record.json> with .release",
      "",
      "Exit 0 = readable/same, 1 = release moved (repin), 2 = unreadable release.",
    ].join("\n"),
  );
  process.exit(code);
}

/**
 * A record that names no release is a problem, not an absence.
 *
 * Folding "the file was readable and says nothing about a release" into "no
 * release stated" would make a typo or a truncated record exit 0 with
 * `release (none)` — the same upgrade the module refuses for a malformed spec.
 * So a file that carries no `.release` stops here, with a reason, at exit 2.
 */
function missingRelease(path, detail) {
  const problem = `record ${path} ${detail}`;
  const verdict = Object.freeze({
    schema: "CG-CORPUS-PIN/1",
    relation: "incomparable",
    action: "pin-required",
    exitCode: 2,
    release: null,
    problem,
    limits: [
      "Explains a declared release identity; it does not fetch the tag or resolve the DOI.",
      "A signed tag is taken as declared: verifying a signature needs keys this command never holds.",
    ],
  });
  if (process.argv.slice(2).includes("--json")) console.log(JSON.stringify(verdict, null, 2));
  else console.error(`corpus-release: ${problem}`);
  process.exit(2);
}

/** A spec is either a literal string or a JSON file that carries `.release`. */
function readSpec(raw) {
  if (!raw.startsWith("@")) return raw;
  const path = resolve(raw.slice(1));
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    missingRelease(path, `is not readable as JSON (${error.message})`);
  }
  if (parsed && typeof parsed === "object" && "release" in parsed) {
    if (parsed.release === null || parsed.release === undefined) missingRelease(path, "carries a null .release");
    return parsed.release;
  }
  if (parsed && typeof parsed === "object" && parsed.verification && parsed.verification.corpus) {
    const nested = parsed.verification.corpus.release;
    if (nested === null || nested === undefined) missingRelease(path, "carries no verification.corpus.release");
    return nested;
  }
  missingRelease(path, "carries no .release");
}

const args = process.argv.slice(2);
if (args.length === 0 || args.includes("--help") || args.includes("-h")) usage(args.length === 0 ? 2 : 0);

let releaseSpec = null;
let pinnedSpec = null;
let observedSpec = null;
let asJson = false;
let outPath = null;

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--release") releaseSpec = args[++i];
  else if (arg === "--pinned") pinnedSpec = args[++i];
  else if (arg === "--observed") observedSpec = args[++i];
  else if (arg === "--json") asJson = true;
  else if (arg === "--out") outPath = args[++i];
  else {
    console.error(`corpus-release: unknown argument ${JSON.stringify(arg)}`);
    usage(2);
  }
}

if (releaseSpec !== null) {
  const parsed = parseCorpusRelease(readSpec(releaseSpec));
  const verdict = Object.freeze({
    schema: "CG-CORPUS-PIN/1",
    relation: parsed.problem ? "incomparable" : "unchanged",
    action: parsed.problem ? "pin-required" : "none",
    exitCode: parsed.problem ? 2 : 0,
    release: parsed.line,
    problem: parsed.problem,
    limits: [
      "Explains a declared release identity; it does not fetch the tag or resolve the DOI.",
      "A signed tag is taken as declared: verifying a signature needs keys this command never holds.",
    ],
  });
  if (outPath) writeFileSync(resolve(outPath), `${JSON.stringify(verdict, null, 2)}\n`);
  if (asJson) console.log(JSON.stringify(verdict, null, 2));
  else {
    console.log(`CG-CORPUS-PIN/1 release ${parsed.problem ? "incomparable" : "readable"}`);
    console.log(`  release   ${parsed.line ?? "(none)"}`);
    if (parsed.problem) console.log(`  reason    ${parsed.problem}`);
    for (const limit of verdict.limits) console.log(`  limit     ${limit}`);
  }
  process.exit(verdict.exitCode);
}

if (pinnedSpec === null || observedSpec === null) {
  console.error("corpus-release: give --release, or both --pinned and --observed");
  usage(2);
}

const verdict = compareCorpusRelease(readSpec(pinnedSpec), readSpec(observedSpec));

if (outPath) writeFileSync(resolve(outPath), `${JSON.stringify(verdict, null, 2)}\n`);
if (asJson) console.log(JSON.stringify(verdict, null, 2));
else {
  console.log(`CG-CORPUS-PIN/1 ${verdict.relation}`);
  console.log(`  release   ${verdict.pinnedRelease ?? "(none)"} → ${verdict.observedRelease ?? "(none)"}`);
  console.log(`  action    ${verdict.action}`);
  for (const reason of verdict.reasons) console.log(`  reason    ${reason}`);
  for (const limit of verdict.limits) console.log(`  limit     ${limit}`);
}

process.exit(verdict.exitCode);
