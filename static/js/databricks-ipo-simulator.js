(function () {
"use strict";
const SERIES_N_VAL_B = 236.0;
const FORGE_PRICE_REF = 311.02;
const PRESETS = {
base: { arr: 11.0, mult: 25.0, dil: 5.0, rowId: "dbx-row-base" },
snow: { arr: 11.0, mult: 15.1, dil: 5.0, rowId: "dbx-row-snow" },
hold: { arr: 11.0, mult: 29.5, dil: 5.0, rowId: "dbx-row-hold" },
hyper: { arr: 13.5, mult: 30.0, dil: 5.0, rowId: "dbx-row-hyper" },
pltr: { arr: 11.0, mult: 53.9, dil: 5.0, rowId: "dbx-row-pltr" }
};
function el(id) {
return document.getElementById(id);
}
function fmtSignedPct(val) {
if (!Number.isFinite(val)) return "—";
const clean = Math.abs(val) < 0.05 ? 0 : val;
const sign = clean >= 0 ? "+" : "";
return `${sign}${clean.toFixed(1)}%`;
}
function fmtUSD(val, decimals = 2) {
if (!Number.isFinite(val)) return "—";
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
minimumFractionDigits: decimals,
maximumFractionDigits: decimals
}).format(val);
}
function syncInput(numId, rangeId, source) {
const numEl = el(numId);
const rangeEl = el(rangeId);
if (!numEl || !rangeEl) return;
if (source === "range") {
numEl.value = rangeEl.value;
} else if (source === "num") {
rangeEl.value = numEl.value;
}
}
function highlightActiveRow(arrB, mult) {
const allIds = ["dbx-row-today-snow", "dbx-row-snow", "dbx-row-base", "dbx-row-hold", "dbx-row-hyper", "dbx-row-pltr"];
allIds.forEach((id) => {
const row = el(id);
if (row) {
row.classList.remove("bg-[#FEF3C7]/60", "font-semibold");
}
});
let matchId = null;
if (Math.abs(arrB - 8.0) < 0.05 && Math.abs(mult - 15.1) < 0.05) matchId = "dbx-row-today-snow";
else {
Object.keys(PRESETS).forEach((k) => {
const p = PRESETS[k];
if (Math.abs(arrB - p.arr) < 0.05 && Math.abs(mult - p.mult) < 0.05) matchId = p.rowId;
});
}
if (matchId && el(matchId)) {
el(matchId).classList.add("bg-[#FEF3C7]/60", "font-semibold");
}
}
function calculate() {
const arrB = Math.max(1.0, parseFloat(el("dbx-arr")?.value || "11.0") || 11.0);
const mult = Math.max(1.0, parseFloat(el("dbx-mult")?.value || "25.0") || 25.0);
const dilPct = Math.max(0.0, Math.min(15.0, parseFloat(el("dbx-dil")?.value || "5.0") || 0.0));
const entryPx = Math.max(1.0, parseFloat(el("dbx-entry-px")?.value || String(FORGE_PRICE_REF)) || FORGE_PRICE_REF);
const impliedValB = arrB * mult;
const valVsSeriesNPct = (impliedValB / SERIES_N_VAL_B - 1.0) * 100.0;
const preMoneyEquivB = impliedValB * (1.0 - dilPct / 100.0);
const impliedSharePx = FORGE_PRICE_REF * (preMoneyEquivB / SERIES_N_VAL_B);
const investorReturnPct = (impliedSharePx / entryPx - 1.0) * 100.0;
if (el("dbx-out-cap")) el("dbx-out-cap").textContent = `$${impliedValB.toFixed(1)}B`;
if (el("dbx-out-cap-delta")) {
el("dbx-out-cap-delta").textContent = `${fmtSignedPct(valVsSeriesNPct)} vs. $236B Series N`;
el("dbx-out-cap-delta").className = `font-mono text-[11px] tabular-nums mt-0.5 ${valVsSeriesNPct >= 0 ? "text-[#15803D]" : "text-[#991B1B]"}`;
}
if (el("dbx-out-premoney")) el("dbx-out-premoney").textContent = `$${preMoneyEquivB.toFixed(1)}B`;
if (el("dbx-out-premoney-sub")) el("dbx-out-premoney-sub").textContent = `After ${dilPct.toFixed(1)}% IPO primary dilution`;
if (el("dbx-out-px")) el("dbx-out-px").textContent = fmtUSD(impliedSharePx, 2);
if (el("dbx-out-px-delta")) {
el("dbx-out-px-delta").textContent = `${fmtSignedPct(investorReturnPct)} vs. ${fmtUSD(entryPx, 2)} entry`;
el("dbx-out-px-delta").className = `font-mono text-[11px] tabular-nums mt-0.5 ${investorReturnPct >= 0 ? "text-[#15803D]" : "text-[#991B1B]"}`;
}
if (el("dbx-out-mult")) el("dbx-out-mult").textContent = `${mult.toFixed(1)}× Run-Rate`;
const hdr = el("dbx-matrix-px-hdr");
if (hdr) hdr.textContent = `Implied Share Price (${dilPct.toFixed(1)}% Dil.)`;
const matrixRows = [
{ id: "dbx-row-today-snow", arr: 8.0, m: 15.1, d: 0.0, zeroDilNote: true },
{ id: "dbx-row-snow", arr: 11.0, m: 15.1, d: dilPct, zeroDilNote: false },
{ id: "dbx-row-base", arr: 11.0, m: 25.0, d: dilPct, zeroDilNote: false },
{ id: "dbx-row-hold", arr: 11.0, m: 29.5, d: dilPct, zeroDilNote: false },
{ id: "dbx-row-hyper", arr: 13.5, m: 30.0, d: dilPct, zeroDilNote: false },
{ id: "dbx-row-pltr", arr: 11.0, m: 53.9, d: dilPct, zeroDilNote: false }
];
matrixRows.forEach((r) => {
const tr = el(r.id);
if (!tr || !tr.cells || tr.cells.length < 6) return;
const cap = r.arr * r.m;
const vsN = (cap / SERIES_N_VAL_B - 1.0) * 100.0;
const pre = cap * (1.0 - r.d / 100.0);
const px = FORGE_PRICE_REF * (pre / SERIES_N_VAL_B);
const ret = (px / entryPx - 1.0) * 100.0;
tr.cells[3].textContent = `$${cap.toFixed(1)}B`;
tr.cells[4].textContent = fmtSignedPct(vsN);
tr.cells[4].className = `py-2.5 px-3 text-right ${vsN >= 0 ? "text-[#15803D]" : "text-[#991B1B]"}`;
tr.cells[5].textContent = r.zeroDilNote
? `${fmtUSD(px, 2)} (0% dil., ${fmtSignedPct(ret)})`
: `${fmtUSD(px, 2)} (${fmtSignedPct(ret)})`;
});
highlightActiveRow(arrB, mult);
}
function downloadCSV() {
const dilPct = Math.max(0.0, Math.min(15.0, parseFloat(el("dbx-dil")?.value || "5.0") || 0.0));
const entryPx = Math.max(1.0, parseFloat(el("dbx-entry-px")?.value || String(FORGE_PRICE_REF)) || FORGE_PRICE_REF);
const scenarios = [
["Today's Run-Rate @ Snowflake", 8.0, 15.1, 0.0],
["2027 Snowflake Compression (Bear)", 11.0, 15.1, dilPct],
["Base Case 2027 IPO (Default)", 11.0, 25.0, dilPct],
["Hold Series N Multiple", 11.0, 29.5, dilPct],
["Hypergrowth 2027", 13.5, 30.0, dilPct],
["Palantir AI Multiple (Bull)", 11.0, 53.9, dilPct]
];
const headers = [
"Scenario", "Run_Rate_B_USD", "Multiple_x", "Dilution_Pct",
"Implied_IPO_Cap_B_USD", "Vs_Series_N_236B_Pct", "Pre_Money_B_USD",
"Implied_Share_Price_USD", "Return_Vs_Entry_Pct"
];
const lines = [headers.join(",")];
scenarios.forEach(([name, arrB, mult, d]) => {
const cap = arrB * mult;
const vsN = (cap / SERIES_N_VAL_B - 1.0) * 100.0;
const pre = cap * (1.0 - d / 100.0);
const px = FORGE_PRICE_REF * (pre / SERIES_N_VAL_B);
const ret = (px / entryPx - 1.0) * 100.0;
lines.push([
`"${name}"`, arrB.toFixed(1), mult.toFixed(1), d.toFixed(1),
cap.toFixed(1), vsN.toFixed(1), pre.toFixed(2), px.toFixed(2), ret.toFixed(1)
].join(","));
});
const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-databricks-ipo-2027-simulator.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
}
function init() {
const bindings = [
["dbx-arr", "dbx-arr-range"],
["dbx-mult", "dbx-mult-range"]
];
bindings.forEach(([numId, rangeId]) => {
const numEl = el(numId);
const rangeEl = el(rangeId);
if (numEl) {
numEl.addEventListener("input", () => { syncInput(numId, rangeId, "num"); calculate(); });
}
if (rangeEl) {
rangeEl.addEventListener("input", () => { syncInput(numId, rangeId, "range"); calculate(); });
}
});
["dbx-dil", "dbx-entry-px"].forEach((id) => {
const node = el(id);
if (node) node.addEventListener("input", calculate);
});
document.querySelectorAll("[data-dbx-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.getAttribute("data-dbx-preset");
const p = PRESETS[key];
if (!p) return;
if (el("dbx-arr")) el("dbx-arr").value = p.arr.toFixed(1);
if (el("dbx-arr-range")) el("dbx-arr-range").value = p.arr.toFixed(1);
if (el("dbx-mult")) el("dbx-mult").value = p.mult.toFixed(1);
if (el("dbx-mult-range")) el("dbx-mult-range").value = p.mult.toFixed(1);
if (el("dbx-dil")) el("dbx-dil").value = p.dil.toFixed(1);
calculate();
});
});
const forgeBtn = el("dbx-anchor-forge");
if (forgeBtn) {
forgeBtn.addEventListener("click", () => {
if (el("dbx-entry-px")) el("dbx-entry-px").value = "311.02";
calculate();
});
}
const capBtn = el("dbx-anchor-caplight");
if (capBtn) {
capBtn.addEventListener("click", () => {
if (el("dbx-entry-px")) el("dbx-entry-px").value = "243.07";
calculate();
});
}
const csvBtn = el("dbx-download-csv");
if (csvBtn) csvBtn.addEventListener("click", downloadCSV);
calculate();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();