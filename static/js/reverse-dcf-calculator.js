(function () {
"use strict";
const BASE = {
price: 150.0,
shares: 100.0,
debt: 2000,
cash: 1000,
fcf0: 600,
wacc: 9.0,
tg: 3.0,
horizon: 10,
userG: 10.0,
};
const PRESETS = {
quality: { price: 150.0, shares: 100.0, debt: 2000, cash: 1000, fcf0: 600, wacc: 9.0, tg: 3.0, horizon: 10, userG: 10.0 },
ai: { price: 220.0, shares: 100.0, debt: 1000, cash: 3000, fcf0: 400, wacc: 10.0, tg: 3.5, horizon: 10, userG: 16.0 },
bluechip: { price: 110.0, shares: 100.0, debt: 2000, cash: 1000, fcf0: 600, wacc: 8.5, tg: 2.5, horizon: 10, userG: 5.0 },
deepval: { price: 45.0, shares: 100.0, debt: 1500, cash: 1000, fcf0: 600, wacc: 10.0, tg: 2.0, horizon: 10, userG: 0.0 },
};
function byId(id) {
return document.getElementById(id);
}
function num(id, fallback) {
const el = byId(id);
const v = el ? parseFloat(el.value) : NaN;
return Number.isFinite(v) ? v : fallback;
}
function setText(id, val) {
const el = byId(id);
if (el) el.textContent = val;
}
function fmtM(v, dec = 0) {
if (!Number.isFinite(v)) return "—";
const abs = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
return (v < 0 ? "-$" : "$") + abs + "M";
}
function fmtSignedM(v, dec = 0) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.05 ? 0 : v;
const abs = Math.abs(clean).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
if (clean > 0) return "+$" + abs + "M";
if (clean < 0) return "-$" + abs + "M";
return "$0M";
}
function fmtSignedPct(v, dec = 1) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.05 ? 0 : v;
if (clean > 0) return "+" + clean.toFixed(dec) + "%";
if (clean < 0) return clean.toFixed(dec) + "%";
return "0.0%";
}
function fmtUSD(v) {
if (!Number.isFinite(v)) return "—";
return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function evAtGrowth(fcf0, g, wacc, tg, N) {
let pvExplicit = 0;
let fcfT = fcf0;
const rows = [];
for (let t = 1; t <= N; t++) {
fcfT = fcf0 * Math.pow(1 + g, t);
const pvT = fcfT / Math.pow(1 + wacc, t);
pvExplicit += pvT;
rows.push({ year: t, fcf: fcfT, pv: pvT });
}
const tv = fcfT * (1 + tg) / (wacc - tg);
const pvTV = tv / Math.pow(1 + wacc, N);
return { ev: pvExplicit + pvTV, pvExplicit, pvTV, fcfN: fcfT, tv, rows };
}
function solveImpliedGrowth(targetEV, fcf0, wacc, tg, N) {
if (targetEV <= 0 || fcf0 <= 0) {
return { g: null, reason: "Positive FCF₀ & Enterprise Value required" };
}
if (wacc <= tg) {
return { g: null, reason: "WACC must exceed Terminal Growth Rate" };
}
const lo = -0.60;
const hi = 2.00;
const evLo = evAtGrowth(fcf0, lo, wacc, tg, N).ev;
const evHi = evAtGrowth(fcf0, hi, wacc, tg, N).ev;
if (targetEV < evLo || targetEV > evHi) {
return { g: null, reason: "Implied growth out of -60% to +200% range" };
}
let a = lo;
let b = hi;
for (let i = 0; i < 90; i++) {
const mid = (a + b) / 2;
const evMid = evAtGrowth(fcf0, mid, wacc, tg, N).ev;
if (evMid < targetEV) a = mid;
else b = mid;
}
return { g: (a + b) / 2, reason: null };
}
function syncPair(numId, rangeId) {
const nEl = byId(numId);
const rEl = byId(rangeId);
if (!nEl || !rEl) return;
nEl.addEventListener("input", () => {
rEl.value = nEl.value;
calculate();
});
rEl.addEventListener("input", () => {
nEl.value = rEl.value;
calculate();
});
}
function setPair(numId, rangeId, val) {
const nEl = byId(numId);
const rEl = byId(rangeId);
if (nEl) nEl.value = val;
if (rEl) rEl.value = val;
}
function calculate() {
const price = Math.max(0, num("rdcf-price", BASE.price));
const shares = Math.max(0, num("rdcf-shares", BASE.shares));
const debt = Math.max(0, num("rdcf-debt", BASE.debt));
const cash = Math.max(0, num("rdcf-cash", BASE.cash));
const fcf0 = num("rdcf-fcf0", BASE.fcf0);
const waccPct = num("rdcf-wacc", BASE.wacc);
const tgPct = num("rdcf-tg", BASE.tg);
const horizonEl = byId("rdcf-horizon");
const N = horizonEl && horizonEl.value === "5" ? 5 : 10;
const userGPct = num("rdcf-user-g", BASE.userG);
const wacc = waccPct / 100;
const tg = tgPct / 100;
const userG = userGPct / 100;
const mcap = price * shares;
const netDebt = debt - cash;
const targetEV = mcap + netDebt;
setText("rdcf-ev-pill", `MCap ${fmtM(mcap)} • Net Debt ${fmtSignedM(netDebt)} • Target EV ${fmtM(targetEV)}`);
const evFcf = fcf0 > 0 && targetEV > 0 ? targetEV / fcf0 : NaN;
const evYield = fcf0 > 0 && targetEV > 0 ? (fcf0 / targetEV) * 100 : NaN;
const eqYield = fcf0 > 0 && mcap > 0 ? (fcf0 / mcap) * 100 : NaN;
setText("rdcf-fcf-pill", `${Number.isFinite(evFcf) ? evFcf.toFixed(1) + "×" : "—"} EV/FCF • ${Number.isFinite(evYield) ? evYield.toFixed(2) + "%" : "—"} EV FCF Yield`);
setText("rdcf-kpi-mult", Number.isFinite(evFcf) ? evFcf.toFixed(1) + "×" : "—");
setText("rdcf-kpi-mult-sub", `${Number.isFinite(evYield) ? evYield.toFixed(2) + "%" : "—"} EV FCF Yield • ${Number.isFinite(eqYield) ? eqYield.toFixed(2) + "%" : "—"} Equity FCF Yield`);
const solved = solveImpliedGrowth(targetEV, fcf0, wacc, tg, N);
const warnEl = byId("rdcf-warn-banner");
if (warnEl) {
if (solved.reason) {
warnEl.classList.remove("hidden");
setText("rdcf-warn-text", solved.reason);
} else {
warnEl.classList.add("hidden");
}
}
setText("rdcf-kpi-cagr-lbl", `Market-Implied ${N}Y FCF CAGR (g*)`);
setText("rdcf-kpi-yrn-lbl", `Implied Year-${N} Free Cash Flow`);
setText("rdcf-kpi-rc-lbl", `Your Reality-Check Fair Value (@ ${userGPct.toFixed(1)}%)`);
let res = null;
if (solved.g !== null) {
res = evAtGrowth(fcf0, solved.g, wacc, tg, N);
const gPct = solved.g * 100;
setText("rdcf-kpi-cagr", fmtSignedPct(gPct, 1));
setText("rdcf-kpi-cagr-sub", `${gPct.toFixed(2)}% exact • solves Target EV ${fmtM(targetEV)}`);
setText("rdcf-kpi-yrn", fmtM(res.fcfN));
setText("rdcf-kpi-yrn-sub", `${(res.fcfN / fcf0).toFixed(2)}× today's ${fmtM(fcf0)} FCF • TV ${fmtM(res.tv)}`);
const expShare = res.ev > 0 ? (res.pvExplicit / res.ev) * 100 : 0;
const tvShare = Math.max(0, 100 - expShare);
const bExp = byId("rdcf-bar-exp");
const bTv = byId("rdcf-bar-tv");
if (bExp) {
bExp.style.width = expShare.toFixed(1) + "%";
bExp.textContent = expShare >= 18 ? `Explicit PV ${expShare.toFixed(1)}%` : "";
}
if (bTv) {
bTv.style.width = tvShare.toFixed(1) + "%";
bTv.textContent = tvShare >= 18 ? `Terminal PV ${tvShare.toFixed(1)}%` : "";
}
setText("rdcf-leg-exp", `Explicit FCF PV: ${fmtM(res.pvExplicit)} (${expShare.toFixed(1)}%)`);
setText("rdcf-leg-tv", `Terminal Value PV: ${fmtM(res.pvTV)} (${tvShare.toFixed(1)}%)`);
} else {
setText("rdcf-kpi-cagr", "—");
setText("rdcf-kpi-cagr-sub", solved.reason || "Check inputs");
setText("rdcf-kpi-yrn", "—");
setText("rdcf-kpi-yrn-sub", "Requires valid solver output");
const bExp = byId("rdcf-bar-exp");
const bTv = byId("rdcf-bar-tv");
if (bExp) { bExp.style.width = "50%"; bExp.textContent = ""; }
if (bTv) { bTv.style.width = "50%"; bTv.textContent = ""; }
setText("rdcf-leg-exp", "Explicit FCF PV: —");
setText("rdcf-leg-tv", "Terminal Value PV: —");
}
if (fcf0 > 0 && wacc > tg && shares > 0) {
const userRes = evAtGrowth(fcf0, userG, wacc, tg, N);
const fairPx = (userRes.ev - netDebt) / shares;
const upside = price > 0 ? ((fairPx - price) / price) * 100 : NaN;
setText("rdcf-kpi-rc", fmtUSD(fairPx));
const diffPts = solved.g !== null ? userGPct - solved.g * 100 : NaN;
const cleanDiff = Number.isFinite(diffPts) && Math.abs(diffPts) < 0.05 ? 0 : diffPts;
const diffStr = Number.isFinite(cleanDiff) ? ` • Your growth is ${cleanDiff >= 0 ? "+" : ""}${cleanDiff.toFixed(1)} pts vs. market` : "";
setText("rdcf-kpi-rc-sub", `${fmtSignedPct(upside, 1)} vs. ${fmtUSD(price)}${diffStr}`);
} else {
setText("rdcf-kpi-rc", "—");
setText("rdcf-kpi-rc-sub", "Requires WACC > TG and positive FCF₀ & Shares");
}
const wSteps = [waccPct - 1.0, waccPct, waccPct + 1.0];
const tSteps = [tgPct - 1.0, tgPct, tgPct + 1.0];
tSteps.forEach((tv, j) => setText(`sens-th-${j}`, `${tv.toFixed(1)}% TG`));
wSteps.forEach((wv, i) => {
setText(`sens-rh-${i}`, `WACC ${wv.toFixed(1)}%`);
tSteps.forEach((tv, j) => {
const s = solveImpliedGrowth(targetEV, fcf0, wv / 100, tv / 100, N);
setText(`sens-${i}-${j}`, s.g !== null ? fmtSignedPct(s.g * 100, 1) : "—");
});
});
setText("rdcf-sched-heading", `Implied Year 1–${N} Free Cash Flow & Present Value Schedule`);
const schedBody = byId("rdcf-sched-tbody");
if (schedBody) {
if (res) {
let html = "";
res.rows.forEach((r) => {
html += `<tr><td class="py-1.5 px-3 font-bold">Year ${r.year}</td><td class="py-1.5 px-3 text-right">${fmtM(r.fcf, 1)}</td><td class="py-1.5 px-3 text-right">${fmtM(r.pv, 1)}</td></tr>`;
});
html += `<tr class="bg-[#FAF8F5] font-semibold"><td class="py-2 px-3">Terminal Value (Yr ${N})</td><td class="py-2 px-3 text-right">${fmtM(res.tv, 1)}</td><td class="py-2 px-3 text-right">${fmtM(res.pvTV, 1)}</td></tr>`;
html += `<tr class="bg-[#F5F2EB] font-bold"><td class="py-2 px-3">Total Enterprise Value</td><td class="py-2 px-3 text-right">&mdash;</td><td class="py-2 px-3 text-right text-[#15803D]">${fmtM(res.ev, 1)}</td></tr>`;
schedBody.innerHTML = html;
} else {
schedBody.innerHTML = `<tr><td colspan="3" class="py-3 px-3 text-center text-[#991B1B]">Unable to solve implied growth for current inputs.</td></tr>`;
}
}
return { price, shares, debt, cash, fcf0, waccPct, tgPct, N, userGPct, targetEV, solved, res };
}
function resetBase() {
const p = PRESETS.quality;
if (byId("rdcf-price")) byId("rdcf-price").value = p.price.toFixed(2);
if (byId("rdcf-shares")) byId("rdcf-shares").value = p.shares;
if (byId("rdcf-debt")) byId("rdcf-debt").value = p.debt;
if (byId("rdcf-cash")) byId("rdcf-cash").value = p.cash;
if (byId("rdcf-fcf0")) byId("rdcf-fcf0").value = p.fcf0;
setPair("rdcf-wacc", "rdcf-wacc-range", p.wacc);
setPair("rdcf-tg", "rdcf-tg-range", p.tg);
if (byId("rdcf-horizon")) byId("rdcf-horizon").value = String(p.horizon);
setPair("rdcf-user-g", "rdcf-user-g-range", p.userG);
}
function csvCell(v) {
const s = String(v);
return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function init() {
if (!byId("rdcf-price")) return;
syncPair("rdcf-wacc", "rdcf-wacc-range");
syncPair("rdcf-tg", "rdcf-tg-range");
syncPair("rdcf-user-g", "rdcf-user-g-range");
["rdcf-price", "rdcf-shares", "rdcf-debt", "rdcf-cash", "rdcf-fcf0"].forEach((id) => {
const el = byId(id);
if (el) el.addEventListener("input", calculate);
});
const hEl = byId("rdcf-horizon");
if (hEl) hEl.addEventListener("change", calculate);
document.querySelectorAll("[data-rdcf-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.getAttribute("data-rdcf-preset");
const p = PRESETS[key];
if (!p) return;
resetBase();
if (byId("rdcf-price")) byId("rdcf-price").value = p.price.toFixed(2);
if (byId("rdcf-shares")) byId("rdcf-shares").value = p.shares;
if (byId("rdcf-debt")) byId("rdcf-debt").value = p.debt;
if (byId("rdcf-cash")) byId("rdcf-cash").value = p.cash;
if (byId("rdcf-fcf0")) byId("rdcf-fcf0").value = p.fcf0;
setPair("rdcf-wacc", "rdcf-wacc-range", p.wacc);
setPair("rdcf-tg", "rdcf-tg-range", p.tg);
if (byId("rdcf-horizon")) byId("rdcf-horizon").value = String(p.horizon);
setPair("rdcf-user-g", "rdcf-user-g-range", p.userG);
calculate();
});
});
const copyBtn = byId("rdcf-copy-excel");
if (copyBtn) {
copyBtn.addEventListener("click", () => {
const r = calculate();
const gVal = r.solved.g !== null ? (r.solved.g * 100).toFixed(2) + "%" : "8.76%";
const endCol = r.N === 5 ? "F" : "K";
const yrHeaders = ["Forecast Period"];
const fcfFormulas = ["Projected FCF ($M)"];
for (let t = 1; t <= r.N; t++) {
yrHeaders.push(`Year ${t}`);
fcfFormulas.push(`=$B$8*(1+$B$11)^${t}`);
}
const lines = [
["Share Price ($)", r.price.toFixed(2)],
["Diluted Shares (M)", r.shares],
["Market Cap ($M)", "=B2*B3"],
["Total Debt ($M)", r.debt],
["Cash ($M)", r.cash],
["Target EV ($M)", "=B4+B5-B6"],
["Current FCF0 ($M)", r.fcf0],
["WACC (%)", r.waccPct.toFixed(2) + "%"],
["Terminal Growth (%)", r.tgPct.toFixed(2) + "%"],
["Implied Growth (Goal Seek)", gVal],
yrHeaders,
fcfFormulas,
["PV Explicit FCFs ($M)", `=NPV(B9,B13:${endCol}13)`],
["Terminal Value ($M)", `=${endCol}13*(1+B10)/(B9-B10)`],
["PV Terminal Value ($M)", `=B15/(1+B9)^${r.N}`],
["Model EV ($M)", "=B14+B16"],
["Pricing Error ($M)", "=B17-B7"],
];
const tsv = lines.map((x) => x.join("\t")).join("\n");
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(tsv).then(() => {
const orig = copyBtn.textContent;
copyBtn.textContent = "Copied Formulas!";
setTimeout(() => { copyBtn.textContent = orig; }, 1800);
});
}
});
}
const csvBtn = byId("rdcf-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const r = calculate();
const rows = [
["Reverse DCF Summary", "Value"],
["Share Price ($)", r.price.toFixed(2)],
["Diluted Shares (M)", r.shares],
["Target Enterprise Value ($M)", r.targetEV.toFixed(1)],
["Current FCF0 ($M)", r.fcf0.toFixed(1)],
["WACC (%)", r.waccPct.toFixed(2) + "%"],
["Terminal Growth (%)", r.tgPct.toFixed(2) + "%"],
["Horizon (Years)", r.N],
["Market-Implied FCF CAGR", r.solved.g !== null ? (r.solved.g * 100).toFixed(2) + "%" : "—"],
[],
["Period", "Implied FCF ($M)", "Present Value ($M)"],
];
if (r.res) {
r.res.rows.forEach((row) => rows.push(["Year " + row.year, row.fcf.toFixed(1), row.pv.toFixed(1)]));
rows.push(["Terminal Value", r.res.tv.toFixed(1), r.res.pvTV.toFixed(1)]);
rows.push(["Total Enterprise Value", "", r.res.ev.toFixed(1)]);
}
const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-reverse-dcf-model.csv";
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