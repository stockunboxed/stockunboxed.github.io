(function () {
"use strict";
function byId(id) {
return document.getElementById(id);
}
function setText(id, txt) {
const node = byId(id);
if (node) node.textContent = txt;
}
function numVal(id, fallback) {
const v = parseFloat(byId(id)?.value);
return Number.isFinite(v) ? v : fallback;
}
function fmtSignedBps(bps) {
if (!Number.isFinite(bps)) return "—";
const r = Math.round(bps);
if (r === 0) return "0 bps";
return r > 0 ? `+${r} bps` : `${r} bps`;
}
function fmtSignedPct(val, dec) {
if (!Number.isFinite(val)) return "—";
const clean = Math.abs(val) < 0.5 * Math.pow(10, -dec) ? 0 : val;
if (clean === 0) return `${(0).toFixed(dec)}%`;
return clean > 0 ? `+${clean.toFixed(dec)}%` : `${clean.toFixed(dec)}%`;
}
function fmtPct(val, dec) {
if (!Number.isFinite(val)) return "—";
const clean = Math.abs(val) < 0.5 * Math.pow(10, -dec) ? 0 : val;
return `${clean.toFixed(dec)}%`;
}
const PRESETS = {
actual: { y3m: 4.46, y2y: 4.85, y10y: 5.04, tips10: 2.87, pe: 16.9 },
cut: { y3m: 3.25, y2y: 3.50, y10y: 4.10, tips10: 1.90, pe: 18.0 },
inverted: { y3m: 5.35, y2y: 5.20, y10y: 4.75, tips10: 2.25, pe: 21.5 },
};
function resetBase(key) {
const p = PRESETS[key] || PRESETS.actual;
if (byId("md-3m")) byId("md-3m").value = p.y3m.toFixed(2);
if (byId("md-2y")) byId("md-2y").value = p.y2y.toFixed(2);
if (byId("md-10y")) byId("md-10y").value = p.y10y.toFixed(2);
if (byId("md-tips10")) byId("md-tips10").value = p.tips10.toFixed(2);
if (byId("md-pe")) byId("md-pe").value = p.pe.toFixed(1);
}
function setBar(barId, valId, val) {
const bar = byId(barId);
const pctWidth = Number.isFinite(val) ? Math.max(0, Math.min(100, (val / 7.5) * 100)) : 0;
if (bar) bar.style.width = pctWidth.toFixed(1) + "%";
setText(valId, fmtPct(val, 2));
}
function calculate() {
const y3m = numVal("md-3m", 4.46);
const y2y = numVal("md-2y", 4.85);
const y10y = numVal("md-10y", 5.04);
const tips10 = numVal("md-tips10", 2.87);
const pe = numVal("md-pe", 16.9);
const spread2s10sPct = y10y - y2y;
const spread2s10sBps = spread2s10sPct * 100;
const spread3m10yPct = y10y - y3m;
const spread3m10yBps = spread3m10yPct * 100;
const breakeven10 = y10y - tips10;
const ey = pe > 0 ? 100 / pe : NaN;
const erpPct = Number.isFinite(ey) ? ey - y10y : NaN;
const erpBps = Number.isFinite(erpPct) ? erpPct * 100 : NaN;
const slope2s10sLabel = spread2s10sBps < 0
? "Inverted — Recession Watch"
: (spread2s10sBps < 35 ? "Flat / Mild Steep" : "Normal Steep Curve");
const slope3m10yLabel = spread3m10yBps < 0
? "Inverted — Recession Watch"
: (spread3m10yBps < 40 ? "Flat Positive Slope" : "Normal Positive Slope");
const erpLabel = !Number.isFinite(erpBps)
? "Requires positive P/E"
: (erpBps < 0 ? "Negative ERP" : (erpBps < 100 ? "Tight < +100 bps" : "Healthy > +100 bps"));
setText("md-kpi-2s10s", fmtSignedBps(spread2s10sBps));
setText("md-kpi-2s10s-sub", `${fmtSignedPct(spread2s10sPct, 2)} • ${slope2s10sLabel}`);
const kpi2s10s = byId("md-kpi-2s10s");
if (kpi2s10s) {
kpi2s10s.className = "font-mono text-[24px] font-bold tabular-nums mt-0.5 " +
(spread2s10sBps < 0 ? "text-[#991B1B]" : "text-[#15803D]");
}
setText("md-kpi-3m10y", fmtSignedBps(spread3m10yBps));
setText("md-kpi-3m10y-sub", `${fmtSignedPct(spread3m10yPct, 2)} • ${slope3m10yLabel}`);
const kpi3m10y = byId("md-kpi-3m10y");
if (kpi3m10y) {
kpi3m10y.className = "font-mono text-[24px] font-bold tabular-nums mt-0.5 " +
(spread3m10yBps < 0 ? "text-[#991B1B]" : "text-[#15803D]");
}
setText("md-kpi-be", fmtPct(breakeven10, 2));
setText("md-kpi-be-sub", `${fmtPct(y10y, 2)} Nominal − ${fmtPct(tips10, 2)} TIPS Real Yield`);
setText("md-kpi-erp", fmtSignedBps(erpBps));
setText("md-kpi-erp-sub", Number.isFinite(ey) ? `${fmtPct(ey, 2)} Fwd Earnings Yield − ${fmtPct(y10y, 2)} 10Y • ${erpLabel}` : "Requires positive P/E");
const kpiErp = byId("md-kpi-erp");
if (kpiErp) {
kpiErp.className = "font-mono text-[24px] font-bold tabular-nums mt-0.5 " +
(!Number.isFinite(erpBps) ? "text-[#1C1917]" : (erpBps < 0 ? "text-[#991B1B]" : (erpBps < 100 ? "text-[#92400E]" : "text-[#15803D]")));
}
setBar("md-bar-3m", "md-bar-val-3m", y3m);
setBar("md-bar-2y", "md-bar-val-2y", y2y);
setBar("md-bar-10y", "md-bar-val-10y", y10y);
setBar("md-bar-ey", "md-bar-val-ey", ey);
return { y3m, y2y, y10y, tips10, pe, spread2s10sBps, spread3m10yBps, breakeven10, ey, erpBps };
}
const TREASURY_CURVE = [
["1-Month", "4.35%", "3.72%", "+63 bps", "—"],
["3-Month", "4.46%", "3.69%", "+77 bps", "—"],
["6-Month", "4.66%", "3.59%", "+107 bps", "—"],
["1-Year", "4.77%", "3.50%", "+127 bps", "—"],
["2-Year", "4.85%", "3.47%", "+138 bps", "—"],
["5-Year", "4.86%", "3.70%", "+116 bps", "2.70% Real / 2.16% BE"],
["7-Year", "4.93%", "3.91%", "+102 bps", "2.77% Real / 2.16% BE"],
["10-Year", "5.04%", "4.15%", "+89 bps", "2.87% Real / 2.17% BE"],
["20-Year", "5.46%", "4.75%", "+71 bps", "3.13% Real / 2.33% BE"],
["30-Year", "5.43%", "4.79%", "+64 bps", "3.27% Real / 2.16% BE"],
];
function init() {
["md-3m", "md-2y", "md-10y", "md-tips10", "md-pe"].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-md-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
resetBase(btn.getAttribute("data-md-preset"));
calculate();
});
});
const csvBtn = byId("md-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const r = calculate();
const rows = [
["Section", "Metric", "Value_or_12_24_2026", "1Yr_Ago_12_24_2025", "YoY_or_Notes"],
["Live Calculator", "3M T-Bill Yield (%)", fmtPct(r.y3m, 2), "3.69%", "User Input"],
["Live Calculator", "2Y Treasury Yield (%)", fmtPct(r.y2y, 2), "3.47%", "User Input"],
["Live Calculator", "10Y Treasury Yield (%)", fmtPct(r.y10y, 2), "4.15%", "User Input"],
["Live Calculator", "10Y TIPS Real Yield (%)", fmtPct(r.tips10, 2), "—", "User Input"],
["Live Calculator", "S&P 500 Forward P/E", Number.isFinite(r.pe) && r.pe > 0 ? r.pe.toFixed(1) + "x" : "—", "—", "FactSet Dec 18 2026: 16.9x"],
["Live Output", "2s10s Yield Curve Spread", fmtSignedBps(r.spread2s10sBps), "—", "10Y - 2Y"],
["Live Output", "3m10y Recession Spread", fmtSignedBps(r.spread3m10yBps), "—", "10Y - 3M"],
["Live Output", "10Y Breakeven Inflation", fmtPct(r.breakeven10, 2), "—", "10Y Nominal - 10Y TIPS"],
["Live Output", "S&P 500 Forward Earnings Yield", fmtPct(r.ey, 2), "—", "1 / Fwd P/E"],
["Live Output", "Implied Equity Risk Premium (ERP)", fmtSignedBps(r.erpBps), "—", "Fwd EY - 10Y Yield"],
...TREASURY_CURVE.map((row) => ["Treasury Curve (12/24/2026)", row[0], row[1], row[2], `${row[3]} | ${row[4]}`]),
];
const csv = rows.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-us-macro-yield-curve.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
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