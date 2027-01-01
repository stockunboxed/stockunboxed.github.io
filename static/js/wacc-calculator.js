(function () {
"use strict";
const SPREADS = [
[8.5, "AAA", 0.55],
[6.5, "AA", 0.7],
[5.5, "A+", 0.85],
[4.25, "A", 1.0],
[3.0, "A-", 1.18],
[2.5, "BBB", 1.55],
[2.25, "BB+", 2.1],
[2.0, "BB", 2.6],
[1.75, "B+", 3.4],
[1.5, "B", 4.2],
[1.25, "B-", 5.2],
[0.8, "CCC", 7.8],
[0.65, "CC", 10.5],
[0.2, "C", 13.5],
[-1e9, "D", 16.5],
];
const BASE = {
mktCap: 100000,
bookDebt: 20000,
intExp: 1050,
maturity: 7,
ebit: 8500,
rf: 5.06,
erp: 4.5,
beta: 1.1,
tax: 21.0,
rdMode: "synthetic",
manualRd: 5.76,
useMv: true,
};
const PRESETS = {
ig: { ...BASE },
lev: {
mktCap: 40000,
bookDebt: 45000,
intExp: 2925,
maturity: 6,
ebit: 6200,
rf: 5.06,
erp: 4.5,
beta: 1.35,
tax: 21.0,
rdMode: "synthetic",
manualRd: 7.66,
useMv: true,
},
tech: {
mktCap: 500000,
bookDebt: 25000,
intExp: 1100,
maturity: 8,
ebit: 42000,
rf: 5.06,
erp: 4.5,
beta: 1.25,
tax: 17.5,
rdMode: "synthetic",
manualRd: 5.61,
useMv: true,
},
};
function byId(id) {
return document.getElementById(id);
}
function cleanZero(v, dec) {
const eps = 0.5 * Math.pow(10, -dec);
return Math.abs(v) < eps ? 0 : v;
}
function fmtPct(v, dec) {
const d = typeof dec === "number" ? dec : 2;
if (!Number.isFinite(v)) return "—";
return cleanZero(v, d).toFixed(d) + "%";
}
function fmtUSD_M(v, dec) {
const d = typeof dec === "number" ? dec : 0;
if (!Number.isFinite(v)) return "—";
const c = cleanZero(v, d);
const abs = Math.abs(c).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
return (c < 0 ? "-$" : "$") + abs + "M";
}
function setText(id, txt) {
const el = byId(id);
if (el) el.textContent = txt;
}
function getRating(icr) {
for (let i = 0; i < SPREADS.length; i++) {
if (icr >= SPREADS[i][0]) return { rating: SPREADS[i][1], spread: SPREADS[i][2] };
}
return { rating: "D", spread: 16.5 };
}
function numVal(id, fallback, min, max) {
const el = byId(id);
if (!el) return fallback;
let n = parseFloat(el.value);
if (!Number.isFinite(n)) n = fallback;
if (typeof min === "number") n = Math.max(min, n);
if (typeof max === "number") n = Math.min(max, n);
return n;
}
function resetBase() {
if (byId("wc-mkt-cap")) byId("wc-mkt-cap").value = BASE.mktCap;
if (byId("wc-book-debt")) byId("wc-book-debt").value = BASE.bookDebt;
if (byId("wc-int-exp")) byId("wc-int-exp").value = BASE.intExp;
if (byId("wc-maturity")) byId("wc-maturity").value = BASE.maturity;
if (byId("wc-ebit")) byId("wc-ebit").value = BASE.ebit;
if (byId("wc-rf")) byId("wc-rf").value = BASE.rf.toFixed(2);
if (byId("wc-erp")) byId("wc-erp").value = BASE.erp.toFixed(2);
if (byId("wc-beta")) byId("wc-beta").value = BASE.beta.toFixed(2);
if (byId("wc-tax")) byId("wc-tax").value = BASE.tax.toFixed(1);
if (byId("wc-rd-mode")) byId("wc-rd-mode").value = BASE.rdMode;
if (byId("wc-manual-rd")) byId("wc-manual-rd").value = BASE.manualRd.toFixed(2);
if (byId("wc-use-mv")) byId("wc-use-mv").checked = BASE.useMv;
}
function readInputs() {
return {
mktCap: numVal("wc-mkt-cap", BASE.mktCap, 0, 100000000),
bookDebt: numVal("wc-book-debt", BASE.bookDebt, 0, 100000000),
intExp: numVal("wc-int-exp", BASE.intExp, 0, 10000000),
maturity: numVal("wc-maturity", BASE.maturity, 0, 50),
ebit: numVal("wc-ebit", BASE.ebit, -10000000, 100000000),
rf: numVal("wc-rf", BASE.rf, 0, 20),
erp: numVal("wc-erp", BASE.erp, 0, 20),
beta: numVal("wc-beta", BASE.beta, -5, 10),
tax: numVal("wc-tax", BASE.tax, 0, 60),
rdMode: (byId("wc-rd-mode") && byId("wc-rd-mode").value) || BASE.rdMode,
manualRd: numVal("wc-manual-rd", BASE.manualRd, 0, 40),
useMv: Boolean(byId("wc-use-mv") && byId("wc-use-mv").checked),
};
}
function compute(p) {
const t = p.tax / 100;
const icr = p.intExp <= 0 ? 99.0 : p.ebit / p.intExp;
const syn = getRating(icr);
let rdPct = p.rf + syn.spread;
if (p.rdMode === "effective") {
rdPct = p.bookDebt > 0 ? (p.intExp / p.bookDebt) * 100 : p.rf;
} else if (p.rdMode === "ytm") {
rdPct = p.manualRd;
}
const rd = rdPct / 100;
const rdAfter = rd * (1 - t);
let mvDebt = 0;
if (p.bookDebt <= 0) {
mvDebt = 0;
} else if (rd > 0 && p.maturity > 0) {
mvDebt = (p.intExp * (1 - Math.pow(1 + rd, -p.maturity))) / rd + p.bookDebt / Math.pow(1 + rd, p.maturity);
} else {
mvDebt = p.bookDebt;
}
const dUsed = p.useMv ? mvDebt : p.bookDebt;
const v = p.mktCap + dUsed;
const we = v > 0 ? p.mktCap / v : NaN;
const wd = v > 0 ? dUsed / v : NaN;
const ke = (p.rf + p.beta * p.erp) / 100;
const wEq = Number.isFinite(we) ? we * ke : NaN;
const wDebt = Number.isFinite(wd) ? wd * rdAfter : NaN;
const wacc = Number.isFinite(wEq) && Number.isFinite(wDebt) ? wEq + wDebt : NaN;
const betaU = p.mktCap > 0 ? p.beta / (1 + (1 - t) * (dUsed / p.mktCap)) : NaN;
const ku = Number.isFinite(betaU) ? (p.rf + betaU * p.erp) / 100 : NaN;
const taxShield = p.intExp * t;
const sweep = [];
let bestIdx = -1;
let bestWacc = Infinity;
[0, 10, 20, 30, 40, 50, 60].forEach((dp, idx) => {
const wdS = dp / 100;
const weS = 1 - wdS;
const bLS = Number.isFinite(betaU) ? betaU * (1 + (1 - t) * (wdS / weS)) : NaN;
const keS = Number.isFinite(bLS) ? (p.rf + bLS * p.erp) / 100 : NaN;
let rdS = (p.rf + 0.55) / 100;
let ratS = "AAA";
if (wdS > 0 && v > 0) {
for (let k = 0; k < 4; k++) {
const intS = v * wdS * rdS;
const icrS = intS > 0 ? p.ebit / intS : 99.0;
const rObj = getRating(icrS);
ratS = rObj.rating;
rdS = (p.rf + rObj.spread) / 100;
}
}
const intS = v * wdS * rdS;
const effT = intS <= p.ebit ? t : intS > 0 ? (t * Math.max(0, p.ebit)) / intS : 0;
const rdAtS = rdS * (1 - effT);
const waccS = Number.isFinite(keS) ? weS * keS + wdS * rdAtS : NaN;
if (Number.isFinite(waccS) && waccS < bestWacc) {
bestWacc = waccS;
bestIdx = idx;
}
sweep.push({ dp, ratS, bLS, keS, rdS, rdAtS, waccS });
});
return {
p, t, icr, syn, rdPct, rd, rdAfter, mvDebt, dUsed, v, we, wd, ke, wEq, wDebt, wacc, betaU, ku, taxShield, sweep, bestIdx,
};
}
function calculate() {
const p = readInputs();
const mWrap = byId("wc-manual-rd-wrap");
if (mWrap) mWrap.classList.toggle("hidden", p.rdMode !== "ytm");
const r = compute(p);
const optRow = r.bestIdx >= 0 ? r.sweep[r.bestIdx] : null;
setText("wc-mv-label", p.useMv ? "Market Value of Debt (PV)" : "Book Value of Debt");
setText("wc-basis-badge", p.useMv ? "100% Market Value" : "Market Equity / Book Debt");
setText("wc-res-wacc", fmtPct(r.wacc * 100, 2));
setText(
"wc-res-wacc-sub",
`Equity ${fmtPct(r.wEq * 100, 2)} + After-Tax Debt ${fmtPct(r.wDebt * 100, 2)} • Unlevered Ku ${fmtPct(r.ku * 100, 2)}`
);
setText("wc-res-rd-at", fmtPct(r.rdAfter * 100, 2));
setText(
"wc-res-rd-sub",
p.rdMode === "synthetic"
? `Pre-Tax ${fmtPct(r.rdPct, 2)} • ${r.syn.rating} Rating (${p.intExp <= 0 ? "No Interest" : r.icr.toFixed(2) + "× ICR"}) • ${fmtUSD_M(r.taxShield, 1)} Tax Shield`
: `Pre-Tax ${fmtPct(r.rdPct, 2)} (${p.rdMode === "ytm" ? "Bond YTM" : "Eff. Book"}) • ${fmtUSD_M(r.taxShield, 1)} Tax Shield`
);
setText("wc-res-ke", fmtPct(r.ke * 100, 2));
setText(
"wc-res-ke-sub",
`${p.rf.toFixed(2)}% Rf + ${p.beta.toFixed(2)} × ${p.erp.toFixed(2)}% ERP • Unlevered Beta ${Number.isFinite(r.betaU) ? r.betaU.toFixed(2) : "—"}`
);
setText("wc-res-mv-debt", fmtUSD_M(r.dUsed, 0));
setText(
"wc-res-mv-sub",
`${fmtPct(r.wd * 100, 1)} Debt / ${fmtPct(r.we * 100, 1)} Equity • ${optRow ? `Optimal D/V ${optRow.dp}% @ ${fmtPct(optRow.waccS * 100, 2)}` : "Optimal D/V —"}`
);
const eqW = Number.isFinite(r.we) ? Math.min(100, Math.max(0, r.we * 100)) : 0;
const dW = Number.isFinite(r.wd) ? Math.min(100, Math.max(0, r.wd * 100)) : 0;
if (byId("wc-bar-eq")) byId("wc-bar-eq").style.width = eqW.toFixed(1) + "%";
if (byId("wc-bar-debt")) byId("wc-bar-debt").style.width = dW.toFixed(1) + "%";
setText("wc-leg-eq", `Equity Weight: ${fmtPct(eqW, 1)} (WACC Contrib: ${fmtPct(r.wEq * 100, 2)})`);
setText("wc-leg-debt", `Debt Weight: ${fmtPct(dW, 1)} (WACC Contrib: ${fmtPct(r.wDebt * 100, 2)})`);
const tbody = byId("wc-sweep-body");
if (tbody) {
tbody.innerHTML = r.sweep
.map((row, idx) => {
const isOpt = r.bestIdx >= 0 && idx === r.bestIdx;
return `<tr class="${isOpt ? "bg-[#F0FDF4]" : ""}">
<td class="py-2 px-3 font-mono font-bold text-[#1C1917]">${row.dp}%${isOpt ? ' <span class="ml-1 inline-block px-1.5 py-0.5 text-[10px] uppercase bg-[#DCFCE7] text-[#15803D] border border-[#15803D]/30">Optimal</span>' : ""}</td>
<td class="py-2 px-3 text-center font-mono font-semibold">${row.ratS}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${Number.isFinite(row.bLS) ? row.bLS.toFixed(2) : "—"}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtPct(row.keS * 100, 2)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtPct(row.rdS * 100, 2)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtPct(row.rdAtS * 100, 2)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums font-bold ${isOpt ? "text-[#15803D]" : "text-[#1C1917]"}">${fmtPct(row.waccS * 100, 2)}</td>
</tr>`;
})
.join("");
}
return r;
}
function copyExcel() {
const r = calculate();
const p = r.p;
const tsv = [
["WACC Input / Output", "Value", "Formula / Unit"],
["Market Value of Equity", p.mktCap, "$M"],
["Book Value of Total Debt", p.bookDebt, "$M"],
["Annual Interest Expense", p.intExp, "$M"],
["Average Debt Maturity", p.maturity, "Years"],
["Risk-Free Rate (Rf)", (p.rf / 100).toFixed(4), "10Y US Treasury"],
["Equity Risk Premium (ERP)", (p.erp / 100).toFixed(4), "US ERP"],
["Levered Equity Beta", p.beta.toFixed(2), "Beta"],
["Pre-Tax Cost of Debt (Rd)", (r.rdPct / 100).toFixed(4), "Current Rd"],
["Marginal Tax Rate (T)", (p.tax / 100).toFixed(4), "Statutory"],
["--- Computed WACC & Cost of Debt ---", "Value", "Description"],
["Cost of Equity (Ke)", "=B6+B8*B7", "CAPM"],
["After-Tax Cost of Debt", "=B9*(1-B10)", "Rd x (1 - T)"],
p.useMv
? ["Market Value of Debt (PV)", "=IF(B3=0,0,IF(B9=0,B3,PV(B9,B5,-B4,-B3)))", "$M"]
: ["Book Value of Debt", "=B3", "$M"],
["Total Capital (V)", "=B2+B14", "$M"],
["Equity Weight (E/V)", "=B2/B15", "%"],
["Debt Weight (D/V)", "=B14/B15", "%"],
["Weighted Cost of Equity", "=B16*B12", "%"],
["Weighted After-Tax Debt", "=B17*B13", "%"],
["WACC", "=B18+B19", "Final WACC"],
["Unlevered Beta (Hamada)", "=B8/(1+(1-B10)*(B14/B2))", "Asset Beta"],
["Unlevered Cost of Capital (Ku)", "=B6+B21*B7", "All-Equity"],
["Annual Interest Tax Shield", "=B4*B10", "$M / yr"],
]
.map((row) => row.join("\t"))
.join("\n");
const btn = byId("wc-copy-excel");
const done = () => {
if (!btn) return;
const orig = btn.textContent;
btn.textContent = "Copied! Paste into A1";
setTimeout(() => { btn.textContent = orig; }, 2200);
};
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(tsv).then(done).catch(() => done());
} else {
const ta = document.createElement("textarea");
ta.value = tsv;
document.body.appendChild(ta);
ta.select();
document.execCommand("copy");
document.body.removeChild(ta);
done();
}
}
function exportCSV() {
const r = calculate();
const out = [
["Debt / Capital %", "Synthetic Rating", "Levered Beta", "Cost of Equity", "Pre-Tax Rd", "After-Tax Rd", "WACC"],
];
r.sweep.forEach((row) => {
out.push([
row.dp + "%",
row.ratS,
Number.isFinite(row.bLS) ? row.bLS.toFixed(2) : "—",
fmtPct(row.keS * 100, 2),
fmtPct(row.rdS * 100, 2),
fmtPct(row.rdAtS * 100, 2),
fmtPct(row.waccS * 100, 2),
]);
});
const csv = out.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-wacc-optimal-capital-structure.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function init() {
[
"wc-mkt-cap", "wc-book-debt", "wc-int-exp", "wc-maturity", "wc-ebit",
"wc-rf", "wc-erp", "wc-beta", "wc-tax", "wc-rd-mode", "wc-manual-rd", "wc-use-mv",
].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-wc-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const p = PRESETS[btn.getAttribute("data-wc-preset")];
if (!p) return;
resetBase();
if (byId("wc-mkt-cap")) byId("wc-mkt-cap").value = p.mktCap;
if (byId("wc-book-debt")) byId("wc-book-debt").value = p.bookDebt;
if (byId("wc-int-exp")) byId("wc-int-exp").value = p.intExp;
if (byId("wc-maturity")) byId("wc-maturity").value = p.maturity;
if (byId("wc-ebit")) byId("wc-ebit").value = p.ebit;
if (byId("wc-rf")) byId("wc-rf").value = p.rf.toFixed(2);
if (byId("wc-erp")) byId("wc-erp").value = p.erp.toFixed(2);
if (byId("wc-beta")) byId("wc-beta").value = p.beta.toFixed(2);
if (byId("wc-tax")) byId("wc-tax").value = p.tax.toFixed(1);
if (byId("wc-rd-mode")) byId("wc-rd-mode").value = p.rdMode;
if (byId("wc-manual-rd")) byId("wc-manual-rd").value = p.manualRd.toFixed(2);
if (byId("wc-use-mv")) byId("wc-use-mv").checked = p.useMv;
calculate();
});
});
const copyBtn = byId("wc-copy-excel");
if (copyBtn) copyBtn.addEventListener("click", copyExcel);
const csvBtn = byId("wc-csv-btn");
if (csvBtn) csvBtn.addEventListener("click", exportCSV);
calculate();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();