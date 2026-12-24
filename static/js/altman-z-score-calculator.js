(function () {
"use strict";
const PRESETS = {
healthy: { ca: 450, cl: 200, ta: 1000, re: 400, ebit: 160, mcap: 1800, beq: 600, tl: 400, rev: 1400 },
grey: { ca: 280, cl: 220, ta: 1000, re: 120, ebit: 65, mcap: 640, beq: 360, tl: 640, rev: 900 },
distress: { ca: 180, cl: 260, ta: 1000, re: -150, ebit: 15, mcap: 240, beq: 150, tl: 850, rev: 650 },
saas: { ca: 520, cl: 180, ta: 1000, re: 280, ebit: 160, mcap: 3200, beq: 680, tl: 320, rev: 620 },
};
const MODELS = {
z: {
label: "Public Manufacturing Z (1968)",
shortLabel: "Altman Z-Score",
low: 1.81,
high: 2.99,
weights: [1.2, 1.4, 3.3, 0.6, 1.0],
formula: "Z = 1.2(X1) + 1.4(X2) + 3.3(X3) + 0.6(X4) + 1.0(X5)",
excelFormula: "=1.2*B12+1.4*B13+3.3*B14+0.6*B15+1.0*B17",
safeText: "SAFE ZONE (> 2.99)",
greyText: "GREY ZONE (1.81 – 2.99)",
distressText: "DISTRESS ZONE (< 1.81)",
},
zp: {
label: "Private Manufacturing Z' (1983)",
shortLabel: "Altman Z'-Score",
low: 1.23,
high: 2.9,
weights: [0.717, 0.847, 3.107, 0.42, 0.998],
formula: "Z' = 0.717(X1) + 0.847(X2) + 3.107(X3) + 0.42(X4') + 0.998(X5)",
excelFormula: "=0.717*B12+0.847*B13+3.107*B14+0.42*B16+0.998*B17",
safeText: "SAFE ZONE (> 2.90)",
greyText: "GREY ZONE (1.23 – 2.90)",
distressText: "DISTRESS ZONE (< 1.23)",
},
zpp: {
label: "Non-Manufacturing / Tech Z'' (1995)",
shortLabel: "Altman Z''-Score",
low: 1.1,
high: 2.6,
weights: [6.56, 3.26, 6.72, 1.05, 0],
formula: "Z'' = 6.56(X1) + 3.26(X2) + 6.72(X3) + 1.05(X4')",
excelFormula: "=6.56*B12+3.26*B13+6.72*B14+1.05*B16",
safeText: "SAFE ZONE (> 2.60)",
greyText: "GREY ZONE (1.10 – 2.60)",
distressText: "DISTRESS ZONE (< 1.10)",
},
};
let activeModel = "z";
function byId(id) {
return document.getElementById(id);
}
function num(id) {
const el = byId(id);
const v = el ? parseFloat(el.value) : NaN;
return Number.isFinite(v) ? v : 0;
}
function fmtUSD(v) {
const neg = v < 0;
const abs = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
return (neg ? "-$" : "$") + abs + "M";
}
function fmtScore(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : v;
return clean.toFixed(2);
}
function fmtSigned3(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.0005 ? 0 : v;
return (clean >= 0 ? "+" : "") + clean.toFixed(3);
}
function zoneInfo(score, modelKey) {
const m = MODELS[modelKey];
if (!Number.isFinite(score)) {
return { text: "INVALID INPUT", cls: "bg-[#F5F2EB] text-[#524E4A] border-[#9E9890]" };
}
if (score > m.high) {
return { text: m.safeText, cls: "bg-[#DCFCE7] text-[#15803D] border-[#15803D]/40" };
}
if (score >= m.low) {
return { text: m.greyText, cls: "bg-[#FEF3C7] text-[#92400E] border-[#D97706]/50" };
}
return { text: m.distressText, cls: "bg-[#FEE2E2] text-[#991B1B] border-[#991B1B]/40" };
}
function setCard(scoreId, badgeId, score, modelKey) {
const sEl = byId(scoreId);
const bEl = byId(badgeId);
const z = zoneInfo(score, modelKey);
if (sEl) sEl.textContent = fmtScore(score);
if (bEl) {
bEl.textContent = z.text;
bEl.className = "inline-block mt-1.5 font-mono text-[10px] font-bold uppercase px-2 py-0.5 border " + z.cls;
}
}
function updateGauge(score, modelKey) {
const m = MODELS[modelKey];
const maxScale = 5.0;
const distW = Math.min(100, Math.max(0, (m.low / maxScale) * 100));
const greyW = Math.min(100 - distW, Math.max(0, ((m.high - m.low) / maxScale) * 100));
const safeW = Math.max(0, 100 - distW - greyW);
const bd = byId("az-band-distress");
const bg = byId("az-band-grey");
const bs = byId("az-band-safe");
if (bd) bd.style.width = distW.toFixed(1) + "%";
if (bg) bg.style.width = greyW.toFixed(1) + "%";
if (bs) bs.style.width = safeW.toFixed(1) + "%";
const marker = byId("az-gauge-marker");
if (marker) {
const clamped = Number.isFinite(score) ? Math.min(maxScale, Math.max(0, score)) : 0;
const pct = (clamped / maxScale) * 100;
marker.style.left = pct.toFixed(1) + "%";
}
const lbl = byId("az-gauge-label");
if (lbl) lbl.textContent = `${m.label} — Marker: ${fmtScore(score)} (Scale 0.0 to 5.0+)`;
const tLow = byId("az-gauge-tlow");
const tHigh = byId("az-gauge-thigh");
if (tLow) tLow.textContent = m.low.toFixed(2);
if (tHigh) tHigh.textContent = m.high.toFixed(2);
}
function setText(id, val) {
const el = byId(id);
if (el) el.textContent = val;
}
function calculate() {
const ca = num("az-ca");
const cl = num("az-cl");
const ta = num("az-ta");
const re = num("az-re");
const ebit = num("az-ebit");
const mcap = num("az-mcap");
const tl = num("az-tl");
const rev = num("az-rev");
const syncBox = byId("az-beq-sync");
const beqEl = byId("az-beq");
if (syncBox && syncBox.checked && beqEl) {
beqEl.value = (ta - tl).toFixed(1).replace(/\.0$/, "");
}
const beq = num("az-beq");
const wc = ca - cl;
setText("az-wc-pill", "Working Capital = " + fmtUSD(wc));
const valid = ta > 0 && tl > 0;
const x1 = valid ? wc / ta : NaN;
const x2 = valid ? re / ta : NaN;
const x3 = valid ? ebit / ta : NaN;
const x4 = valid ? mcap / tl : NaN;
const x4p = valid ? beq / tl : NaN;
const x5 = valid ? rev / ta : NaN;
const z = valid ? 1.2 * x1 + 1.4 * x2 + 3.3 * x3 + 0.6 * x4 + 1.0 * x5 : NaN;
const zp = valid ? 0.717 * x1 + 0.847 * x2 + 3.107 * x3 + 0.42 * x4p + 0.998 * x5 : NaN;
const zpp = valid ? 6.56 * x1 + 3.26 * x2 + 6.72 * x3 + 1.05 * x4p : NaN;
setCard("az-score-z", "az-badge-z", z, "z");
setCard("az-score-zp", "az-badge-zp", zp, "zp");
setCard("az-score-zpp", "az-badge-zpp", zpp, "zpp");
setText("az-em-sub", Number.isFinite(zpp) ? "EM Constant (+3.25): " + fmtScore(zpp + 3.25) : "EM Constant (+3.25): —");
["z", "zp", "zpp"].forEach((k) => {
const card = byId("az-card-" + k);
if (!card) return;
if (k === activeModel) {
card.classList.add("ring-2", "ring-[#991B1B]");
} else {
card.classList.remove("ring-2", "ring-[#991B1B]");
}
});
const activeScore = activeModel === "z" ? z : activeModel === "zp" ? zp : zpp;
updateGauge(activeScore, activeModel);
const m = MODELS[activeModel];
setText("az-factor-heading", `5-Factor Contribution Breakdown (${m.label})`);
setText("az-active-formula", m.formula);
setText("az-active-excel", m.excelFormula);
const x4Val = activeModel === "z" ? x4 : x4p;
const x4Def = activeModel === "z"
? `Market Cap ÷ Total Liabilities (${fmtUSD(mcap)} ÷ ${fmtUSD(tl)})`
: `Book Equity ÷ Total Liabilities (${fmtUSD(beq)} ÷ ${fmtUSD(tl)})`;
const rows = [
{ sym: "X₁", def: `Working Capital ÷ Total Assets (${fmtUSD(wc)} ÷ ${fmtUSD(ta)})`, r: x1, w: m.weights[0] },
{ sym: "X₂", def: `Retained Earnings ÷ Total Assets (${fmtUSD(re)} ÷ ${fmtUSD(ta)})`, r: x2, w: m.weights[1] },
{ sym: "X₃", def: `EBIT ÷ Total Assets (${fmtUSD(ebit)} ÷ ${fmtUSD(ta)})`, r: x3, w: m.weights[2] },
{ sym: activeModel === "z" ? "X₄" : "X₄'", def: x4Def, r: x4Val, w: m.weights[3] },
{ sym: "X₅", def: activeModel === "zpp" ? "Excluded in 1995 Z'' Non-Manufacturing Model" : `Sales ÷ Total Assets (${fmtUSD(rev)} ÷ ${fmtUSD(ta)})`, r: activeModel === "zpp" ? NaN : x5, w: m.weights[4] },
];
const parts = rows.map((row) => (Number.isFinite(row.r) && row.w > 0 ? row.r * row.w : 0));
const hasNegOrZero = !valid || activeScore <= 0 || parts.some((p) => p < 0);
const tbody = byId("az-factor-tbody");
if (tbody) {
let html = "";
rows.forEach((row, i) => {
const excluded = activeModel === "zpp" && i === 4;
const wScore = excluded ? NaN : (valid ? row.r * row.w : NaN);
const shareTxt = excluded || hasNegOrZero || !Number.isFinite(wScore) ? "—" : ((wScore / activeScore) * 100).toFixed(1) + "%";
html += `<tr class="${excluded ? "opacity-60" : ""}">` +
`<td class="py-2 px-3 font-bold">${row.sym}</td>` +
`<td class="py-2 px-3 font-sans">${row.def}</td>` +
`<td class="py-2 px-3 text-right">${excluded ? "N/A" : (Number.isFinite(row.r) ? row.r.toFixed(3) : "—")}</td>` +
`<td class="py-2 px-3 text-right">${excluded ? "Excluded" : "× " + row.w.toFixed(row.w === 0.717 || row.w === 0.847 || row.w === 3.107 || row.w === 0.998 ? 3 : 2)}</td>` +
`<td class="py-2 px-3 text-right font-semibold">${excluded ? "—" : fmtSigned3(wScore)}</td>` +
`<td class="py-2 px-3 text-right">${shareTxt}</td>` +
`</tr>`;
});
const zLbl = zoneInfo(activeScore, activeModel).text.split(" (")[0];
html += `<tr class="bg-[#F5F2EB] font-bold">` +
`<td colspan="4" class="py-2.5 px-3 font-sans">${m.shortLabel} Total (${zLbl})</td>` +
`<td class="py-2.5 px-3 text-right">${fmtScore(activeScore)}</td>` +
`<td class="py-2.5 px-3 text-right">${hasNegOrZero ? "—" : "100.0%"}</td>` +
`</tr>`;
tbody.innerHTML = html;
}
setText("xl-b2", ca.toString());
setText("xl-b3", cl.toString());
setText("xl-b4", wc.toFixed(1).replace(/\.0$/, ""));
setText("xl-b5", ta.toString());
setText("xl-b6", re.toString());
setText("xl-b7", ebit.toString());
setText("xl-b8", mcap.toString());
setText("xl-b9", beq.toString());
setText("xl-b10", tl.toString());
setText("xl-b11", rev.toString());
setText("xl-b12", Number.isFinite(x1) ? x1.toFixed(3) : "—");
setText("xl-b13", Number.isFinite(x2) ? x2.toFixed(3) : "—");
setText("xl-b14", Number.isFinite(x3) ? x3.toFixed(3) : "—");
setText("xl-b15", Number.isFinite(x4) ? x4.toFixed(3) : "—");
setText("xl-b16", Number.isFinite(x4p) ? x4p.toFixed(3) : "—");
setText("xl-b17", Number.isFinite(x5) ? x5.toFixed(3) : "—");
setText("xl-b18", fmtScore(z));
setText("xl-b19", fmtScore(zp));
setText("xl-b20", fmtScore(zpp));
}
function buildExcelRows() {
return [
["Line Item", "Value / Formula", "Description"],
["Current Assets ($M)", num("az-ca"), "Balance Sheet"],
["Current Liabilities ($M)", num("az-cl"), "Balance Sheet"],
["Working Capital ($M)", "=B2-B3", "Current Assets minus Current Liabilities"],
["Total Assets ($M)", num("az-ta"), "Balance Sheet"],
["Retained Earnings ($M)", num("az-re"), "Balance Sheet"],
["EBIT ($M)", num("az-ebit"), "Income Statement (Operating Income)"],
["Market Cap ($M)", num("az-mcap"), "Diluted Shares x Share Price"],
["Book Equity ($M)", num("az-beq"), "Total Assets minus Total Liabilities"],
["Total Liabilities ($M)", num("az-tl"), "Balance Sheet"],
["Annual Sales / Revenue ($M)", num("az-rev"), "Income Statement"],
["X1 (WC / TA)", "=B4/B5", "Liquidity ratio"],
["X2 (RE / TA)", "=B6/B5", "Cumulative profitability"],
["X3 (EBIT / TA)", "=B7/B5", "Asset earning power"],
["X4 (Market Cap / TL)", "=B8/B10", "Market leverage (1968 Z)"],
["X4' (Book Equity / TL)", "=B9/B10", "Book leverage (Z' and Z'')"],
["X5 (Sales / TA)", "=B11/B5", "Asset turnover (Z and Z')"],
["Public Z-Score (1968)", "=1.2*B12+1.4*B13+3.3*B14+0.6*B15+1.0*B17", "Safe >2.99 | Grey 1.81-2.99 | Distress <1.81"],
["Private Z'-Score (1983)", "=0.717*B12+0.847*B13+3.107*B14+0.42*B16+0.998*B17", "Safe >2.90 | Grey 1.23-2.90 | Distress <1.23"],
["Non-Mfg Z''-Score (1995)", "=6.56*B12+3.26*B13+6.72*B14+1.05*B16", "Safe >2.60 | Grey 1.10-2.60 | Distress <1.10"],
];
}
function csvCell(v) {
const s = String(v);
if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
return s;
}
function init() {
if (!byId("az-ca")) return;
["az-ca", "az-cl", "az-ta", "az-re", "az-ebit", "az-mcap", "az-beq", "az-tl", "az-rev"].forEach((id) => {
const el = byId(id);
if (!el) return;
el.addEventListener("input", () => {
if (id === "az-beq") {
const syncBox = byId("az-beq-sync");
if (syncBox) syncBox.checked = false;
}
calculate();
});
});
const syncBox = byId("az-beq-sync");
if (syncBox) syncBox.addEventListener("change", calculate);
document.querySelectorAll("[data-altman-model]").forEach((btn) => {
btn.addEventListener("click", () => {
activeModel = btn.getAttribute("data-altman-model") || "z";
document.querySelectorAll("[data-altman-model]").forEach((b) => {
const on = b.getAttribute("data-altman-model") === activeModel;
b.className = on
? "px-3 py-1.5 bg-[#991B1B] text-white border border-[#991B1B] font-mono text-[11px] font-bold uppercase cursor-pointer"
: "px-3 py-1.5 bg-[#F5F2EB] hover:bg-[#EBE7DF] text-[#1C1917] border border-[#9E9890] font-mono text-[11px] font-bold uppercase cursor-pointer";
});
calculate();
});
});
document.querySelectorAll("[data-altman-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.getAttribute("data-altman-preset");
const p = PRESETS[key];
if (!p) return;
const map = { "az-ca": p.ca, "az-cl": p.cl, "az-ta": p.ta, "az-re": p.re, "az-ebit": p.ebit, "az-mcap": p.mcap, "az-beq": p.beq, "az-tl": p.tl, "az-rev": p.rev };
Object.keys(map).forEach((k) => {
const el = byId(k);
if (el) el.value = map[k];
});
const sb = byId("az-beq-sync");
if (sb) sb.checked = true;
if (key === "saas") {
const zppBtn = document.querySelector('[data-altman-model="zpp"]');
if (zppBtn) { zppBtn.click(); return; }
}
calculate();
});
});
const copyBtn = byId("az-copy-excel");
if (copyBtn) {
copyBtn.addEventListener("click", () => {
const tsv = buildExcelRows().slice(1).map((r) => r.join("\t")).join("\n");
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(tsv).then(() => {
const orig = copyBtn.textContent;
copyBtn.textContent = "Copied A2:C20!";
setTimeout(() => { copyBtn.textContent = orig; }, 1800);
});
}
});
}
const csvBtn = byId("az-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const csv = buildExcelRows().map((r) => r.map(csvCell).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-altman-z-score-template.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
});
}
calculate();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();