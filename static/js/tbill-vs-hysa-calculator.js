(function () {
"use strict";
const FUNDS = {
SGOV: {
code: "SGOV",
name: "iShares 0-3 Month Treasury ETF",
shortName: "SGOV (iShares 0-3M Treasury)",
yield: 4.03,
er: "0.09%",
exemptPct: 95.14,
passes50: true,
inLeaderboard: true,
},
VBIL: {
code: "VBIL",
name: "Vanguard 0-3 Month T-Bill ETF",
shortName: "VBIL (Vanguard 0-3M T-Bill)",
yield: 4.05,
er: "0.06%",
exemptPct: 100.0,
passes50: true,
inLeaderboard: true,
},
USFR: {
code: "USFR",
name: "WisdomTree Floating Rate Treasury",
shortName: "USFR (WisdomTree FRN)",
yield: 4.18,
er: "0.15%",
exemptPct: 99.95,
passes50: true,
inLeaderboard: true,
},
VUSXX: {
code: "VUSXX",
name: "Vanguard Treasury Money Market",
shortName: "VUSXX (Vanguard Treasury MMF)",
yield: 4.15,
er: "0.07%",
exemptPct: 100.0,
passes50: true,
inLeaderboard: true,
},
TBILL3M: {
code: "TBILL3M",
name: "Direct 3-Month U.S. T-Bill",
shortName: "Direct 3M U.S. T-Bill",
yield: 4.46,
er: "0.00%",
exemptPct: 100.0,
passes50: true,
inLeaderboard: true,
},
BIL: {
code: "BIL",
name: "SPDR 1-3 Month T-Bill ETF",
shortName: "BIL (SPDR 1-3M T-Bill)",
yield: 4.01,
er: "0.14%",
exemptPct: 99.0,
passes50: true,
inLeaderboard: false,
},
FDLXX: {
code: "FDLXX",
name: "Fidelity Treasury Only MMF",
shortName: "FDLXX (Fidelity Treasury MMF)",
yield: 3.7,
er: "0.42%",
exemptPct: 98.67,
passes50: true,
inLeaderboard: true,
},
SPAXX: {
code: "SPAXX",
name: "Fidelity Gov. MMF",
shortName: "SPAXX (Fidelity Gov. MMF)",
yield: 3.79,
er: "0.42%",
exemptPct: 50.9,
passes50: false,
inLeaderboard: true,
},
};
const STATES = {
AL: { name: "Alabama", rate: 5.0, note: "2%–5.0% marginal" },
AK: { name: "Alaska", rate: 0.0, note: "No state income tax" },
AZ: { name: "Arizona", rate: 2.5, note: "Flat 2.50%" },
AR: { name: "Arkansas", rate: 3.9, note: "Top 3.90%" },
CA: { name: "California", rate: 9.3, note: "9.3%–13.3% (50% Rule)" },
CO: { name: "Colorado", rate: 4.4, note: "Flat 4.40%" },
CT: { name: "Connecticut", rate: 6.99, note: "Top 6.99% (50% Rule)" },
DE: { name: "Delaware", rate: 6.6, note: "Top 6.60%" },
DC: { name: "District of Columbia", rate: 10.75, note: "Top 10.75%" },
FL: { name: "Florida", rate: 0.0, note: "No state income tax" },
GA: { name: "Georgia", rate: 5.09, note: "Flat 5.09%" },
HI: { name: "Hawaii", rate: 11.0, note: "Top 11.00%" },
ID: { name: "Idaho", rate: 5.3, note: "Flat 5.30%" },
IL: { name: "Illinois", rate: 4.95, note: "Flat 4.95%" },
IN: { name: "Indiana", rate: 2.95, note: "Flat 2.95%" },
IA: { name: "Iowa", rate: 3.8, note: "Flat 3.80%" },
KS: { name: "Kansas", rate: 5.58, note: "Top 5.58%" },
KY: { name: "Kentucky", rate: 3.5, note: "Flat 3.50%" },
LA: { name: "Louisiana", rate: 3.0, note: "Flat 3.00%" },
ME: { name: "Maine", rate: 7.15, note: "Top 7.15%" },
MD: { name: "Maryland", rate: 5.75, note: "Top 5.75% (+county)" },
MA: { name: "Massachusetts", rate: 5.0, note: "Flat 5.00% (+4% surtax >$1M)" },
MI: { name: "Michigan", rate: 4.25, note: "Flat 4.25%" },
MN: { name: "Minnesota", rate: 9.85, note: "Top 9.85%" },
MS: { name: "Mississippi", rate: 4.0, note: "Flat 4.00%" },
MO: { name: "Missouri", rate: 4.7, note: "Top 4.70%" },
MT: { name: "Montana", rate: 5.9, note: "Top 5.90%" },
NE: { name: "Nebraska", rate: 4.55, note: "Top 4.55%" },
NV: { name: "Nevada", rate: 0.0, note: "No state income tax" },
NH: { name: "New Hampshire", rate: 0.0, note: "No state income tax" },
NJ: { name: "New Jersey", rate: 8.97, note: "8.97%–10.75%" },
NM: { name: "New Mexico", rate: 5.9, note: "Top 5.90%" },
NY: { name: "New York", rate: 6.85, note: "6.85%–10.9% (50% Rule)" },
NC: { name: "North Carolina", rate: 3.99, note: "Flat 3.99%" },
ND: { name: "North Dakota", rate: 2.5, note: "Top 2.50%" },
OH: { name: "Ohio", rate: 2.75, note: "Top 2.75%" },
OK: { name: "Oklahoma", rate: 4.5, note: "Top 4.50%" },
OR: { name: "Oregon", rate: 9.9, note: "Top 9.90%" },
PA: { name: "Pennsylvania", rate: 3.07, note: "Flat 3.07%" },
RI: { name: "Rhode Island", rate: 5.99, note: "Top 5.99%" },
SC: { name: "South Carolina", rate: 6.2, note: "Top 6.20%" },
SD: { name: "South Dakota", rate: 0.0, note: "No state income tax" },
TN: { name: "Tennessee", rate: 0.0, note: "No state income tax" },
TX: { name: "Texas", rate: 0.0, note: "No state income tax" },
UT: { name: "Utah", rate: 4.5, note: "Flat 4.50%" },
VT: { name: "Vermont", rate: 8.75, note: "Top 8.75%" },
VA: { name: "Virginia", rate: 5.75, note: "Top 5.75%" },
WA: { name: "Washington", rate: 0.0, note: "No state income tax on interest" },
WV: { name: "West Virginia", rate: 4.82, note: "Top 4.82%" },
WI: { name: "Wisconsin", rate: 7.65, note: "Top 7.65%" },
WY: { name: "Wyoming", rate: 0.0, note: "No state income tax" },
};
const RULE_50_STATES = new Set(["CA", "CT", "NY"]);
const BASE = {
cash: 50000,
fund: "SGOV",
etfYield: 4.03,
exemptPct: 95.14,
hysaApy: 4.0,
state: "CA",
stateRate: 9.3,
localRate: 0.0,
fedRate: "24",
niit: false,
};
const PRESETS = {
ca: { ...BASE },
nyc: {
cash: 100000,
fund: "USFR",
etfYield: 4.18,
exemptPct: 99.95,
hysaApy: 4.25,
state: "NY",
stateRate: 6.85,
localRate: 3.876,
fedRate: "35",
niit: true,
},
catop: {
cash: 250000,
fund: "TBILL3M",
etfYield: 4.46,
exemptPct: 100.0,
hysaApy: 4.6,
state: "CA",
stateRate: 13.3,
localRate: 0.0,
fedRate: "37",
niit: true,
},
tx: {
cash: 50000,
fund: "VBIL",
etfYield: 4.05,
exemptPct: 100.0,
hysaApy: 4.25,
state: "TX",
stateRate: 0.0,
localRate: 0.0,
fedRate: "24",
niit: false,
},
};
function byId(id) {
return document.getElementById(id);
}
function cleanZero(v, dec) {
const eps = 0.5 * Math.pow(10, -dec);
return Math.abs(v) < eps ? 0 : v;
}
function fmtUSD(v, dec) {
const d = typeof dec === "number" ? dec : 2;
if (!Number.isFinite(v)) return "—";
const c = cleanZero(v, d);
const abs = Math.abs(c).toLocaleString("en-US", {
minimumFractionDigits: d,
maximumFractionDigits: d,
});
return (c < 0 ? "-$" : "$") + abs;
}
function fmtSignedUSD(v, dec) {
const d = typeof dec === "number" ? dec : 2;
if (!Number.isFinite(v)) return "—";
const c = cleanZero(v, d);
const abs = Math.abs(c).toLocaleString("en-US", {
minimumFractionDigits: d,
maximumFractionDigits: d,
});
if (c > 0) return "+$" + abs;
if (c < 0) return "-$" + abs;
return "$" + abs;
}
function fmtPct(v, dec) {
const d = typeof dec === "number" ? dec : 2;
if (!Number.isFinite(v)) return "—";
const c = cleanZero(v, d);
return c.toFixed(d) + "%";
}
function fmtSignedBps(v) {
if (!Number.isFinite(v)) return "—";
const r = Math.round(v);
if (r > 0) return `+${r} bps`;
if (r < 0) return `${r} bps`;
return "0 bps";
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
function setText(id, txt) {
const el = byId(id);
if (el) el.textContent = txt;
}
function resetBase() {
if (byId("th-cash")) byId("th-cash").value = BASE.cash;
if (byId("th-fund")) byId("th-fund").value = BASE.fund;
if (byId("th-etf-yield")) byId("th-etf-yield").value = BASE.etfYield.toFixed(2);
if (byId("th-exempt-pct")) byId("th-exempt-pct").value = BASE.exemptPct.toFixed(2);
if (byId("th-hysa-apy")) byId("th-hysa-apy").value = BASE.hysaApy.toFixed(2);
if (byId("th-state")) byId("th-state").value = BASE.state;
if (byId("th-state-rate")) byId("th-state-rate").value = BASE.stateRate.toFixed(2);
if (byId("th-local-rate")) byId("th-local-rate").value = BASE.localRate.toFixed(2);
if (byId("th-fed-rate")) byId("th-fed-rate").value = BASE.fedRate;
if (byId("th-niit")) byId("th-niit").checked = BASE.niit;
}
function computeVehicle(cash, yPct, exemptPct, passes50, hysaApy, fedPct, niitOn, statePct, localPct, stateCode) {
const tf = (fedPct + (niitOn ? 3.8 : 0)) / 100;
const ts = (statePct + localPct) / 100;
const fails50 = RULE_50_STATES.has(stateCode) && !passes50;
const effectiveExempt = fails50 ? 0 : Math.min(1, Math.max(0, exemptPct / 100));
const hysaTaxRate = Math.min(0.99, tf + ts);
const etfTaxRate = Math.min(0.99, tf + ts * (1 - effectiveExempt));
const etfAfterYield = yPct * (1 - etfTaxRate);
const hysaAfterYield = hysaApy * (1 - hysaTaxRate);
const teyHysa = 1 - hysaTaxRate > 0 ? (yPct * (1 - etfTaxRate)) / (1 - hysaTaxRate) : NaN;
const etfNetUSD = cash * (etfAfterYield / 100);
const hysaNetUSD = cash * (hysaAfterYield / 100);
const advUSD = etfNetUSD - hysaNetUSD;
const advBps = (etfAfterYield - hysaAfterYield) * 100;
const stateTaxSaved = cash * (yPct / 100) * ts * effectiveExempt;
return {
tf,
ts,
fails50,
effectiveExemptPct: effectiveExempt * 100,
hysaTaxRate,
etfTaxRate,
etfAfterYield,
hysaAfterYield,
teyHysa,
etfNetUSD,
hysaNetUSD,
advUSD,
advBps,
stateTaxSaved,
};
}
function readInputs() {
const cash = numVal("th-cash", BASE.cash, 0, 100000000);
const fundCode = (byId("th-fund") && byId("th-fund").value) || BASE.fund;
const fundMeta = FUNDS[fundCode] || FUNDS.SGOV;
const etfYield = numVal("th-etf-yield", fundMeta.yield, 0, 20);
const exemptPct = numVal("th-exempt-pct", fundMeta.exemptPct, 0, 100);
const hysaApy = numVal("th-hysa-apy", BASE.hysaApy, 0, 20);
const stateCode = (byId("th-state") && byId("th-state").value) || BASE.state;
const statePct = numVal("th-state-rate", BASE.stateRate, 0, 20);
const localPct = numVal("th-local-rate", BASE.localRate, 0, 10);
const fedPct = numVal("th-fed-rate", 24, 0, 40);
const niitOn = Boolean(byId("th-niit") && byId("th-niit").checked);
return { cash, fundCode, fundMeta, etfYield, exemptPct, hysaApy, stateCode, statePct, localPct, fedPct, niitOn };
}
function renderLeaderboard(p) {
const tbody = byId("th-leaderboard-body");
if (!tbody) return [];
const rows = [];
Object.values(FUNDS).forEach((f) => {
if (!f.inLeaderboard && f.code !== p.fundCode) return;
const useYield = f.code === p.fundCode ? p.etfYield : f.yield;
const useExempt = f.code === p.fundCode ? p.exemptPct : f.exemptPct;
const c = computeVehicle(p.cash, useYield, useExempt, f.passes50, p.hysaApy, p.fedPct, p.niitOn, p.statePct, p.localPct, p.stateCode);
rows.push({
label: f.shortName,
code: f.code,
yield: useYield,
er: f.er,
effExempt: c.effectiveExemptPct,
afterYield: c.etfAfterYield,
netUSD: c.etfNetUSD,
tey: c.teyHysa,
fails50: c.fails50,
isHysa: false,
});
});
const hc = computeVehicle(p.cash, p.etfYield, p.exemptPct, p.fundMeta.passes50, p.hysaApy, p.fedPct, p.niitOn, p.statePct, p.localPct, p.stateCode);
rows.push({
label: `Your HYSA (${fmtPct(p.hysaApy, 2)} APY)`,
code: "HYSA",
yield: p.hysaApy,
er: "0.00%",
effExempt: 0.0,
afterYield: hc.hysaAfterYield,
netUSD: hc.hysaNetUSD,
tey: p.hysaApy,
fails50: false,
isHysa: true,
});
rows.sort((a, b) => b.afterYield - a.afterYield);
tbody.innerHTML = rows
.map((r) => {
const trClass = r.fails50
? "bg-[#FEF2F2]"
: r.isHysa
? "bg-[#FEF3C7]/40"
: r.code === p.fundCode
? "bg-[#F0FDF4]"
: "";
const warnBadge = r.fails50
? ` <span class="font-mono text-[10px] font-bold text-[#991B1B] uppercase">(0% ${p.stateCode})</span>`
: "";
return `<tr class="${trClass}">
<td class="py-2 px-3 font-semibold text-[#1C1917]">${r.label}${warnBadge}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${fmtPct(r.yield, 2)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${r.er}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums ${r.fails50 ? "text-[#991B1B] font-bold" : ""}">${fmtPct(r.effExempt, 2)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums font-bold text-[#15803D]">${fmtPct(r.afterYield, 2)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums font-semibold">${fmtUSD(r.netUSD, 2)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums font-bold text-[#1D4ED8]">${fmtPct(r.tey, 2)}</td>
</tr>`;
})
.join("");
return rows;
}
function calculate() {
const p = readInputs();
const res = computeVehicle(p.cash, p.etfYield, p.exemptPct, p.fundMeta.passes50, p.hysaApy, p.fedPct, p.niitOn, p.statePct, p.localPct, p.stateCode);
const stInfo = STATES[p.stateCode];
if (stInfo) setText("th-state-note", stInfo.note);
const warnEl = byId("th-spaxx-warning");
if (warnEl) {
if (res.fails50) {
warnEl.classList.remove("hidden");
setText(
"th-spaxx-warning-text",
`${p.fundCode} (${p.fundMeta.exemptPct.toFixed(2)}% U.S. gov. obligations) fails the ${p.stateCode} 50% quarter-end asset threshold rule. Its effective state-tax exemption is forced to 0.00% for ${p.stateCode} residents. Switch to SGOV, VBIL, USFR, VUSXX, or FDLXX to keep your state tax deduction.`
);
} else {
warnEl.classList.add("hidden");
}
}
setText("res-tey", fmtPct(res.teyHysa, 2));
setText(
"res-tey-sub",
`An HYSA must pay ${fmtPct(res.teyHysa, 2)} APY to match ${fmtPct(p.etfYield, 2)} ${p.fundCode} after taxes`
);
const winnerEl = byId("res-winner");
if (winnerEl) {
if (p.cash === 0 && Math.abs(res.advBps) >= 0.5) {
const bpsWinner = res.advBps > 0 ? p.fundCode : "HYSA";
winnerEl.textContent = `${bpsWinner} Wins (+${Math.abs(Math.round(res.advBps))} bps)`;
winnerEl.className = `font-mono text-[22px] sm:text-[24px] font-extrabold ${res.advBps > 0 ? "text-[#15803D]" : "text-[#1D4ED8]"} tabular-nums mt-1`;
} else if (Math.abs(res.advUSD) < 0.01) {
winnerEl.textContent = "Tie ($0.00/yr)";
winnerEl.className = "font-mono text-[22px] sm:text-[24px] font-extrabold text-[#1C1917] tabular-nums mt-1";
} else if (res.advUSD > 0) {
winnerEl.textContent = `${p.fundCode} Wins (${fmtSignedUSD(res.advUSD, 2)}/yr)`;
winnerEl.className = "font-mono text-[22px] sm:text-[24px] font-extrabold text-[#15803D] tabular-nums mt-1";
} else {
winnerEl.textContent = `HYSA Wins (+${fmtUSD(Math.abs(res.advUSD), 2)}/yr)`;
winnerEl.className = "font-mono text-[22px] sm:text-[24px] font-extrabold text-[#1D4ED8] tabular-nums mt-1";
}
}
setText(
"res-winner-sub",
`${fmtSignedBps(res.advBps)} after-tax edge on ${fmtUSD(p.cash, 0)}`
);
setText("res-etf-net", fmtPct(res.etfAfterYield, 2));
setText(
"res-etf-net-sub",
`${fmtUSD(res.etfNetUSD, 2)}/yr net • ${fmtUSD(res.stateTaxSaved, 2)} state tax saved`
);
setText("res-hysa-net", fmtPct(res.hysaAfterYield, 2));
setText(
"res-hysa-net-sub",
`${fmtUSD(res.hysaNetUSD, 2)}/yr net • ${fmtPct(res.hysaTaxRate * 100, 1)} combined tax drag`
);
const maxYield = Math.max(6.0, p.etfYield, res.teyHysa, p.hysaApy) * 1.05;
const setBar = (id, valId, val) => {
const b = byId(id);
if (b) b.style.width = `${Math.min(100, Math.max(0, (val / maxYield) * 100)).toFixed(1)}%`;
setText(valId, fmtPct(val, 2));
};
setBar("th-bar-pre", "th-val-pre", p.etfYield);
setBar("th-bar-etf-net", "th-val-etf-net", res.etfAfterYield);
setBar("th-bar-hysa-net", "th-val-hysa-net", res.hysaAfterYield);
setBar("th-bar-tey", "th-val-tey", Number.isFinite(res.teyHysa) ? res.teyHysa : 0);
const rows = renderLeaderboard(p);
return { p, res, rows };
}
function exportCSV() {
const { p, rows } = calculate();
const out = [
["State", "State Rate %", "Local Rate %", "Fed Rate %", "NIIT 3.8%", "Cash Balance ($)", "HYSA APY %"],
[p.stateCode, p.statePct.toFixed(2), p.localPct.toFixed(3), p.fedPct.toFixed(0), p.niitOn ? "Yes" : "No", p.cash.toFixed(2), p.hysaApy.toFixed(2)],
[],
["Vehicle", "Headline Yield %", "Expense Ratio", "Effective State-Exempt %", "After-Tax Yield %", "Annual Net Income ($)", "Tax-Equiv HYSA APY %"],
];
rows.forEach((r) => {
out.push([
r.label,
r.yield.toFixed(2),
r.er,
r.effExempt.toFixed(2),
r.afterYield.toFixed(2),
r.netUSD.toFixed(2),
Number.isFinite(r.tey) ? r.tey.toFixed(2) : "—",
]);
});
const csv = out.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = `stockunboxed-tbill-vs-hysa-${p.stateCode.toLowerCase()}.csv`;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function init() {
const fundEl = byId("th-fund");
if (fundEl) {
fundEl.addEventListener("change", () => {
const meta = FUNDS[fundEl.value];
if (meta) {
if (byId("th-etf-yield")) byId("th-etf-yield").value = meta.yield.toFixed(2);
if (byId("th-exempt-pct")) byId("th-exempt-pct").value = meta.exemptPct.toFixed(2);
}
calculate();
});
}
const stateEl = byId("th-state");
if (stateEl) {
stateEl.addEventListener("change", () => {
const info = STATES[stateEl.value];
if (info && byId("th-state-rate")) {
byId("th-state-rate").value = info.rate.toFixed(2);
}
if (stateEl.value !== "NY" && byId("th-local-rate") && parseFloat(byId("th-local-rate").value) === 3.876) {
byId("th-local-rate").value = "0.00";
}
calculate();
});
}
const nycBtn = byId("th-nyc-btn");
if (nycBtn) {
nycBtn.addEventListener("click", () => {
if (byId("th-state")) byId("th-state").value = "NY";
if (byId("th-state-rate")) byId("th-state-rate").value = "6.85";
if (byId("th-local-rate")) byId("th-local-rate").value = "3.876";
calculate();
});
}
["th-cash", "th-etf-yield", "th-exempt-pct", "th-hysa-apy", "th-state-rate", "th-local-rate", "th-fed-rate", "th-niit"].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-th-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const p = PRESETS[btn.getAttribute("data-th-preset")];
if (!p) return;
resetBase();
if (byId("th-cash")) byId("th-cash").value = p.cash;
if (byId("th-fund")) byId("th-fund").value = p.fund;
if (byId("th-etf-yield")) byId("th-etf-yield").value = p.etfYield.toFixed(2);
if (byId("th-exempt-pct")) byId("th-exempt-pct").value = p.exemptPct.toFixed(2);
if (byId("th-hysa-apy")) byId("th-hysa-apy").value = p.hysaApy.toFixed(2);
if (byId("th-state")) byId("th-state").value = p.state;
if (byId("th-state-rate")) byId("th-state-rate").value = p.stateRate.toFixed(2);
if (byId("th-local-rate")) byId("th-local-rate").value = p.localRate.toFixed(3).replace(/0$/, "");
if (byId("th-fed-rate")) byId("th-fed-rate").value = p.fedRate;
if (byId("th-niit")) byId("th-niit").checked = p.niit;
calculate();
});
});
const csvBtn = byId("th-csv-btn");
if (csvBtn) csvBtn.addEventListener("click", exportCSV);
calculate();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();