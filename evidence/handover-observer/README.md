# Handover observer evidence — 2026-11-27

Two public handover bundles issued by Zambo, read from `zambo.dev`, verified
offline with `CG-HANDOVER/1`. The bundles are committed under
`test/fixtures/handover/` so a clean checkout reproduces both runs without the
network.

## Source reads

| Record | URL | HTTP | Bytes |
|---|---|---|---|
| zamback | `https://zambo.dev/handover/e2ef637d-663e-4020-bdc9-c69fbb1fa4de.json` | 200 | 184950 |
| adctx rowcheck | `https://zambo.dev/handover/60b51198-98fa-40c1-be0c-5566eded0feb.json` | 200 | 35328 |

## Runs

| Record | Outcome | Receipts | Operations not checked | Merkle | Workflow close | Decision |
|---|---|---|---|---|---|---|
| zamback | `verified` | 41 / 41 | 1 (step 18, refused) | matched | verified | `hold` |
| adctx | `verified` | 4 / 4 | 0 | matched | verified | `proceed` |

Decision traces (`CG-HANDOVER-TRACE/1`) are in `trace-*.json` beside the verdicts:

| Record | Before | After | Changed | Reason |
|---|---|---|---|---|
| zamback | proceed | hold | yes | step 18 refused; operation not_checked |
| adctx | proceed | proceed | no | none |

The line-by-line comparison against Zambo's own receiver trace is committed as
`comparison-zamback-rambo.json` (`CG-HANDOVER-TRACE-COMPARE/1`). Both traces
agree on the handover, `decision_before` and `decision_after`; they differ on
`reason` and `mover`, because that trace held on `steps_digest` before the
preimage rule was published while ours holds on step 18. The right-hand trace is
quoted with its source URL and byte digest, not adopted or endorsed; regenerate
with the `--compare`, `--compare-left`, `--compare-url` and `--compare-out` CLI
flags; `--compare-left` pins the comparison to the committed trace rather than a
freshly rebuilt one.

The rerun after the #161/#162 rules is committed as
`comparison-zamback-rerun-2026-11-28.json`: the commitment-layer disagreement
is gone, and one difference remains — our receiver holds on step 18
(`requireAllStepsSuccessful`), his gate 3 proceeds carrying it as not accepted
work product. The adctx pair was reported `IDENTICAL` end to end in the same
run; that trace was not published as a file, so no comparison file for it is
claimed here.

The fresh rerun Zambo posted after #170 is committed as
`comparison-zamback-rerun-26874728.json`. It was generated with the comparator at
merge `26874728` against the same committed left trace and his new right-hand
trace (`sha256:e033e856c0e8492695808bc948c59aafe8be34ab26b415d621408a9b338f2720`,
source URL in the file). It still returns `DIVERGENT`: `decision_after` is the
only `DIFF` row and his side records no mover. The record carries the `basis`
line, so reason wording cannot be mistaken for the thing that chose the label.

Each trace states the policy it applied (`policy.baseline: issuer_summary` for
`decision_before`, `policy.after` for `decision_after`), the `reason` that moved
the decision, a structured `mover` (step index, receipt id, outcome, status) and
the `verdict_digest` it is bound to. `compareDecisionTraces(left, right)` in
`packages/handover-observer/trace.mjs` compares two traces line by line and
returns `IDENTICAL`, `DIVERGENT`, `POLICY_DIVERGENT` or `INCOMPARABLE`. The
verdict rests on the handover id, both decisions and the structured mover field;
the `reason` row is review context, so different wording alone stays `IDENTICAL`.
A missing or null mover stays `DIVERGENT`, including the rerun below: one side
records no mover because its decision never changed. `POLICY_DIVERGENT` is the
other case — both movers present, both records complete, decisions still apart
because the policies differ. The label is decided by mover provenance only;
reason wording never feeds it. Neither label is a failure of either receiver. The receiver is **our own
published policy** — `receiver_kind: "our_own_policy"`, `simulated: true`, and a
`receiver_note` saying no independent agent consumed the verdict. A changed
decision is evidence about this policy, not about a third party's behaviour.

Digests:

- zamback bundle `sha256:9ff930d5e074ce193a5074ddfbc491eb0dbc86bc05a15e9eba5c1560e31f3720`
- zamback verdict `sha256:79cba80f49c64f4f1932f7901044360c9ff763b363754486a854771963839e51`
- zamback trace `sha256:5a5d28255c1fb34b68d19a0970e8821c604e5ed0861a15b5b0ffc93380f93474`
- zamback fresh-rerun comparison (26874728) `sha256:115257310f05356db52c371115496de4fd9c2636fc90a4eb0fbc8f3e7e620880`
- adctx bundle `sha256:5f3a41ab3e7004e555c31741ae4f25fe328596f34049904b18f54d7448aa4f41`
- adctx verdict `sha256:590d7d9d6047943195a99db70182937fa23acb0f24f231f7d90e30e2bff83418`
- adctx trace `sha256:ba3bb506e5d0003748146083f6d4b86f462775fad835c3b94b18c30142371083`

Both runs also recompute `steps_digest` (newline-joined receipt ids) and the
schema-0.4 `metadata_hash` (canonical §3.1 block), using the rules Zambo
published on #161 and #162. Both match their published values.

## Commands

```text
node packages/handover-observer/cli.mjs --file test/fixtures/handover/zamback-e2ef637d.json \
  --expected-id e2ef637d-663e-4020-bdc9-c69fbb1fa4de --read-at 2026-11-27T12:00:00.000Z \
  --out evidence/handover-observer/zamback-e2ef637d.json \
  --trace evidence/handover-observer/trace-zamback-e2ef637d.json \
  --trace-html evidence/handover-observer/trace-zamback-e2ef637d.html \
  --html evidence/handover-observer/zamback-e2ef637d.html

node packages/handover-observer/cli.mjs --file test/fixtures/handover/adctx-60b51198.json \
  --expected-id 60b51198-98fa-40c1-be0c-5566eded0feb --read-at 2026-11-27T12:00:00.000Z \
  --out evidence/handover-observer/adctx-60b51198.json \
  --trace evidence/handover-observer/trace-adctx-60b51198.json \
  --trace-html evidence/handover-observer/trace-adctx-60b51198.html \
  --html evidence/handover-observer/adctx-60b51198.html

# Regenerate the fresh comparison after saving Zambo's new gist trace locally.
# The right-hand file is caller-supplied evidence; it is not adopted or endorsed.
node packages/handover-observer/cli.mjs --file test/fixtures/handover/zamback-e2ef637d.json \
  --read-at 2026-11-27T16:15:00.000Z \
  --compare /tmp/zamback-fresh-trace.json \
  --compare-left evidence/handover-observer/trace-zamback-e2ef637d.json \
  --compare-url https://gist.github.com/zambodotdev/a4649b30c9aad8d74b030891907a082f \
  --compare-out evidence/handover-observer/comparison-zamback-rerun-26874728.json

node --test test/integrations/handover-observer.test.mjs
```

## Boundary

The bundles are public records. The observer reads them; it does not modify them
and does not post anything to Zambo. No issuer key was pinned, no external time
source was consulted, and no third-party receiving agent has consumed either
verdict. `VERIFIED ≠ SAFE`.
