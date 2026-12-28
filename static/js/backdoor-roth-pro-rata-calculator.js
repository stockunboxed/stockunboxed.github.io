(function () {
"use strict";
const BASE = {
line1: 7500,
line2: 0,
line4: 0,
dec31: 92500,
line7: 0,
line8: 7500,
fedRate: "32",
stateRate: 5.0,
revRollover: false,
};
const PRESETS = {
trap: { ...BASE },
clean12: {
line1: 7500,
line2: 0,
line4: 0,
dec31: 0,
line7: 0,
line8: 7512,
fedRate: "32",
stateRate: 5.0,
revRollover: false,
},
age50sep: {
line1: 8600,
line2: 0,
line4: 0,
dec31: 77400,
line7: 0,
line8: 8600,
fedRate: "35",
stateRate: 0.0,
revRollover: false,
},
doubleup: {
line1: 7500,
line2: 7500,
line4: 0,
dec31: 0,
line7: 0,
line8: 15000,
fedRate: "32",
stateRate: 0.0,
revRollover: false,
},
};
const MAGI_LIMITS = {
2027: {
single: [158000, 173000],
mfj: [250000, 260000],
mfs: [0, 10000],
},
2026: {
single: [153000, 168000],
mfj: [242000, 252000],
mfs: [0, 10000],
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
function fmtPct(v, dec) {
const d = typeof dec === "number" ? dec : 1;
if (!Number.isFinite(v)) return "—";
const c = cleanZero(v, d);
return c.toFixed(d) + "%";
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
if (byId("brp-line1")) byId("brp-line1").value = BASE.line1;
if (byId("brp-line2")) byId("brp-line2").value = BASE.line2;
if (byId("brp-line4")) byId("brp-line4").value = BASE.line4;
if (byId("brp-dec31")) byId("brp-dec31").value = BASE.dec31;
if (byId("brp-line7")) byId("brp-line7").value = BASE.line7;
if (byId("brp-line8")) byId("brp-line8").value = BASE.line8;
if (byId("brp-fed-rate")) byId("brp-fed-rate").value = BASE.fedRate;
if (byId("brp-state-rate")) byId("brp-state-rate").value = BASE.stateRate;
if (byId("brp-rev-rollover")) byId("brp-rev-rollover").checked = BASE.revRollover;
}
function computeForm8606(params) {
const line1 = Math.max(0, params.line1);
const line2 = Math.max(0, params.line2);
const line3 = line1 + line2;
const line4 = Math.min(line1, Math.max(0, params.line4));
const line5 = Math.max(0, line3 - line4);
const line6 = params.revRollover ? 0 : Math.max(0, params.rawDec31);
const line7 = Math.max(0, params.line7);
const line8 = Math.max(0, params.line8);
const line9 = line6 + line7 + line8;
const rawRatio = line9 > 0 ? Math.min(1, line5 / line9) : 0;
const line10Str = rawRatio.toFixed(4);
const line11 = Math.min(line5, line8 * rawRatio);
const line12 = Math.min(Math.max(0, line5 - line11), line7 * rawRatio);
const line13 = Math.min(line5, line11 + line12);
const line14 = Math.max(0, line3 - line13);
const line15c = Math.max(0, line7 - line12);
const line16 = line8;
const line17 = line11;
const line18 = Math.max(0, line16 - line17);
const totalTaxable = line15c + line18;
const fedTax = totalTaxable * (params.fedPct / 100);
const stateTax = totalTaxable * (params.statePct / 100);
const totalTax = fedTax + stateTax;
return {
line1,
line2,
line3,
line4,
line5,
line6,
line7,
line8,
line9,
rawRatio,
line10Str,
line11,
line12,
line13,
line14,
line15c,
line16,
line17,
line18,
totalTaxable,
fedTax,
stateTax,
totalTax,
};
}
function readInputs() {
const line1 = numVal("brp-line1", BASE.line1, 0, 100000);
const line2 = numVal("brp-line2", BASE.line2, 0, 10000000);
const line4 = Math.min(line1, numVal("brp-line4", BASE.line4, 0, 100000));
const rawDec31 = numVal("brp-dec31", BASE.dec31, 0, 100000000);
const line7 = numVal("brp-line7", BASE.line7, 0, 100000000);
const line8 = numVal("brp-line8", BASE.line8, 0, 100000000);
const fedPct = numVal("brp-fed-rate", 32, 0, 40);
const statePct = numVal("brp-state-rate", 5.0, 0, 15);
const revRollover = Boolean(byId("brp-rev-rollover") && byId("brp-rev-rollover").checked);
return { line1, line2, line4, rawDec31, line7, line8, fedPct, statePct, revRollover };
}
function calculate() {
const params = readInputs();
const res = computeForm8606(params);
const baseline = computeForm8606({ ...params, revRollover: false });
const withRollover = computeForm8606({ ...params, revRollover: true });
const rolloverSavings = Math.max(0, baseline.totalTax - withRollover.totalTax);
const taxFreePct = res.line8 > 0 ? Math.min(100, Math.max(0, (res.line17 / res.line8) * 100)) : 0;
const taxablePct = res.line8 > 0 ? Math.min(100, Math.max(0, 100 - taxFreePct)) : 0;
setText("res-line18", fmtUSD(res.line18, 2));
setText(
"res-line18-sub",
res.line8 > 0
? `${fmtPct(taxablePct, 1)} taxable • Reported on Form 1040 Line 4b`
: "No Roth conversion entered (Line 8 = $0)"
);
setText("res-total-tax", fmtUSD(res.totalTax, 2));
const line15cNote = res.line15c > 0 ? ` (incl. ${fmtUSD(res.line15c, 2)} Line 15c dist.)` : "";
setText(
"res-total-tax-sub",
`${fmtUSD(res.fedTax, 2)} Fed @ ${params.fedPct.toFixed(0)}% + ${fmtUSD(res.stateTax, 2)} State @ ${params.statePct.toFixed(1)}%${line15cNote}`
);
setText("res-tax-free", fmtUSD(res.line17, 2));
setText(
"res-tax-free-sub",
`${fmtPct(taxFreePct, 1)} tax-free • Line 10 Ratio: ${res.line10Str}`
);
setText("res-line14", fmtUSD(res.line14, 2));
setText(
"res-line14-sub",
res.line14 > 0
? "Copy to next year's Line 2 so you aren't taxed twice"
: "Zero unused basis remaining ($0.00 carryforward)"
);
const rrEl = byId("brp-rollover-savings");
if (rrEl) {
if (params.rawDec31 <= 0) {
rrEl.textContent = "Your Dec 31 pre-tax IRA balance is already $0.00 — no 401(k) reverse rollover needed.";
} else if (params.revRollover) {
rrEl.textContent = `Simulated Active: Rolling ${fmtUSD(params.rawDec31, 0)} into a 401(k) by Dec 31 cuts your 2027 tax from ${fmtUSD(baseline.totalTax, 2)} to ${fmtUSD(withRollover.totalTax, 2)} (Saves ${fmtUSD(rolloverSavings, 2)}).`;
} else {
rrEl.textContent = `Rolling ${fmtUSD(params.rawDec31, 0)} into a 401(k) by Dec 31 cuts your 2027 conversion tax from ${fmtUSD(baseline.totalTax, 2)} to ${fmtUSD(withRollover.totalTax, 2)} (Saves ${fmtUSD(rolloverSavings, 2)}).`;
}
}
const barFree = byId("brp-bar-free");
const barTax = byId("brp-bar-tax");
if (barFree && barTax) {
if (res.line8 <= 0) {
barFree.style.width = "100%";
barTax.style.width = "0%";
} else {
barFree.style.width = taxFreePct.toFixed(2) + "%";
barTax.style.width = taxablePct.toFixed(2) + "%";
}
}
setText("brp-leg-free", `Tax-Free Basis: ${fmtUSD(res.line17, 2)} (${fmtPct(taxFreePct, 1)})`);
setText("brp-leg-tax", `Taxable Pre-Tax Portion: ${fmtUSD(res.line18, 2)} (${fmtPct(taxablePct, 1)})`);
setText("f8606-l1", fmtUSD(res.line1, 2));
setText("f8606-l2", fmtUSD(res.line2, 2));
setText("f8606-l3", fmtUSD(res.line3, 2));
setText("f8606-l4", fmtUSD(res.line4, 2));
setText("f8606-l5", fmtUSD(res.line5, 2));
setText("f8606-l6", fmtUSD(res.line6, 2));
setText("f8606-l7", fmtUSD(res.line7, 2));
setText("f8606-l8", fmtUSD(res.line8, 2));
setText("f8606-l9", fmtUSD(res.line9, 2));
setText("f8606-l10", res.line10Str);
setText("f8606-l11", fmtUSD(res.line11, 2));
setText("f8606-l12", fmtUSD(res.line12, 2));
setText("f8606-l13", fmtUSD(res.line13, 2));
setText("f8606-l14", fmtUSD(res.line14, 2));
setText("f8606-l15c", fmtUSD(res.line15c, 2));
setText("f8606-l16", fmtUSD(res.line16, 2));
setText("f8606-l17", fmtUSD(res.line17, 2));
setText("f8606-l18", fmtUSD(res.line18, 2));
return { params, res, baseline, withRollover, rolloverSavings };
}
function updateEligibility() {
const yearEl = byId("brp-elig-year");
const statusEl = byId("brp-elig-status");
const magiEl = byId("brp-elig-magi");
const age50El = byId("brp-elig-age50");
if (!yearEl || !statusEl || !magiEl) return;
const year = yearEl.value === "2026" ? 2026 : 2027;
const status = statusEl.value || "single";
const magi = Math.max(0, parseFloat(magiEl.value) || 0);
const age50 = Boolean(age50El && age50El.checked);
const baseLimit = age50 ? 8600 : 7500;
const [lower, upper] = MAGI_LIMITS[year][status] || MAGI_LIMITS[2027].single;
const badgeEl = byId("brp-elig-badge");
const detailEl = byId("brp-elig-detail");
if (!badgeEl || !detailEl) return;
if (magi <= 0) {
badgeEl.textContent = "Taxable Compensation Required";
badgeEl.className = "inline-block px-2.5 py-1 font-mono text-[11px] font-bold uppercase bg-[#FEF3C7] text-[#92400E] border border-[#92400E]/30";
detailEl.textContent = `At $0 MAGI (${year}), IRS rules require taxable compensation (W-2 wages or net self-employment income) up to your ${fmtUSD(baseLimit, 0)} contribution amount—even when MAGI is $0 under Married Filing Separately.`;
} else if (magi >= upper) {
badgeEl.textContent = "Backdoor Roth Required";
badgeEl.className = "inline-block px-2.5 py-1 font-mono text-[11px] font-bold uppercase bg-[#FEE2E2] text-[#991B1B] border border-[#991B1B]/30";
detailEl.textContent = `At ${fmtUSD(magi, 0)} MAGI (${year}), direct Roth IRA contributions are $0 (phase-out ends at ${fmtUSD(upper, 0)}). Contribute ${fmtUSD(baseLimit, 0)} nondeductible to a Traditional IRA and convert to Roth.`;
} else if (magi <= lower) {
badgeEl.textContent = `Direct Roth Eligible (${fmtUSD(baseLimit, 0)})`;
badgeEl.className = "inline-block px-2.5 py-1 font-mono text-[11px] font-bold uppercase bg-[#DCFCE7] text-[#15803D] border border-[#15803D]/30";
detailEl.textContent = `At ${fmtUSD(magi, 0)} MAGI (${year}), you qualify for the full ${fmtUSD(baseLimit, 0)} direct Roth IRA contribution (phase-out begins above ${fmtUSD(lower, 0)}) — no Backdoor conversion needed.`;
} else {
const reduction = baseLimit * ((magi - lower) / (upper - lower));
const rawAllowed = Math.max(0, baseLimit - reduction);
const roundedAllowed = rawAllowed > 0 ? Math.max(200, Math.ceil(rawAllowed / 10) * 10) : 0;
const clampedAllowed = Math.min(baseLimit, roundedAllowed);
badgeEl.textContent = `Partial Direct Roth Allowed (${fmtUSD(clampedAllowed, 0)})`;
badgeEl.className = "inline-block px-2.5 py-1 font-mono text-[11px] font-bold uppercase bg-[#FEF3C7] text-[#92400E] border border-[#92400E]/30";
detailEl.textContent = `Inside the ${year} phase-out band (${fmtUSD(lower, 0)}–${fmtUSD(upper, 0)}), your reduced direct Roth limit is ${fmtUSD(clampedAllowed, 0)} (IRS Pub. 590-A rounding). Many filers contribute the full ${fmtUSD(baseLimit, 0)} via Backdoor Roth to avoid excess-contribution risk if year-end income rises.`;
}
}
function exportCSV() {
const { params, res } = calculate();
const rows = [
["Form 8606 Line", "Description", "Amount / Value", "IRS Source / Destination"],
["Line 1", "Nondeductible Traditional IRA contribution", res.line1.toFixed(2), "Form 5498 Box 1"],
["Line 2", "Prior-year Traditional IRA basis carryforward", res.line2.toFixed(2), "Prior Form 8606 Line 14"],
["Line 3", "Total basis (Line 1 + Line 2)", res.line3.toFixed(2), "Calculated"],
["Line 4", "Portion of Line 1 contributed Jan 1 - Apr 15 next year", res.line4.toFixed(2), "Timing adjustment"],
["Line 5", "Available basis for current-year ratio (Line 3 - Line 4)", res.line5.toFixed(2), "Calculated"],
["Line 6", "Dec 31 value of ALL Trad / Rollover / SEP / SIMPLE IRAs", res.line6.toFixed(2), params.revRollover ? "Form 5498 Box 5 (401k Reverse Rollover = $0)" : "Form 5498 Box 5"],
["Line 7", "Other non-converted Traditional IRA distributions", res.line7.toFixed(2), "Form 1099-R Box 1"],
["Line 8", "Net amount converted to Roth IRA in calendar year", res.line8.toFixed(2), "Form 1099-R Box 1 / Form 5498 Box 3"],
["Line 9", "Total IRA pool (Line 6 + Line 7 + Line 8)", res.line9.toFixed(2), "Calculated"],
["Line 10", "Pro-rata nontaxable ratio (Line 5 / Line 9)", res.line10Str, "Rounded >= 3 decimal places"],
["Line 11", "Nontaxable portion of Roth conversion (Line 8 x Line 10)", res.line11.toFixed(2), "Copies to Line 17"],
["Line 12", "Nontaxable portion of other distributions (Line 7 x Line 10)", res.line12.toFixed(2), "Calculated"],
["Line 13", "Total nontaxable distributions & conversions (Line 11 + Line 12)", res.line13.toFixed(2), "Calculated"],
["Line 14", "Remaining basis carried forward to next year (Line 3 - Line 13)", res.line14.toFixed(2), "Next Year Form 8606 Line 2"],
["Line 15c", "Taxable non-converted distributions (Line 7 - Line 12)", res.line15c.toFixed(2), "Form 1040 Line 4b"],
["Line 16", "Part II: Net amount converted to Roth IRA", res.line16.toFixed(2), "From Line 8"],
["Line 17", "Part II: Nontaxable basis in Roth conversion", res.line17.toFixed(2), "From Line 11"],
["Line 18", "Part II: Taxable Roth conversion amount", res.line18.toFixed(2), "Form 1040 Line 4b"],
["Fed Tax", `Estimated Federal Tax (@ ${params.fedPct}%)`, res.fedTax.toFixed(2), "Ordinary income bracket"],
["State Tax", `Estimated State Tax (@ ${params.statePct.toFixed(1)}%)`, res.stateTax.toFixed(2), "State income tax"],
["Total Tax", "Estimated Total Tax Owed", res.totalTax.toFixed(2), "Fed + State"],
];
const csvContent = rows
.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
.join("\n");
const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-2027-backdoor-roth-form-8606.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function init() {
const inputIds = [
"brp-line1",
"brp-line2",
"brp-line4",
"brp-dec31",
"brp-line7",
"brp-line8",
"brp-fed-rate",
"brp-state-rate",
"brp-rev-rollover",
];
inputIds.forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-brp-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.getAttribute("data-brp-preset");
const p = PRESETS[key];
if (!p) return;
resetBase();
if (byId("brp-line1")) byId("brp-line1").value = p.line1;
if (byId("brp-line2")) byId("brp-line2").value = p.line2;
if (byId("brp-line4")) byId("brp-line4").value = p.line4;
if (byId("brp-dec31")) byId("brp-dec31").value = p.dec31;
if (byId("brp-line7")) byId("brp-line7").value = p.line7;
if (byId("brp-line8")) byId("brp-line8").value = p.line8;
if (byId("brp-fed-rate")) byId("brp-fed-rate").value = p.fedRate;
if (byId("brp-state-rate")) byId("brp-state-rate").value = p.stateRate;
if (byId("brp-rev-rollover")) byId("brp-rev-rollover").checked = p.revRollover;
calculate();
});
});
document.querySelectorAll("[data-brp-limit]").forEach((btn) => {
btn.addEventListener("click", () => {
const val = parseFloat(btn.getAttribute("data-brp-limit"));
const l1El = byId("brp-line1");
const l8El = byId("brp-line8");
if (Number.isFinite(val) && l1El) {
const prevL1 = parseFloat(l1El.value);
l1El.value = val;
if (l8El && parseFloat(l8El.value) === prevL1) {
l8El.value = val;
}
calculate();
}
});
});
const csvBtn = byId("brp-csv-btn");
if (csvBtn) csvBtn.addEventListener("click", exportCSV);
["brp-elig-year", "brp-elig-status", "brp-elig-magi", "brp-elig-age50"].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", updateEligibility);
el.addEventListener("change", updateEligibility);
}
});
calculate();
updateEligibility();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();