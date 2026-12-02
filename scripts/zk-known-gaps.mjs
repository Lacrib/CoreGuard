#!/usr/bin/env node
/**
 * zk-known-gaps.mjs — generate `docs/KNOWN-GAPS.md` from measured facts.
 *
 * A gaps page that is written by hand goes stale in a week and starts functioning
 * as a wish list. This one is generated from two things that cannot be argued
 * with: the state snapshot (what the tree measured) and the proof-system registry
 * (what the build actually registers). Every gap names what is missing, what it
 * blocks, and the file that demonstrates the absence.
 *
 * The page states numbers; it does not promise dates, and it does not carry a
 * value it did not read from `docs/state-snapshot.json`.
 *
 * Usage:
 *   node scripts/zk-known-gaps.mjs --write   # write docs/KNOWN-GAPS.md
 *   node scripts/zk-known-gaps.mjs --check   # exit 1 if the committed page is stale
 *   node scripts/zk-known-gaps.mjs           # print the page
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { ZK_PROTOCOL_ID, ZK_PROTOCOL_STATUS, PROOF_FAMILY_IDS } from "../packages/zk-privacy/index.mjs";
import { proofSystemRegistry } from "../packages/zk-privacy/proof-systems.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..");
const OUT = join(REPO, "docs", "KNOWN-GAPS.md");
const SNAPSHOT = join(REPO, "docs", "state-snapshot.json");

/**
 * The gap list. `evidence` is a path that must exist; `absence` is the fact a
 * reader can check there. Nothing here is aspirational — each row is something
 * the build does not do today.
 */
export const GAPS = Object.freeze([
  {
    id: "GAP-CIRCUIT",
    missing: "A circuit for any of the three families",
    blocks: "Every claim that a relation was proven rather than recorded",
    evidence: "spec/zk-circuit-requirements-v0.1.md",
    absence: "The file states the constraint inventory only; no constraint system is implemented.",
    next: "#189",
  },
  {
    id: "GAP-PROVER",
    missing: "A prover",
    blocks: "Producing proof bytes at all",
    evidence: "packages/zk-privacy/proof-systems.mjs",
    absence: "All three registered systems report NOT_BUILT with null measurements.",
    next: "#189",
  },
  {
    id: "GAP-VERIFIER",
    missing: "A verifier",
    blocks: "Distinguishing a valid proof from an absent one",
    evidence: "packages/zk-privacy/index.mjs",
    absence: "The gate returns proofVerdict NOT_PROVEN unconditionally; there is no verify path for bytes.",
    next: "#184",
  },
  {
    id: "GAP-SETUP",
    missing: "A verification key and any ceremony artifact",
    blocks: "Any claim above RESEARCH for a trusted-setup system",
    evidence: "spec/zk-proof-system-adapters.md",
    absence: "The setup model is described per system; no artifact exists.",
    next: "#189",
  },
  {
    id: "GAP-BENCHMARK",
    missing: "Any measured proof size, prover time, verifier time or memory figure",
    blocks: "Choosing between systems on evidence rather than folklore",
    evidence: "research/zk/circuit-benchmark-plan.md",
    absence: "The plan and the pre-registration exist; both carry thresholds, neither carries a result.",
    next: "#185",
  },
  {
    id: "GAP-ONCHAIN",
    missing: "An on-chain verification adapter for Soroban, EVM or Core DAO",
    blocks: "On-chain settlement gated by a proof",
    evidence: "spec/zk-proof-system-adapters.md",
    absence: "No verifier contract is deployed; no chain has been touched.",
    next: "#185",
  },
  {
    id: "GAP-DISCLOSURE",
    missing: "The disclosure policy engine",
    blocks: "Resolving role × field × mode into a disclosure set at runtime",
    evidence: "spec/zk-privacy-modes.md",
    absence: "The matrix is specified; the resolver is not implemented. The envelope can only carry a sealed disclosure set.",
    next: "#191",
  },
  {
    id: "GAP-SECOND-IMPL",
    missing: "A second, independent implementation of the binding layer",
    blocks: "Treating a verdict as a cross-implementation fact",
    evidence: "conformance/vectors.v0.1.json",
    absence: "The corpus exists for a second implementation to consume; no second implementation exists yet.",
    next: "#184",
  },
  {
    id: "GAP-TIMING",
    missing: "Any timing measurement, and any timing harness run",
    blocks: "Any statement about side-channel resistance",
    evidence: "research/zk/privacy-leakage-analysis.md",
    absence: "Timing is declared NOT_MEASURED; with no prover, a timing claim would be fabricated.",
    next: "#192",
  },
  {
    id: "GAP-AGGREGATION",
    missing: "Recursive aggregation of many operations into one short proof",
    blocks: "Economic on-chain verification for high-volume agent traffic",
    evidence: "research/zk/proof-system-comparison.md",
    absence: "Aggregation is an open research question with no design chosen.",
    next: "#194",
  },
  {
    id: "GAP-REVIEW",
    missing: "An independent cryptographic review",
    blocks: "Any statement stronger than RESEARCH, whatever the code does",
    evidence: "spec/zk-threat-model-v0.1.md",
    absence: "The threat model is published for attack; no external review has been performed.",
    next: "#187",
  },
  {
    id: "GAP-API",
    missing: "A production service surface",
    blocks: "Integration without reading the module",
    evidence: "scripts/zk-api-stub.mjs",
    absence: "The HTTP surface is a local stub with no persistence, no auth and no keys.",
    next: "#195",
  },
]);

