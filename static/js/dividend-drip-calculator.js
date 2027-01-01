(function () {
"use strict";
const FREQ_M = { annual: 1, semiannual: 2, quarterly: 4, monthly: 12 };
const PRESETS = {
balanced:  { principal: 25000, price: 100,   monthly: 500, yieldPct: 4.0,  divGrowth: 6.0, pxGrowth: 5.0, years: 20, freq: "quarterly", tax: 15.0 },
growth:    { principal: 25000, price: 100,   monthly: 500, yieldPct: 3.7,  divGrowth: 8.0, pxGrowth: 5.0, years: 20, freq: "quarterly", tax: 15.0 },
reit:      { principal: 25000, price: 100,   monthly: 500, yieldPct: 5.5,  divGrowth: 3.5, pxGrowth: 2.5, years: 20, freq: "monthly",   tax: 24.0 },
roth:      { principal: 25000, price: 100,   monthly: 625, yieldPct: 4.0,  divGrowth: 6.0, pxGrowth: 5.0, years: 20, freq: "quarterly", tax: 0.0 },
schd_base: { principal: 10000, price: 34.52, monthly: 0,   yieldPct: 3.06, divGrowth: 7.1, pxGrowth: 7.0, years: 10, freq: "quarterly", tax: 15.0 },
schd_slow: { principal: 10000, price: 34.52, monthly: 0,   yieldPct: 3.06, divGrowth: 0.8, pxGrowth: 5.0, years: 10, freq: "quarterly", tax: 15.0 }
};
function el(id) {
return document.getElementById(id);
}
function fmtUSD(n, decimals = 0) {
if (!Number.isFinite(n)) return "—";
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
minimumFractionDigits: decimals,
maximumFractionDigits: decimals
}).format(n);
}
function fmtNum(n, decimals = 2) {
if (!Number.isFinite(n)) return "—";
return new Intl.NumberFormat("en-US", {
minimumFractionDigits: decimals,
maximumFractionDigits: decimals
}).format(n);
}
let latestRows = [];
function calculate() {
const principal = Math.max(0, parseFloat(el("drip-principal")?.value || "25000") || 0);
const sharePrice = Math.max(0.01, parseFloat(el("drip-share-price")?.value || "100") || 100);
const monthlyContrib = Math.max(0, parseFloat(el("drip-monthly-contrib")?.value || "500") || 0);
const yieldPct = Math.max(0, Math.min(30, parseFloat(el("drip-yield")?.value || "4.0") || 0));
const divGrowthPct = Math.max(-20, Math.min(30, parseFloat(el("drip-div-growth")?.value || "6.0") || 0));
const priceGrowthPct = Math.max(-20, Math.min(30, parseFloat(el("drip-price-growth")?.value || "5.0") || 0));
const years = Math.max(1, Math.min(40, Math.round(parseFloat(el("drip-years")?.value || "20") || 20)));
const freq = el("drip-freq")?.value || "quarterly";
const taxRatePct = Math.max(0, Math.min(50, parseFloat(el("drip-tax-rate")?.value || "15.0") || 0));
const targetMonthly = Math.max(0, parseFloat(el("drip-target-monthly")?.value || "1000") || 0);
const m = FREQ_M[freq] || 4;
const initShares = principal / sharePrice;
if (el("drip-init-shares")) el("drip-init-shares").textContent = `${fmtNum(initShares, 2)} shares`;
if (el("drip-annual-contrib-lbl")) el("drip-annual-contrib-lbl").textContent = `${fmtUSD(monthlyContrib * 12)}/yr`;
const dps1 = sharePrice * (yieldPct / 100.0);
const contribPer = (monthlyContrib * 12.0) / m;
let shD = initShares;
let shN = initShares;
let shTF = initShares;
let cashN = 0.0;
let totalContrib = principal;
let totalTaxPaid = 0.0;
latestRows = [];
let html = "";
for (let y = 1; y <= years; y++) {
const dpsY = dps1 * Math.pow(1.0 + divGrowthPct / 100.0, y - 1);
const dpsPer = dpsY / m;
let yrGrossD = 0.0;
let yrNetD = 0.0;
for (let p = 1; p <= m; p++) {
const k = (y - 1) * m + p;
const pxS = sharePrice * Math.pow(1.0 + priceGrowthPct / 100.0, (k - 1) / m);
const pxE = sharePrice * Math.pow(1.0 + priceGrowthPct / 100.0, k / m);
const addSh = contribPer / pxS;
shD += addSh;
shN += addSh;
shTF += addSh;
totalContrib += contribPer;
const gd = shD * dpsPer;
const td = gd * (taxRatePct / 100.0);
const nd = gd - td;
shD += nd / pxE;
yrGrossD += gd;
yrNetD += nd;
totalTaxPaid += td;
cashN += (shN * dpsPer) * (1.0 - taxRatePct / 100.0);
const gtf = shTF * dpsPer;
shTF += gtf / pxE;
}
const endPx = sharePrice * Math.pow(1.0 + priceGrowthPct / 100.0, y);
const dripVal = shD * endPx;
const noDripVal = shN * endPx + cashN;
const taxFreeVal = shTF * endPx;
const yocGross = totalContrib > 0 ? (yrGrossD / totalContrib) * 100.0 : 0;
latestRows.push({
year: y,
contrib: totalContrib,
shares: shD,
netDiv: yrNetD,
grossDiv: yrGrossD,
yoc: yocGross,
dripVal,
noDripVal,
taxFreeVal,
endPx
});
const cls = y === years ? "bg-[#DCFCE7]/50 font-semibold" : "hover:bg-[#FAF8F5]";
html += `<tr class="${cls}">
<td class="py-2 px-3 font-mono text-[#1C1917]">Year ${y}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtUSD(totalContrib)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtNum(shD, 2)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtUSD(yrNetD)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${yocGross.toFixed(2)}%</td>
<td class="py-2 px-3 text-right font-mono tabular-nums font-semibold text-[#15803D]">${fmtUSD(dripVal)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtUSD(noDripVal)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtUSD(taxFreeVal)}</td>
</tr>`;
}
const tbody = el("drip-schedule-body");
if (tbody) tbody.innerHTML = html;
const last = latestRows[latestRows.length - 1];
if (last) {
const gainPct = last.contrib > 0 ? (last.dripVal / last.contrib - 1.0) * 100.0 : 0;
const gainStr = `${gainPct >= 0 ? "+" : ""}${gainPct.toFixed(1)}%`;
const dripAdv = last.dripVal - last.noDripVal;
const dripAdvStr = `${dripAdv >= 0 ? "+" : ""}${fmtUSD(dripAdv)}`;
const taxDrag = last.taxFreeVal - last.dripVal;
const taxLbl = `${Number.isInteger(taxRatePct) ? taxRatePct.toFixed(0) : taxRatePct.toFixed(1)}%`;
if (el("res-net-div-lbl")) el("res-net-div-lbl").textContent = `Year ${years} Net Dividend Income`;
if (el("drip-schedule-heading")) el("drip-schedule-heading").textContent = `${years}-Year Dividend & DRIP Compounding Schedule`;
if (el("drip-schedule-sub")) el("drip-schedule-sub").textContent = `${fmtUSD(principal)} initial, ${fmtUSD(monthlyContrib)}/mo, ${yieldPct.toFixed(2)}% yield, ${divGrowthPct.toFixed(1)}% div growth, ${priceGrowthPct.toFixed(1)}% price growth, ${freq} DRIP, ${taxLbl} tax.`;
if (el("res-drip-val")) el("res-drip-val").textContent = fmtUSD(last.dripVal);
if (el("res-drip-sub")) el("res-drip-sub").textContent = `${fmtNum(last.shares, 2)} shares @ ${fmtUSD(last.endPx, 2)} • ${gainStr} vs. ${fmtUSD(last.contrib)} contributed`;
if (el("res-net-div")) el("res-net-div").textContent = `${fmtUSD(last.netDiv)} / yr`;
if (el("res-net-div-sub")) el("res-net-div-sub").textContent = `${fmtUSD(last.netDiv / 12)} / mo after-tax • ${fmtUSD(last.grossDiv)} gross • ${last.yoc.toFixed(2)}% YoC`;
if (el("res-drip-adv")) el("res-drip-adv").textContent = dripAdvStr;
if (el("res-drip-adv-sub")) el("res-drip-adv-sub").textContent = `${fmtUSD(last.dripVal)} DRIP vs. ${fmtUSD(last.noDripVal)} No-DRIP Cash`;
if (el("res-tax-drag")) el("res-tax-drag").textContent = taxDrag > 0.5 ? `−${fmtUSD(taxDrag)}` : "$0";
if (el("res-tax-drag-sub")) el("res-tax-drag-sub").textContent = `${fmtUSD(last.taxFreeVal)} Roth 0% vs. ${fmtUSD(last.dripVal)} Taxable ${taxLbl} • ${fmtUSD(totalTaxPaid)} direct dividend taxes paid`;
const totalVal = Math.max(1, last.dripVal);
const contribPct = Math.max(0, Math.min(100, (last.contrib / totalVal) * 100));
const gainBarPct = Math.max(0, 100 - contribPct);
if (el("drip-bar-contrib")) {
el("drip-bar-contrib").style.width = `${contribPct.toFixed(1)}%`;
el("drip-bar-contrib").textContent = contribPct >= 14 ? `Principal ${contribPct.toFixed(0)}%` : "";
}
if (el("drip-bar-gain")) {
el("drip-bar-gain").style.width = `${gainBarPct.toFixed(1)}%`;
el("drip-bar-gain").textContent = gainBarPct >= 14 ? `Growth & DRIP ${gainBarPct.toFixed(0)}%` : "";
}
if (el("drip-leg-contrib")) el("drip-leg-contrib").textContent = `Contributed Principal: ${fmtUSD(last.contrib)} (${contribPct.toFixed(1)}%)`;
if (el("drip-leg-gain")) el("drip-leg-gain").textContent = `Total Investment & DRIP Gain: ${fmtUSD(Math.max(0, last.dripVal - last.contrib))} (${gainBarPct.toFixed(1)}%)`;
}
const targetAnnual = targetMonthly * 12.0;
const netYield = (yieldPct / 100.0) * (1.0 - taxRatePct / 100.0);
const grossYield = yieldPct / 100.0;
const taxableNeed = netYield > 0 ? targetAnnual / netYield : 0;
const rothNeed = grossYield > 0 ? targetAnnual / grossYield : 0;
if (el("rev-target-annual-lbl")) el("rev-target-annual-lbl").textContent = `${fmtUSD(targetAnnual)}/yr`;
if (el("rev-taxable-need")) el("rev-taxable-need").textContent = netYield > 0 ? fmtUSD(taxableNeed) : "—";
if (el("rev-roth-need")) el("rev-roth-need").textContent = grossYield > 0 ? fmtUSD(rothNeed) : "—";
if (el("rev-cap-saved")) el("rev-cap-saved").textContent = (netYield > 0 && grossYield > 0) ? fmtUSD(Math.max(0, taxableNeed - rothNeed)) : "—";
}
function downloadCSV() {
const headers = [
"Year", "Total_Contributed_USD", "DRIP_Shares",
"Net_Annual_Dividend_USD", "Gross_Annual_Dividend_USD",
"Yield_On_Cost_Pct", "DRIP_Value_USD", "No_DRIP_Cash_USD", "Roth_0Pct_Value_USD"
];
const lines = [headers.join(",")];
latestRows.forEach((r) => {
lines.push([
r.year, Math.round(r.contrib), r.shares.toFixed(4),
Math.round(r.netDiv), Math.round(r.grossDiv),
r.yoc.toFixed(2), Math.round(r.dripVal),
Math.round(r.noDripVal), Math.round(r.taxFreeVal)
].join(","));
});
const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-dividend-drip-schedule.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function init() {
const ids = [
"drip-principal", "drip-share-price", "drip-monthly-contrib",
"drip-yield", "drip-div-growth", "drip-price-growth",
"drip-years", "drip-freq", "drip-tax-rate", "drip-target-monthly"
];
ids.forEach((id) => {
const node = el(id);
if (node) {
node.addEventListener("input", calculate);
node.addEventListener("change", calculate);
}
});
const yrsNum = el("drip-years");
const yrsRng = el("drip-years-range");
if (yrsNum && yrsRng) {
yrsNum.addEventListener("input", () => { yrsRng.value = yrsNum.value; });
yrsRng.addEventListener("input", () => { yrsNum.value = yrsRng.value; calculate(); });
}
document.querySelectorAll("[data-drip-tax]").forEach((btn) => {
btn.addEventListener("click", () => {
if (el("drip-tax-rate")) el("drip-tax-rate").value = btn.getAttribute("data-drip-tax");
calculate();
});
});
document.querySelectorAll("[data-drip-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const p = PRESETS[btn.getAttribute("data-drip-preset")];
if (!p) return;
if (el("drip-principal")) el("drip-principal").value = p.principal;
if (el("drip-share-price")) el("drip-share-price").value = p.price;
if (el("drip-monthly-contrib")) el("drip-monthly-contrib").value = p.monthly;
if (el("drip-yield")) el("drip-yield").value = p.yieldPct.toFixed(2);
if (el("drip-div-growth")) el("drip-div-growth").value = p.divGrowth.toFixed(1);
if (el("drip-price-growth")) el("drip-price-growth").value = p.pxGrowth.toFixed(1);
if (el("drip-years")) el("drip-years").value = p.years;
if (el("drip-years-range")) el("drip-years-range").value = p.years;
if (el("drip-freq")) el("drip-freq").value = p.freq;
if (el("drip-tax-rate")) el("drip-tax-rate").value = p.tax.toFixed(1);
calculate();
});
});
const csvBtn = el("drip-download-csv");
if (csvBtn) csvBtn.addEventListener("click", downloadCSV);
calculate();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();