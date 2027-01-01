(function () {
"use strict";
const BASE_REV_FY27 = 423.7;          // $B (9M FY27 $293.7B + Q4 FY27 guide $130.0B)
const START_PRICE = 134.85;           // Dec 31, 2026 close ($)
const START_SHARES = 3240.0 / 134.85; // 24.026696B diluted shares
const NET_CASH = 21.14;               // $B ($53.51B cash & debt sec - $32.37B debt)
const BASE = {
invest: 10000,
cagr: 10.0,
fcfMargin: 40.0,
mult: 20.0,
loss: 15.0,
buyback: 1.5
};
const SCENARIOS = {
base: {
label: "Normalized AI Digestion (Default Base)",
invest: 10000,
cagr: 10.0,
fcfMargin: 40.0,
mult: 20.0,
loss: 15.0,
buyback: 1.5
},
bear: {
label: "Burry 2027 CapEx Peak & Guarantee Hit",
invest: 10000,
cagr: -12.0,
fcfMargin: 30.0,
mult: 14.0,
loss: 60.0,
buyback: 0.5
},
bull: {
label: "Vera Rubin Supercycle (Bull Case)",
invest: 10000,
cagr: 22.0,
fcfMargin: 46.0,
mult: 25.0,
loss: 0.0,
buyback: 2.0
}
};
function el(id) {
return document.getElementById(id);
}
function cleanZero(n, eps) {
return Math.abs(n) < (eps === undefined ? 0.05 : eps) ? 0 : n;
}
function fmtUSD(n, decimals) {
const d = decimals === undefined ? 0 : decimals;
if (!Number.isFinite(n)) return "—";
const v = cleanZero(n, 0.5 * Math.pow(10, -d));
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
minimumFractionDigits: d,
maximumFractionDigits: d
}).format(v);
}
function fmtSignedPct(n, decimals) {
const d = decimals === undefined ? 1 : decimals;
if (!Number.isFinite(n)) return "—";
const v = cleanZero(n, 0.5 * Math.pow(10, -d));
return `${v >= 0 ? "+" : ""}${v.toFixed(d)}%`;
}
function fmtCapT(b) {
if (!Number.isFinite(b)) return "—";
const v = Math.max(0, b);
if (v >= 1000) return `$${(v / 1000).toFixed(2)}T`;
return `$${v.toFixed(1)}B`;
}
function compute(p) {
const invest = Math.max(0, Number.isFinite(p.invest) ? p.invest : 0);
const cagr = Math.max(-30, Math.min(35, Number.isFinite(p.cagr) ? p.cagr : 0));
const fcfMargin = Math.max(10, Math.min(55, Number.isFinite(p.fcfMargin) ? p.fcfMargin : 0));
const mult = Math.max(8, Math.min(40, Number.isFinite(p.mult) ? p.mult : 0));
const loss = Math.max(0, Math.min(200, Number.isFinite(p.loss) ? p.loss : 0));
const buyback = Math.max(0, Math.min(5, Number.isFinite(p.buyback) ? p.buyback : 0));
const rev30 = BASE_REV_FY27 * Math.pow(1 + cagr / 100, 3);
const fcf30 = rev30 * (fcfMargin / 100);
const shares30 = START_SHARES * Math.pow(1 - buyback / 100, 3);
const eqVal30 = Math.max(0, fcf30 * mult + NET_CASH - loss);
const px30 = shares30 > 0 ? eqVal30 / shares30 : 0;
const valEnd = START_PRICE > 0 ? invest * (px30 / START_PRICE) : 0;
const totRetPct = START_PRICE > 0 ? (px30 / START_PRICE - 1) * 100 : 0;
const cagr3y = px30 > 0 ? (Math.pow(px30 / START_PRICE, 1 / 3) - 1) * 100 : -100;
return {
invest, cagr, fcfMargin, mult, loss, buyback,
rev30, fcf30, shares30, eqVal30, px30, valEnd, totRetPct, cagr3y
};
}
function readInputs() {
return {
invest: parseFloat(el("nv-invest")?.value || "10000"),
cagr: parseFloat(el("nv-cagr")?.value || "10"),
fcfMargin: parseFloat(el("nv-fcf-margin")?.value || "40"),
mult: parseFloat(el("nv-mult")?.value || "20"),
loss: parseFloat(el("nv-loss")?.value || "15"),
buyback: parseFloat(el("nv-buyback")?.value || "1.5")
};
}
function setPair(numId, rngId, val) {
if (el(numId)) el(numId).value = val;
if (el(rngId)) el(rngId).value = val;
}
function resetBase() {
if (el("nv-invest")) el("nv-invest").value = BASE.invest;
setPair("nv-cagr", "nv-cagr-range", BASE.cagr);
setPair("nv-fcf-margin", "nv-fcf-margin-range", BASE.fcfMargin);
setPair("nv-mult", "nv-mult-range", BASE.mult);
setPair("nv-loss", "nv-loss-range", BASE.loss);
setPair("nv-buyback", "nv-buyback-range", BASE.buyback);
}
function setRetColor(node, val) {
if (!node) return;
node.classList.remove("text-[#15803D]", "text-[#991B1B]", "text-[#1C1917]");
if (val > 0.05) node.classList.add("text-[#15803D]");
else if (val < -0.05) node.classList.add("text-[#991B1B]");
else node.classList.add("text-[#1C1917]");
}
function calculate() {
const p = readInputs();
const r = compute(p);
if (el("nv-res-px")) {
el("nv-res-px").textContent = fmtUSD(r.px30, 2);
setRetColor(el("nv-res-px"), r.totRetPct);
}
if (el("nv-res-px-sub")) {
el("nv-res-px-sub").textContent = `${fmtSignedPct(r.totRetPct, 1)} total • ${fmtSignedPct(r.cagr3y, 1)}/yr vs. $134.85`;
}
if (el("nv-res-val-lbl")) {
el("nv-res-val-lbl").textContent = `Value of ${fmtUSD(r.invest, 0)} in 2030`;
}
if (el("nv-res-val")) {
el("nv-res-val").textContent = fmtUSD(r.valEnd, 0);
setRetColor(el("nv-res-val"), r.valEnd - r.invest);
}
if (el("nv-res-val-sub")) {
const cDiff = cleanZero(r.valEnd - r.invest, 0.5);
const sign = cDiff > 0 ? "+" : "";
el("nv-res-val-sub").textContent = `${sign}${fmtUSD(cDiff, 0)} net change (${r.shares30.toFixed(2)}B ending shares)`;
}
if (el("nv-res-rev")) {
el("nv-res-rev").textContent = `$${r.rev30.toFixed(1)}B`;
}
if (el("nv-res-rev-sub")) {
el("nv-res-rev-sub").textContent = `2030 FCF: $${r.fcf30.toFixed(1)}B (${r.fcfMargin.toFixed(1)}% margin)`;
}
if (el("nv-res-mcap")) {
el("nv-res-mcap").textContent = fmtCapT(r.eqVal30);
}
if (el("nv-res-mcap-sub")) {
el("nv-res-mcap-sub").textContent = `Net cash +$21.1B • Haircut −$${r.loss.toFixed(1)}B`;
}
const tbody = el("nv-scenario-body");
if (tbody) {
const rows = tbody.querySelectorAll("tr[data-nv-row]");
rows.forEach((tr) => {
const key = tr.getAttribute("data-nv-row");
const sc = SCENARIOS[key];
const match = sc && Math.abs(r.cagr - sc.cagr) < 0.01 && Math.abs(r.fcfMargin - sc.fcfMargin) < 0.01 && Math.abs(r.mult - sc.mult) < 0.01 && Math.abs(r.loss - sc.loss) < 0.01 && Math.abs(r.buyback - sc.buyback) < 0.01;
tr.classList.toggle("ring-2", Boolean(match));
tr.classList.toggle("ring-inset", Boolean(match));
tr.classList.toggle("ring-[#1D4ED8]", Boolean(match));
});
}
}
function downloadCSV() {
const custom = compute(readInputs());
const headers = [
"Scenario", "Invest_USD", "Rev_CAGR_Pct", "FCF_Margin_Pct",
"Exit_P_FCF_Mult", "Haircut_B_USD", "Buyback_Pct_Yr",
"Rev_2030_B_USD", "FCF_2030_B_USD", "Shares_2030_B",
"Market_Cap_2030_B_USD", "Price_2030_USD", "Value_End_USD",
"Total_Return_Pct", "CAGR_3Y_Pct"
];
const fmtRow = (name, r) => [
`"${name}"`,
r.invest.toFixed(0),
r.cagr.toFixed(1),
r.fcfMargin.toFixed(1),
r.mult.toFixed(1),
r.loss.toFixed(1),
r.buyback.toFixed(1),
r.rev30.toFixed(1),
r.fcf30.toFixed(1),
r.shares30.toFixed(2),
r.eqVal30.toFixed(1),
r.px30.toFixed(2),
r.valEnd.toFixed(0),
r.totRetPct.toFixed(1),
r.cagr3y.toFixed(1)
].join(",");
const lines = [
headers.join(","),
fmtRow("Current Custom Inputs", custom),
fmtRow(SCENARIOS.base.label, compute(SCENARIOS.base)),
fmtRow(SCENARIOS.bear.label, compute(SCENARIOS.bear)),
fmtRow(SCENARIOS.bull.label, compute(SCENARIOS.bull))
];
const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-nvda-2027-2030-capex-scenarios.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function bindPair(numId, rngId) {
const num = el(numId);
const rng = el(rngId);
if (num) {
num.addEventListener("input", () => {
if (rng) rng.value = num.value;
calculate();
});
num.addEventListener("change", () => {
if (rng) rng.value = num.value;
calculate();
});
}
if (rng) {
rng.addEventListener("input", () => {
if (num) num.value = rng.value;
calculate();
});
}
}
function init() {
const invest = el("nv-invest");
if (invest) {
invest.addEventListener("input", calculate);
invest.addEventListener("change", calculate);
}
bindPair("nv-cagr", "nv-cagr-range");
bindPair("nv-fcf-margin", "nv-fcf-margin-range");
bindPair("nv-mult", "nv-mult-range");
bindPair("nv-loss", "nv-loss-range");
bindPair("nv-buyback", "nv-buyback-range");
document.querySelectorAll("[data-nv-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.getAttribute("data-nv-preset");
const sc = SCENARIOS[key];
if (!sc) return;
resetBase();
if (el("nv-invest")) el("nv-invest").value = sc.invest;
setPair("nv-cagr", "nv-cagr-range", sc.cagr);
setPair("nv-fcf-margin", "nv-fcf-margin-range", sc.fcfMargin);
setPair("nv-mult", "nv-mult-range", sc.mult);
setPair("nv-loss", "nv-loss-range", sc.loss);
setPair("nv-buyback", "nv-buyback-range", sc.buyback);
calculate();
});
});
const csvBtn = el("nv-csv-btn");
if (csvBtn) csvBtn.addEventListener("click", downloadCSV);
calculate();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();