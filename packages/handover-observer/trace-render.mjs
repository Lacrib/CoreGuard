/**
 * Branded, self-contained HTML for a CG-HANDOVER-TRACE/1 record.
 *
 * The page carries the CoreGuard mark inline, the before/after decision, the
 * named reason, and both digests. It claims tamper-evidence, not authenticity:
 * anyone can edit the HTML, so the check is recomputing `trace_digest` from the
 * JSON, not trusting the page.
 */

import { readFileSync } from "node:fs";

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const short = (v, n = 18) => (typeof v === "string" && v.length > n ? `${v.slice(0, n)}…` : String(v ?? ""));

const LOGO = readFileSync(new URL("../../assets/coreguard-mark.svg", import.meta.url), "utf8");

const PALETTE = {
  verified: "#FF6B00",
  hold: "#F5A524",
  reject: "#FF4D4D",
  proceed: "#FF6B00",
  request_more_evidence: "#F5A524",
};

export function renderTrace(trace, { generatedAt } = {}) {
  const before = trace.decision_before?.decision ?? "unknown";
  const after = trace.decision_after?.decision ?? "unknown";
  const reasons = (trace.decision_after?.reasons ?? []).map((r) => `<li>${esc(r)}</li>`).join("");
  const limits = (trace.limits ?? []).map((l) => `<li>${esc(l)}</li>`).join("");
  const policy = trace.policy?.after ?? {};
  const policyRows = Object.entries(policy)
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(JSON.stringify(v))}</td></tr>`)
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>CoreGuard trace · ${esc(short(trace.handover_id, 8))}</title>
<style>
  :root{--orange:#FF6B00;--amber:#F5A524;--ink:#0B0F14;--steel:#2B3440;--muted:#8B97A8;--line:#232B36;--paper:#0E131A}
  *{box-sizing:border-box}
  body{margin:0;background:var(--ink);color:#F4F7FB;font:16px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
  .wrap{max-width:1040px;margin:0 auto;padding:44px 26px 80px}
  header{display:flex;align-items:center;justify-content:space-between;gap:22px;border-bottom:1px solid var(--line);padding-bottom:22px}
  .brand{display:flex;align-items:center;gap:14px}
  .brand svg{width:54px;height:54px;display:block}
  .brand b{font-size:20px;letter-spacing:-.02em}
  .brand span{display:block;color:var(--muted);font-size:12px;letter-spacing:.16em;text-transform:uppercase}
  .chip{border:1px solid var(--line);border-radius:999px;padding:7px 14px;color:var(--muted);font-size:12px;letter-spacing:.08em;text-transform:uppercase}
  h1{font-size:clamp(30px,5vw,54px);line-height:1.05;letter-spacing:-.03em;margin:34px 0 8px}
  h1 em{font-style:normal;color:var(--orange)}
  .sub{color:var(--muted);margin:0 0 30px}
  .flow{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:16px;align-items:center;margin:30px 0 10px}
  .flow>*{min-width:0}
  .card{background:linear-gradient(160deg,#151C25,#0F151D);border:1px solid var(--line);border-radius:18px;padding:22px 24px;min-width:0}
  .card .lbl{color:var(--muted);font-size:11px;letter-spacing:.16em;text-transform:uppercase}
  .card .val{font-size:30px;font-weight:750;letter-spacing:-.02em;margin-top:6px;color:${PALETTE[before] ?? "#fff"};overflow-wrap:anywhere}
  .card.after .val{color:${PALETTE[after] ?? "#fff"}}
  .arrow{font-size:28px;color:var(--orange)}
  .changed{display:inline-block;margin-top:14px;border:1px solid ${trace.changed ? "var(--orange)" : "var(--line)"};color:${trace.changed ? "var(--orange)" : "var(--muted)"};border-radius:999px;padding:6px 13px;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
  .reason{border-left:3px solid var(--orange);background:#131A22;padding:16px 20px;border-radius:0 12px 12px 0;margin:26px 0}
  .reason b{display:block;color:var(--muted);font-size:11px;letter-spacing:.16em;text-transform:uppercase;margin-bottom:5px}
  section{margin:38px 0}
  h2{font-size:14px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin:0 0 12px}
  ul{margin:0;padding-left:20px}
  li{margin:7px 0}
  code{font:13px/1.55 ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all;color:#E7EDF6}
  .digest{background:#0A0E13;border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin:10px 0}
  .digest span{display:block;color:var(--muted);font-size:11px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:5px}
  table{width:100%;border-collapse:collapse;font-size:14px}
  td{padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}
  td:first-child{color:var(--muted);width:38%}
  footer{margin-top:54px;padding-top:20px;border-top:1px solid var(--line);color:var(--muted);font-size:13px}
  .warn{color:var(--amber)}
  @media (max-width:620px){
    .wrap{padding:30px 18px 60px}
    header{flex-wrap:wrap;gap:12px}
    .brand svg{width:44px;height:44px}
    .chip{font-size:10px;padding:6px 10px;max-width:100%}
    .flow{grid-template-columns:1fr;gap:10px}
    .arrow{transform:rotate(90deg);justify-self:center;line-height:1}
    .card{padding:18px 20px}
    .card .val{font-size:26px}
  }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div class="brand">
      ${LOGO}
      <div><b>CoreGuard</b><span>Independent handover observer</span></div>
    </div>
    <div class="chip">${esc(trace.trace_version)}</div>
  </header>

  <h1>Handover <em>${esc(short(trace.handover_id, 8))}</em><br>two decisions, one named reason.</h1>
  <p class="sub">Issuer summary on the left, the same policy after an independent read on the right. The receiver is a published policy; this is a simulation, and the record says so.</p>

  <div class="flow">
    <div class="card"><div class="lbl">Before the verdict</div><div class="val">${esc(before)}</div></div>
    <div class="arrow">→</div>
    <div class="card after"><div class="lbl">After the verdict</div><div class="val">${esc(after)}</div></div>
  </div>
  <span class="changed">${trace.changed ? "decision changed" : "decision unchanged"}</span>

  <div class="reason"><b>Why</b>${esc(trace.reason ?? "No check moved the decision.")}${trace.mover ? `<div class="sub" style="margin:8px 0 0">Mover: ${esc(trace.mover.kind)}${trace.mover.index !== null && trace.mover.index !== undefined ? ` #${esc(trace.mover.index)}` : ""}${trace.mover.receipt_id ? ` \u00b7 ${esc(trace.mover.receipt_id)}` : ""}${trace.mover.outcome ? ` \u00b7 ${esc(trace.mover.outcome)}` : ""}${trace.mover.status ? ` \u00b7 status ${esc(trace.mover.status)}` : ""}</div>` : ""}</div>

  <section>
    <h2>After-verdict reasons</h2>
    <ul>${reasons || "<li>none</li>"}</ul>
  </section>

  <section>
    <h2>Policy applied</h2>
    <p class="warn">${esc(trace.receiver_note ?? "the receiver is a published policy, not an independent agent")}</p>
    <table>${policyRows}</table>
  </section>

  <section>
    <h2>Content address</h2>
    <div class="digest"><span>Verdict digest</span><code>${esc(trace.verdict_digest)}</code></div>
    <div class="digest"><span>Trace digest</span><code>${esc(trace.trace_digest)}</code></div>
    <p class="warn">Recompute the trace digest from the JSON. This page can be copied or edited; recomputation is the check, and there is no issuer signature to trust.</p>
  </section>

  <section>
    <h2>Limits carried into the decision</h2>
    <ul>${limits}</ul>
  </section>

  <footer>
    Observer ${esc(trace.observer)} · read ${esc(trace.read_at)} · page generated ${esc(generatedAt)}<br>
    VERIFIED ≠ SAFE. A changed decision is evidence about this policy, not about a third party's behaviour.
  </footer>
</div>
</body>
</html>
`;
}
