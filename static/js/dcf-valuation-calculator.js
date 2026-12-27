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
function fmtUSD(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : v;
const abs = Math.abs(clean).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
return clean < 0 ? `-$${abs}` : `$${abs}`;
}
function fmtM(v, dec) {
if (!Number.isFinite(v)) return "—";
const d = dec ?? 1;
const clean = Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v;
const abs = Math.abs(clean).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
return clean < 0 ? `-$${abs}M` : `$${abs}M`;
}
function fmtSignedPct(v, dec) {
if (!Number.isFinite(v)) return "—";
const d = dec ?? 1;
const clean = Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v;
if (clean === 0) return `${(0).toFixed(d)}%`;
return clean > 0 ? `+${clean.toFixed(d)}%` : `${clean.toFixed(d)}%`;
}
const PRESETS = {
compounder: { fcf0: 1000, g: 12.0, wacc: 9.0, tg: 3.0, debt: 4000, cash: 2500, shares: 200, px: 110.0 },
saas: { fcf0: 500, g: 20.0, wacc: 10.0, tg: 3.5, debt: 1000, cash: 3500, shares: 150, px: 125.0 },
bluechip: { fcf0: 1500, g: 5.0, wacc: 8.0, tg: 2.5, debt: 6000, cash: 2000, shares: 300, px: 105.0 },
};
function resetBase(key) {
const p = PRESETS[key] || PRESETS.compounder;
const map = {
"dcf-fcf0": p.fcf0,
"dcf-g": p.g.toFixed(1),
"dcf-wacc": p.wacc.toFixed(1),
"dcf-tg": p.tg.toFixed(1),
"dcf-debt": p.debt,
"dcf-cash": p.cash,
"dcf-shares": p.shares,
"dcf-px": p.px.toFixed(2),
};
Object.keys(map).forEach((id) => {
const el = byId(id);
if (el) el.value = String(map[id]);
});
}
function runDcf(fcf0, gPct, waccPct, tgPct, debt, cash, shares) {
const g = gPct / 100;
const w = waccPct / 100;
const tg = tgPct / 100;
if (!(w > tg) || !(shares > 0) || !(fcf0 > 0)) {
return { valid: false };
}
let pvExp = 0;
let fcf = fcf0;
const rows = [];
for (let yr = 1; yr <= 5; yr++) {
fcf = fcf * (1 + g);
const pv = fcf / Math.pow(1 + w, yr);
pvExp += pv;
rows.push({ yr, fcf, pv });
}
const tv = (fcf * (1 + tg)) / (w - tg);
const pvTv = tv / Math.pow(1 + w, 5);
const ev = pvExp + pvTv;
const eq = ev - debt + cash;
const fair = eq / shares;
const mos = fair * 0.8;
return { valid: true, pvExp, tv, pvTv, ev, eq, fair, mos, rows };
}
function calculate() {
const fcf0 = Math.max(0, numVal("dcf-fcf0", 1000));
const gPct = numVal("dcf-g", 12.0);
const waccPct = numVal("dcf-wacc", 9.0);
const tgPct = numVal("dcf-tg", 3.0);
const debt = Math.max(0, numVal("dcf-debt", 4000));
const cash = Math.max(0, numVal("dcf-cash", 2500));
const shares = Math.max(0, numVal("dcf-shares", 200));
const px = Math.max(0, numVal("dcf-px", 110.0));
const res = runDcf(fcf0, gPct, waccPct, tgPct, debt, cash, shares);
const warnEl = byId("dcf-warn");
if (warnEl) {
warnEl.classList.toggle("hidden", res.valid);
}
if (res.valid) {
const upside = px > 0 ? ((res.fair - px) / px) * 100 : NaN;
setText("dcf-kpi-fair", fmtUSD(res.fair));
setText("dcf-kpi-fair-sub", Number.isFinite(upside) ? `${fmtSignedPct(upside, 1)} vs. ${fmtUSD(px)} price` : "Per diluted share");
setText("dcf-kpi-mos", fmtUSD(res.mos));
setText("dcf-kpi-ev", fmtM(res.ev, 1));
const expShare = res.ev > 0 ? (res.pvExp / res.ev) * 100 : 0;
const tvShare = Math.max(0, 100 - expShare);
setText("dcf-kpi-ev-sub", `${expShare.toFixed(1)}% Exp (${fmtM(res.pvExp, 1)}) / ${tvShare.toFixed(1)}% TV`);
setText("dcf-kpi-eq", fmtM(res.eq, 1));
const netDebt = debt - cash;
const ndLabel = netDebt >= 0 ? `Net Debt +${fmtM(netDebt, 0)}` : `Net Cash +${fmtM(Math.abs(netDebt), 0)}`;
setText("dcf-kpi-eq-sub", `${ndLabel} • ${shares.toLocaleString("en-US")}M shares`);
const bExp = byId("dcf-bar-exp");
const bTv = byId("dcf-bar-tv");
if (bExp) { bExp.style.width = expShare.toFixed(1) + "%"; bExp.textContent = expShare >= 16 ? `Explicit ${expShare.toFixed(1)}%` : ""; }
if (bTv) { bTv.style.width = tvShare.toFixed(1) + "%"; bTv.textContent = tvShare >= 16 ? `Terminal ${tvShare.toFixed(1)}%` : ""; }
setText("dcf-leg-exp", `Explicit 5Y PV: ${fmtM(res.pvExp, 1)} (${expShare.toFixed(1)}%)`);
setText("dcf-leg-tv", `Terminal Value PV: ${fmtM(res.pvTv, 1)} (${tvShare.toFixed(1)}%)`);
const tbody = byId("dcf-sched-tbody");
if (tbody) {
let html = "";
res.rows.forEach((r) => {
html += `<tr><td class="py-1.5 px-3 font-bold">Year ${r.yr}</td><td class="py-1.5 px-3 text-right">${fmtM(r.fcf, 1)}</td><td class="py-1.5 px-3 text-right">${fmtM(r.pv, 1)}</td></tr>`;
});
html += `<tr class="bg-[#FAF8F5] font-semibold"><td class="py-2 px-3">Terminal Value (Yr 5)</td><td class="py-2 px-3 text-right">${fmtM(res.tv, 1)}</td><td class="py-2 px-3 text-right">${fmtM(res.pvTv, 1)}</td></tr>`;
html += `<tr class="bg-[#F5F2EB] font-bold"><td class="py-2 px-3">Enterprise Value (EV)</td><td class="py-2 px-3 text-right">—</td><td class="py-2 px-3 text-right text-[#15803D]">${fmtM(res.ev, 1)}</td></tr>`;
tbody.innerHTML = html;
}
} else {
setText("dcf-kpi-fair", "—");
setText("dcf-kpi-fair-sub", "Requires WACC > TG and FCF₀, Shares > 0");
setText("dcf-kpi-mos", "—");
setText("dcf-kpi-ev", "—");
setText("dcf-kpi-ev-sub", "Invalid DCF parameters");
setText("dcf-kpi-eq", "—");
setText("dcf-kpi-eq-sub", "—");
const bExp = byId("dcf-bar-exp");
const bTv = byId("dcf-bar-tv");
if (bExp) { bExp.style.width = "50%"; bExp.textContent = ""; }
if (bTv) { bTv.style.width = "50%"; bTv.textContent = ""; }
setText("dcf-leg-exp", "Explicit 5Y PV: —");
setText("dcf-leg-tv", "Terminal Value PV: —");
}
const wSteps = [waccPct - 1.0, waccPct, waccPct + 1.0];
const tSteps = [tgPct - 1.0, tgPct, tgPct + 1.0];
tSteps.forEach((tv, j) => setText(`dcf-th-${j}`, `${tv.toFixed(1)}% TG`));
wSteps.forEach((wv, i) => {
setText(`dcf-rh-${i}`, `WACC ${wv.toFixed(1)}%`);
tSteps.forEach((tv, j) => {
const s = runDcf(fcf0, gPct, wv, tv, debt, cash, shares);
setText(`dcf-s-${i}-${j}`, s.valid ? fmtUSD(s.fair) : "—");
});
});
return { fcf0, gPct, waccPct, tgPct, debt, cash, shares, px, res };
}
function init() {
["dcf-fcf0", "dcf-g", "dcf-wacc", "dcf-tg", "dcf-debt", "dcf-cash", "dcf-shares", "dcf-px"].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-dcf-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
resetBase(btn.getAttribute("data-dcf-preset"));
calculate();
});
});
const copyBtn = byId("dcf-copy-excel");
if (copyBtn) {
copyBtn.addEventListener("click", () => {
const r = calculate();
const lines = [
["Base Year FCF0 ($M)", r.fcf0],
["Yr 1-5 FCF Growth (%)", r.gPct.toFixed(2) + "%"],
["WACC (%)", r.waccPct.toFixed(2) + "%"],
["Terminal Growth Rate (%)", r.tgPct.toFixed(2) + "%"],
["Total Debt ($M)", r.debt],
["Cash & Equivalents ($M)", r.cash],
["Diluted Shares (M)", r.shares],
["Current Share Price ($)", r.px.toFixed(2)],
["Forecast Period", "Year 1", "Year 2", "Year 3", "Year 4", "Year 5"],
[
"Projected FCF ($M)",
"=$B$2*(1+$B$3)^1",
"=$B$2*(1+$B$3)^2",
"=$B$2*(1+$B$3)^3",
"=$B$2*(1+$B$3)^4",
"=$B$2*(1+$B$3)^5",
],
["PV Explicit 5Y FCFs ($M)", "=NPV(B4,B11:F11)"],
["Terminal Value Yr 5 ($M)", "=F11*(1+B5)/(B4-B5)"],
["PV Terminal Value ($M)", "=B13/(1+B4)^5"],
["Enterprise Value ($M)", "=B12+B14"],
["Equity Value ($M)", "=B15-B6+B7"],
["Intrinsic Fair Value ($/sh)", "=B16/B8"],
["20% Margin of Safety ($/sh)", "=B17*0.8"],
["Implied Upside / Downside (%)", "=(B17-B9)/B9"],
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
const csvBtn = byId("dcf-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const r = calculate();
const rows = [
["Metric", "Value"],
["Base FCF0 ($M)", r.fcf0],
["Yr 1-5 Growth (%)", r.gPct.toFixed(2) + "%"],
["WACC (%)", r.waccPct.toFixed(2) + "%"],
["Terminal Growth (%)", r.tgPct.toFixed(2) + "%"],
["Total Debt ($M)", r.debt],
["Cash ($M)", r.cash],
["Diluted Shares (M)", r.shares],
["Current Price ($)", r.px.toFixed(2)],
["Enterprise Value ($M)", r.res.valid ? r.res.ev.toFixed(1) : "—"],
["Equity Value ($M)", r.res.valid ? r.res.eq.toFixed(1) : "—"],
["Intrinsic Fair Value ($/sh)", r.res.valid ? r.res.fair.toFixed(2) : "—"],
["20% Margin of Safety ($/sh)", r.res.valid ? r.res.mos.toFixed(2) : "—"],
];
if (r.res.valid) {
rows.push(["Year", "Projected_FCF_M", "Present_Value_M"]);
r.res.rows.forEach((x) => rows.push([`Year ${x.yr}`, x.fcf.toFixed(1), x.pv.toFixed(1)]));
}
const csv = rows.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-dcf-valuation-usd.csv";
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