(function () {
"use strict";
const STD_DED = {
2026: { single: 16100, mfj: 32200, hoh: 24150 },
2027: { single: 16600, mfj: 33200, hoh: 24925 },
};
const ORD_BRACKETS = {
2026: {
single: [[12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [Infinity, 0.37]],
mfj: [[24800, 0.10], [100800, 0.12], [211400, 0.22], [403550, 0.24], [512450, 0.32], [768700, 0.35], [Infinity, 0.37]],
hoh: [[17700, 0.10], [67450, 0.12], [105700, 0.22], [201750, 0.24], [256200, 0.32], [640600, 0.35], [Infinity, 0.37]],
},
2027: {
single: [[12800, 0.10], [52025, 0.12], [109125, 0.22], [208325, 0.24], [264550, 0.32], [661375, 0.35], [Infinity, 0.37]],
mfj: [[25600, 0.10], [104050, 0.12], [218250, 0.22], [416650, 0.24], [529100, 0.32], [793650, 0.35], [Infinity, 0.37]],
hoh: [[18250, 0.10], [69650, 0.12], [109100, 0.22], [208300, 0.24], [264550, 0.32], [661350, 0.35], [Infinity, 0.37]],
},
};
const LTCG_BRACKETS = {
2026: {
single: [[49450, 0], [545500, 0.15], [Infinity, 0.20]],
mfj: [[98900, 0], [613700, 0.15], [Infinity, 0.20]],
hoh: [[66200, 0], [579600, 0.15], [Infinity, 0.20]],
},
2027: {
single: [[51050, 0], [563200, 0.15], [Infinity, 0.20]],
mfj: [[102100, 0], [633600, 0.15], [Infinity, 0.20]],
hoh: [[68350, 0], [598400, 0.15], [Infinity, 0.20]],
},
};
const NIIT_THRESH = { single: 200000, mfj: 250000, hoh: 200000 };
const PRESETS = {
default: { shares: 100, buy: 150, sell: 225, buyFee: 0, sellFee: 0, divs: 0, year: "2027", filing: "single", income: 110000, stdDed: true, state: 5.0 },
ca_niit: { shares: 500, buy: 100, sell: 200, buyFee: 0, sellFee: 0, divs: 0, year: "2027", filing: "single", income: 300000, stdDed: true, state: 9.3 },
tx_zero: { shares: 200, buy: 125, sell: 200, buyFee: 0, sellFee: 0, divs: 0, year: "2027", filing: "mfj", income: 80000, stdDed: true, state: 0.0 },
loss_harvest: { shares: 100, buy: 200, sell: 120, buyFee: 0, sellFee: 0, divs: 0, year: "2027", filing: "single", income: 110000, stdDed: true, state: 5.0 },
};
function byId(id) {
return document.getElementById(id);
}
function num(id) {
const el = byId(id);
const v = el ? parseFloat(el.value) : NaN;
return Number.isFinite(v) ? v : 0;
}
function setText(id, val) {
const el = byId(id);
if (el) el.textContent = val;
}
function fmtUSD(v, decimals = 2) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : v;
const abs = Math.abs(clean).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
return (clean < 0 ? "-$" : "$") + abs;
}
function fmtSignedUSD(v, decimals = 2) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : v;
const abs = Math.abs(clean).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
if (clean > 0) return "+$" + abs;
if (clean < 0) return "-$" + abs;
return "$0.00";
}
function fmtSignedPct(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.05 ? 0 : v;
if (clean > 0) return "+" + clean.toFixed(1) + "%";
if (clean < 0) return clean.toFixed(1) + "%";
return "0.0%";
}
function stackedTax(baseTaxable, gain, brackets) {
if (gain <= 0) return 0;
let tax = 0;
let prev = 0;
const lo = Math.max(0, baseTaxable);
const hi = lo + gain;
for (let i = 0; i < brackets.length; i++) {
const cap = brackets[i][0];
const rate = brackets[i][1];
if (hi > prev && lo < cap) {
const overlap = Math.min(hi, cap) - Math.max(lo, prev);
if (overlap > 0) tax += overlap * rate;
}
prev = cap;
}
return tax;
}
function calculate() {
const shares = Math.max(0, num("sp-shares"));
const buy = Math.max(0, num("sp-buy"));
const sell = Math.max(0, num("sp-sell"));
const buyFee = Math.max(0, num("sp-buy-fee"));
const sellFee = Math.max(0, num("sp-sell-fee"));
const divs = Math.max(0, num("sp-dividends"));
const year = (byId("sp-year") && byId("sp-year").value === "2026") ? 2026 : 2027;
const filingEl = byId("sp-filing");
const filing = filingEl && STD_DED[year][filingEl.value] ? filingEl.value : "single";
const otherGross = Math.max(0, num("sp-income"));
const applyStd = byId("sp-std-ded") ? byId("sp-std-ded").checked : true;
const stateRatePct = Math.min(20, Math.max(0, num("sp-state-tax")));
const dedAmt = STD_DED[year][filing];
setText("sp-std-ded-label", `Apply Standard Deduction ($${dedAmt.toLocaleString("en-US")})`);
const costBasis = shares * buy + buyFee;
const netProceeds = shares * sell - sellFee;
const capGain = netProceeds - costBasis;
const preTaxTotal = capGain + divs;
const breakEven = shares > 0 ? (costBasis + sellFee) / shares : 0;
const preTaxRoi = costBasis > 0 ? (preTaxTotal / costBasis) * 100 : 0;
const taxableOther = Math.max(0, otherGross - (applyStd ? dedAmt : 0));
const taxableGain = Math.max(0, capGain);
const fedST = stackedTax(taxableOther, taxableGain, ORD_BRACKETS[year][filing]);
const fedLT = stackedTax(taxableOther, taxableGain, LTCG_BRACKETS[year][filing]);
const niitThresh = NIIT_THRESH[filing];
const niitBase = Math.min(taxableGain, Math.max(0, (otherGross + taxableGain) - niitThresh));
const niitTax = niitBase * 0.038;
const stateTax = taxableGain * (stateRatePct / 100);
const totST = fedST + niitTax + stateTax;
const totLT = fedLT + niitTax + stateTax;
const holdSavings = totST - totLT;
const effST = taxableGain > 0 ? (totST / taxableGain) * 100 : 0;
const effLT = taxableGain > 0 ? (totLT / taxableGain) * 100 : 0;
const netProfitST = preTaxTotal - totST;
const netProfitLT = preTaxTotal - totLT;
const netRoiST = costBasis > 0 ? (netProfitST / costBasis) * 100 : 0;
const netRoiLT = costBasis > 0 ? (netProfitLT / costBasis) * 100 : 0;
setText("sp-kpi-pretax", fmtSignedUSD(preTaxTotal));
setText("sp-kpi-pretax-sub", `${fmtSignedPct(preTaxRoi)} ROI • Basis ${fmtUSD(costBasis, 0)} • Break-Even ${fmtUSD(breakEven)}/sh`);
const lossBanner = byId("sp-loss-banner");
if (capGain < 0) {
const absLoss = Math.abs(capGain);
const yr1Ded = Math.min(3000, absLoss);
const carry = Math.max(0, absLoss - 3000);
setText("sp-kpi-savings-lbl", "Tax-Loss Harvest Summary");
setText("sp-kpi-savings", `${fmtUSD(yr1Ded, 0)} Ded.`);
setText("sp-kpi-savings-sub", `${fmtUSD(carry, 0)} Carryforward • 30-Day Wash-Sale Alert`);
if (lossBanner) {
lossBanner.classList.remove("hidden");
setText("sp-loss-text", `Realized capital loss of ${fmtUSD(capGain, 0)}. Under IRC §1211(b), up to $3,000 ($1,500 MFS) offsets ordinary income in Year 1 (${fmtUSD(yr1Ded, 0)} here), with ${fmtUSD(carry, 0)} carried forward indefinitely. Under IRC §1091, avoid repurchasing the same or substantially identical security within 30 days before or after this sale.`);
}
} else {
setText("sp-kpi-savings-lbl", "Hold > 365 Days Tax Savings");
setText("sp-kpi-savings", fmtSignedUSD(holdSavings));
setText("sp-kpi-savings-sub", `Long-Term ${effLT.toFixed(1)}% eff. vs. Short-Term ${effST.toFixed(1)}% eff.`);
if (lossBanner) lossBanner.classList.add("hidden");
}
setText("sp-kpi-net-lt", fmtSignedUSD(netProfitLT));
setText("sp-kpi-net-lt-sub", `${fmtSignedPct(netRoiLT)} Net ROI • ${fmtUSD(totLT, 0)} total tax`);
setText("sp-kpi-net-st", fmtSignedUSD(netProfitST));
setText("sp-kpi-net-st-sub", `${fmtSignedPct(netRoiST)} Net ROI • ${fmtUSD(totST, 0)} total tax`);
const barWrap = byId("sp-proceeds-bar-wrap");
if (barWrap) {
if (netProceeds > 0 && capGain >= 0) {
barWrap.classList.remove("hidden");
const denom = Math.max(netProceeds, costBasis + totLT + Math.max(0, capGain - totLT));
const basisPct = Math.min(100, (costBasis / denom) * 100);
const taxPct = Math.min(100 - basisPct, (totLT / denom) * 100);
const netPct = Math.max(0, 100 - basisPct - taxPct);
const bEl = byId("sp-bar-basis");
const tEl = byId("sp-bar-tax");
const nEl = byId("sp-bar-net");
if (bEl) { bEl.style.width = basisPct.toFixed(1) + "%"; bEl.textContent = basisPct >= 12 ? `Basis ${basisPct.toFixed(0)}%` : ""; }
if (tEl) { tEl.style.width = taxPct.toFixed(1) + "%"; tEl.textContent = taxPct >= 8 ? `Tax ${taxPct.toFixed(0)}%` : ""; }
if (nEl) { nEl.style.width = netPct.toFixed(1) + "%"; nEl.textContent = netPct >= 12 ? `Net Gain ${netPct.toFixed(0)}%` : ""; }
setText("sp-leg-basis", `Cost Basis: ${fmtUSD(costBasis, 0)} (${basisPct.toFixed(1)}%)`);
setText("sp-leg-tax", `LT Tax: ${fmtUSD(totLT, 0)} (${taxPct.toFixed(1)}%)`);
setText("sp-leg-net", `Net Gain: ${fmtUSD(Math.max(0, capGain - totLT), 0)} (${netPct.toFixed(1)}%)`);
} else {
barWrap.classList.add("hidden");
}
}
setText("tbl-basis-st", fmtUSD(costBasis, 0));
setText("tbl-basis-lt", fmtUSD(costBasis, 0));
setText("tbl-proc-st", fmtUSD(netProceeds, 0));
setText("tbl-proc-lt", fmtUSD(netProceeds, 0));
setText("tbl-gain-st", fmtSignedUSD(capGain, 0));
setText("tbl-gain-lt", fmtSignedUSD(capGain, 0));
setText("tbl-fed-st", fmtUSD(fedST, 0));
setText("tbl-fed-lt", fmtUSD(fedLT, 0));
setText("tbl-niit-st", fmtUSD(niitTax, 0));
setText("tbl-niit-lt", fmtUSD(niitTax, 0));
setText("tbl-state-st", fmtUSD(stateTax, 0));
setText("tbl-state-lt", fmtUSD(stateTax, 0));
setText("tbl-tot-st", fmtUSD(totST, 0));
setText("tbl-tot-lt", fmtUSD(totLT, 0));
setText("tbl-net-st", fmtSignedUSD(netProfitST, 0));
setText("tbl-net-lt", fmtSignedUSD(netProfitLT, 0));
setText("tbl-roi-st", fmtSignedPct(netRoiST));
setText("tbl-roi-lt", fmtSignedPct(netRoiLT));
const targetBody = byId("sp-target-tbody");
if (targetBody) {
const pcts = [5, 10, 20, 50, 100];
let html = "";
pcts.forEach((pct) => {
const tSell = buy * (1 + pct / 100);
const tProc = shares * tSell - sellFee;
const tGain = tProc - costBasis;
const tTaxable = Math.max(0, tGain);
const tFedST = stackedTax(taxableOther, tTaxable, ORD_BRACKETS[year][filing]);
const tFedLT = stackedTax(taxableOther, tTaxable, LTCG_BRACKETS[year][filing]);
const tNiit = Math.min(tTaxable, Math.max(0, (otherGross + tTaxable) - niitThresh)) * 0.038;
const tState = tTaxable * (stateRatePct / 100);
const tTotST = tFedST + tNiit + tState;
const tTotLT = tFedLT + tNiit + tState;
const tNetLT = tGain + divs - tTotLT;
html += `<tr>` +
`<td class="py-2 px-3 font-bold">+${pct}%</td>` +
`<td class="py-2 px-3 text-right">${fmtUSD(tSell)}</td>` +
`<td class="py-2 px-3 text-right">${fmtSignedUSD(tGain, 0)}</td>` +
`<td class="py-2 px-3 text-right text-[#991B1B]">${fmtUSD(tTotST, 0)}</td>` +
`<td class="py-2 px-3 text-right text-[#15803D]">${fmtUSD(tTotLT, 0)}</td>` +
`<td class="py-2 px-3 text-right font-semibold">${fmtSignedUSD(tNetLT, 0)}</td>` +
`</tr>`;
});
targetBody.innerHTML = html;
}
return {
shares, buy, sell, buyFee, sellFee, divs, year, filing, otherGross, stateRatePct,
costBasis, netProceeds, capGain, breakEven, fedST, fedLT, niitTax, stateTax,
totST, totLT, holdSavings, netProfitST, netProfitLT, netRoiST, netRoiLT
};
}
function csvCell(v) {
const s = String(v);
return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function init() {
if (!byId("sp-shares")) return;
["sp-shares", "sp-buy", "sp-sell", "sp-buy-fee", "sp-sell-fee", "sp-dividends", "sp-income", "sp-state-tax"].forEach((id) => {
const el = byId(id);
if (el) el.addEventListener("input", calculate);
});
["sp-year", "sp-filing", "sp-std-ded"].forEach((id) => {
const el = byId(id);
if (el) el.addEventListener("change", calculate);
});
document.querySelectorAll("[data-sp-state]").forEach((btn) => {
btn.addEventListener("click", () => {
const inp = byId("sp-state-tax");
if (inp) inp.value = btn.getAttribute("data-sp-state") || "0";
calculate();
});
});
document.querySelectorAll("[data-sp-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const p = PRESETS[btn.getAttribute("data-sp-preset")];
if (!p) return;
byId("sp-shares").value = p.shares;
byId("sp-buy").value = p.buy;
byId("sp-sell").value = p.sell;
byId("sp-buy-fee").value = p.buyFee;
byId("sp-sell-fee").value = p.sellFee;
byId("sp-dividends").value = p.divs;
byId("sp-year").value = p.year;
byId("sp-filing").value = p.filing;
byId("sp-income").value = p.income;
byId("sp-std-ded").checked = p.stdDed;
byId("sp-state-tax").value = p.state;
calculate();
});
});
const csvBtn = byId("sp-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const r = calculate();
const rows = [
["Metric", "Short-Term (<= 365 Days)", "Long-Term (> 365 Days)"],
["Tax Year / Filing Status", r.year + " " + r.filing.toUpperCase(), r.year + " " + r.filing.toUpperCase()],
["Shares", r.shares, r.shares],
["Buy Price ($)", r.buy.toFixed(2), r.buy.toFixed(2)],
["Sell Price ($)", r.sell.toFixed(2), r.sell.toFixed(2)],
["Cost Basis ($)", r.costBasis.toFixed(2), r.costBasis.toFixed(2)],
["Net Sale Proceeds ($)", r.netProceeds.toFixed(2), r.netProceeds.toFixed(2)],
["Break-Even Share Price ($)", r.breakEven.toFixed(2), r.breakEven.toFixed(2)],
["Form 8949 Capital Gain / Loss ($)", r.capGain.toFixed(2), r.capGain.toFixed(2)],
["Federal Capital Gains Tax ($)", r.fedST.toFixed(2), r.fedLT.toFixed(2)],
["3.8% NIIT IRC 1411 ($)", r.niitTax.toFixed(2), r.niitTax.toFixed(2)],
["Estimated State Tax (" + r.stateRatePct + "%)", r.stateTax.toFixed(2), r.stateTax.toFixed(2)],
["Total Estimated Tax ($)", r.totST.toFixed(2), r.totLT.toFixed(2)],
["Net After-Tax Profit ($)", r.netProfitST.toFixed(2), r.netProfitLT.toFixed(2)],
["After-Tax ROI (%)", r.netRoiST.toFixed(1) + "%", r.netRoiLT.toFixed(1) + "%"],
];
const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-us-stock-profit-tax-summary.csv";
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