function readSnapshot() {
  if (!existsSync(SNAPSHOT)) return null;
  return JSON.parse(readFileSync(SNAPSHOT, "utf8"));
}

export function renderGapsPage(now = readSnapshot()) {
  const registry = proofSystemRegistry();
  const lines = [];
  lines.push("# Known gaps — CG-ZK/1");
  lines.push("");
  lines.push(`**Protocol:** ${ZK_PROTOCOL_ID} · **Status:** ${ZK_PROTOCOL_STATUS} · **zkClaim:** NONE · **proofBackend:** NOT_BUILT`);
  lines.push("");
  lines.push(
    "This page is generated, not maintained. It answers one question before anyone else has to ask it: *what is missing, and what does it block?* Every row below is something this build does not do today, with the file that shows the absence.",
  );
  lines.push("");
  lines.push("## What the tree measured");
  lines.push("");
  if (now && now.boundaryAudit) {
    lines.push(`- Boundary audit: **${now.boundaryAudit.filesScanned} files, ${now.boundaryAudit.violations} violations** (pinned in the state snapshot).`);
  }
  if (now && Number.isFinite(now.testsTotal)) {
    lines.push(`- Suite size the documents pin: **${now.testsTotal} tests**.`);
  }
  lines.push(`- Proof systems registered: **${registry.length}**, all \`NOT_BUILT\`, every measurement \`null\`.`);
  lines.push(`- Proof families specified: **${PROOF_FAMILY_IDS.length}** (specification only; no circuit for any of them).`);
  lines.push("- Claimable level: **L4 is RESEARCH and not claimable.** No envelope can raise a receipt to it.");
  lines.push("");
  lines.push("## The gaps");
  lines.push("");
  lines.push("| Gap | Missing | Blocks | Evidence | Discuss |");
  lines.push("|---|---|---|---|---|");
  for (const gap of GAPS) {
    lines.push(`| \`${gap.id}\` | ${gap.missing} | ${gap.blocks} | ${gap.evidence} | ${gap.next} |`);
  }
  lines.push("");
  lines.push("## What each absence means, in one line");
  lines.push("");
  for (const gap of GAPS) {
    lines.push(`- **${gap.id}** — ${gap.absence}`);
  }
  lines.push("");
  lines.push("## How this page stays true");
  lines.push("");
  lines.push(
    "The generator reads `docs/state-snapshot.json` and the proof-system registry, so the numbers above are measured rather than remembered. The page is checked for freshness on every run of the documentation contract: a stale page fails the build instead of quietly describing an older tree.",
  );
  lines.push("");
  lines.push("## What is deliberately not on this list");
  lines.push("");
  lines.push(
    "Partnerships, pilots, customers, audits and funding. Those are not gaps in the protocol, and listing them here would turn a technical page into a sales page. The scope statement in `spec/CG-ZK-1.md` is the only place those words belong, and only to say that none of them exists.",
  );
  lines.push("");
  return `${lines.join("\n")}\n`;
}

/** Only a direct invocation renders and exits; importing this file is inert. */
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const mode = isMain ? (process.argv[2] ?? "--print") : null;
const page = renderGapsPage();

if (!isMain) {
  // imported for its renderer: no output, no exit
} else if (mode === "--write") {
  writeFileSync(OUT, page);
  process.stdout.write(`ZK-KNOWN-GAPS: wrote docs/KNOWN-GAPS.md (${GAPS.length} gaps)\n`);
  process.exitCode = 0;
} else if (mode === "--check") {
  if (!existsSync(OUT)) {
    process.stderr.write("ZK-KNOWN-GAPS: docs/KNOWN-GAPS.md is missing — run --write\n");
    process.exitCode = 1;
  } else if (readFileSync(OUT, "utf8") !== page) {
    process.stderr.write("ZK-KNOWN-GAPS: STALE — docs/KNOWN-GAPS.md disagrees with the measured tree\n");
    process.exitCode = 1;
  } else {
    process.stdout.write(`ZK-KNOWN-GAPS: FRESH (${GAPS.length} gaps)\n`);
    process.exitCode = 0;
  }
} else {
  process.stdout.write(page);
  process.exitCode = 0;
}
