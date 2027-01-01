(function () {
"use strict";
const LIMIT_401K_BASE = 25500;
const CATCHUP_50 = 8500;
const CATCHUP_60_63 = 11750;
const LIMIT_415C_BASE = 75000;
const COMP_CAP_401A17 = 375000;
const ROTH_MANDATE_FICA = 155000;
const LIMIT_IRA_BASE = 7500;
const CATCHUP_IRA_50 = 1100;
const ROTH_PHASEOUT = {
single: [158000, 173000],
mfj: [250000, 260000],
mfs: [0, 10000],
};
const TRAD_DED_PHASEOUT = {
single: [83000, 93000],
mfj: [133000, 153000],
mfs: [0, 10000],
};
const STD_DED = {
single: 16600,
mfj: 33200,
mfs: 16600,
};
const BRACKETS = {
single: [
[12800, 0.1],
[52025, 0.12],
[109125, 0.22],
[208325, 0.24],
[264550, 0.32],
[661375, 0.35],
[Infinity, 0.37],
],
mfj: [
[25600, 0.1],
[104050, 0.12],
[218250, 0.22],
[416650, 0.24],
[529100, 0.32],
[793650, 0.35],
[Infinity, 0.37],
],
mfs: [
[12800, 0.1],
[52025, 0.12],
[109125, 0.22],
[208325, 0.24],
[264550, 0.32],
[396825, 0.35],
[Infinity, 0.37],
],
};
const BASE = {
age: 52,
salary: 185000,
priorFica: 175000,
magi: 180000,
status: "single",
payFreq: 26,
empMatchPct: 5.0,
covered401k: true,
planHasRoth: true,
planHasSuper: true,
};
const PRESETS = {
age52: { ...BASE },
age61: {
age: 61,
salary: 220000,
priorFica: 210000,
magi: 290000,
status: "mfj",
payFreq: 24,
empMatchPct: 4.0,
covered401k: true,
planHasRoth: true,
planHasSuper: true,
},
age35: {
age: 35,
salary: 140000,
priorFica: 132000,
magi: 135000,
status: "single",
payFreq: 26,
empMatchPct: 6.0,
covered401k: true,
planHasRoth: true,
planHasSuper: true,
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
const d = typeof dec === "number" ? dec : 0;
if (!Number.isFinite(v)) return "—";
const c = cleanZero(v, d);
const abs = Math.abs(c).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
return (c < 0 ? "-$" : "$") + abs;
}
function fmtPct(v, dec) {
const d = typeof dec === "number" ? dec : 2;
if (!Number.isFinite(v)) return "—";
return cleanZero(v, d).toFixed(d) + "%";
}
function setText(id, txt) {
const el = byId(id);
if (el) el.textContent = txt;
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
function irsPhaseoutLimit(maxLimit, magi, lo, hi) {
if (maxLimit <= 0) return 0;
if (magi <= lo) return maxLimit;
if (magi >= hi) return 0;
const raw = (maxLimit * (hi - magi)) / (hi - lo);
let rounded = Math.ceil(raw / 10) * 10;
if (rounded > 0 && rounded < 200) rounded = 200;
return Math.min(maxLimit, rounded);
}
function getMarginalRate(taxable, status) {
const list = BRACKETS[status] || BRACKETS.single;
for (let i = 0; i < list.length; i++) {
if (taxable <= list[i][0]) return list[i][1];
}
return 0.37;
}
function resetBase() {
if (byId("rc-age")) byId("rc-age").value = BASE.age;
if (byId("rc-salary")) byId("rc-salary").value = BASE.salary;
if (byId("rc-prior-fica")) byId("rc-prior-fica").value = BASE.priorFica;
if (byId("rc-magi")) byId("rc-magi").value = BASE.magi;
if (byId("rc-status")) byId("rc-status").value = BASE.status;
if (byId("rc-pay-freq")) byId("rc-pay-freq").value = BASE.payFreq;
if (byId("rc-match-pct")) byId("rc-match-pct").value = BASE.empMatchPct.toFixed(1);
if (byId("rc-covered")) byId("rc-covered").checked = BASE.covered401k;
if (byId("rc-has-roth")) byId("rc-has-roth").checked = BASE.planHasRoth;
if (byId("rc-has-super")) byId("rc-has-super").checked = BASE.planHasSuper;
}
function readInputs() {
return {
age: Math.round(numVal("rc-age", BASE.age, 18, 95)),
salary: numVal("rc-salary", BASE.salary, 0, 10000000),
priorFica: numVal("rc-prior-fica", BASE.priorFica, 0, 10000000),
magi: numVal("rc-magi", BASE.magi, 0, 10000000),
status: (byId("rc-status") && byId("rc-status").value) || BASE.status,
payFreq: Math.max(1, Math.round(numVal("rc-pay-freq", BASE.payFreq, 1, 52))),
empMatchPct: numVal("rc-match-pct", BASE.empMatchPct, 0, 25),
covered401k: Boolean(byId("rc-covered") && byId("rc-covered").checked),
planHasRoth: Boolean(byId("rc-has-roth") && byId("rc-has-roth").checked),
planHasSuper: Boolean(byId("rc-has-super") && byId("rc-has-super").checked),
};
}
function compute(p) {
const base401k = p.covered401k ? Math.min(LIMIT_401K_BASE, p.salary) : 0;
const rawCatchup =
!p.covered401k || p.age < 50
? 0
: p.age >= 60 && p.age <= 63 && p.planHasSuper
? CATCHUP_60_63
: CATCHUP_50;
const rothMandate = Boolean(p.covered401k && p.age >= 50 && p.priorFica > ROTH_MANDATE_FICA);
const blockedNoRoth = rothMandate && !p.planHasRoth;
const allowedCatchup =
!p.covered401k || blockedNoRoth
? 0
: Math.min(rawCatchup, Math.max(0, p.salary - base401k));
const totalEmp401k = base401k + allowedCatchup;
const cap415cBase = p.covered401k ? Math.min(LIMIT_415C_BASE, p.salary) : 0;
const empMatchAmt = p.covered401k
? Math.min(
Math.round(Math.min(p.salary, COMP_CAP_401A17) * (p.empMatchPct / 100)),
Math.max(0, cap415cBase - base401k)
)
: 0;
const total415cCap = cap415cBase + allowedCatchup;
const megaBackdoorRoom = p.covered401k ? Math.max(0, cap415cBase - base401k - empMatchAmt) : 0;
const iraMax = Math.min(LIMIT_IRA_BASE + (p.age >= 50 ? CATCHUP_IRA_50 : 0), p.salary);
const [rothLo, rothHi] = ROTH_PHASEOUT[p.status] || ROTH_PHASEOUT.single;
const [tdLo, tdHi] = TRAD_DED_PHASEOUT[p.status] || TRAD_DED_PHASEOUT.single;
const directRothIra = irsPhaseoutLimit(iraMax, p.magi, rothLo, rothHi);
const tradIraDed = p.covered401k ? irsPhaseoutLimit(iraMax, p.magi, tdLo, tdHi) : iraMax;
const combinedEmpMax = totalEmp401k + iraMax;
const totalAllTaxAdv = total415cCap + iraMax;
const gap401kVsIra = totalEmp401k - iraMax;
const taxableAfterBase = Math.max(0, p.magi - base401k - (STD_DED[p.status] || 16600));
const margRate = getMarginalRate(taxableAfterBase, p.status);
const baseTaxSavings = base401k * margRate;
const rothCatchupUpfrontTax = rothMandate ? allowedCatchup * margRate : 0;
const fv10Yr = allowedCatchup * Math.pow(1.07, 10);
const retTaxAvoided22 = fv10Yr * 0.22;
const perPaycheck = p.payFreq > 0 ? totalEmp401k / p.payFreq : 0;
const deferralPct = p.salary > 0 ? (totalEmp401k / p.salary) * 100 : 0;
const paycheckFlip = perPaycheck > 0 && allowedCatchup > 0 ? Math.ceil(base401k / perPaycheck) : 0;
return {
p, base401k, rawCatchup, rothMandate, blockedNoRoth, allowedCatchup, totalEmp401k,
empMatchAmt, cap415cBase, total415cCap, megaBackdoorRoom, iraMax, directRothIra,
tradIraDed, combinedEmpMax, totalAllTaxAdv, gap401kVsIra, margRate, baseTaxSavings,
rothCatchupUpfrontTax, fv10Yr, retTaxAvoided22, perPaycheck, deferralPct, paycheckFlip,
};
}
function calculate() {
const p = readInputs();
const r = compute(p);
const bEl = byId("rc-mandate-banner");
const bTitle = byId("rc-mandate-title");
const bText = byId("rc-mandate-text");
if (bEl && bTitle && bText) {
if (!p.covered401k) {
bEl.className = "mb-5 bg-[#F0FDF4] border border-[#15803D] p-4 shadow-sm";
bTitle.className = "font-mono text-[11px] uppercase font-bold text-[#15803D] mb-1";
bTitle.textContent = "No Workplace 401(k) — IRA-Only 2027 Plan";
bText.className = "text-[13px] text-[#14532D] leading-relaxed";
bText.textContent = "The SECURE 2.0 mandatory Roth catch-up rule applies only to workplace 401(k)/403(b)/457(b) plans, not IRAs. Your 2027 Traditional IRA contribution is fully deductible regardless of MAGI.";
} else if (r.blockedNoRoth) {
bEl.className = "mb-5 bg-[#FEF2F2] border-2 border-[#991B1B] p-4 shadow-sm";
bTitle.className = "font-mono text-[11px] uppercase font-bold text-[#991B1B] mb-1";
bTitle.textContent = "Catch-Up Blocked: Plan Must Add a Roth 401(k) Source";
bText.className = "text-[13px] text-[#7F1D1D] leading-relaxed";
bText.textContent = `Because your 2026 W-2 Box 3 FICA wages (${fmtUSD(p.priorFica)}) exceeded $155,000 and your plan lacks a designated Roth 401(k), SECURE 2.0 prohibits catch-up contributions — capping your 2027 401(k) at ${fmtUSD(r.base401k)}.`;
} else if (r.rothMandate) {
bEl.className = "mb-5 bg-[#FEF3C7] border-2 border-[#D97706] p-4 shadow-sm";
bTitle.className = "font-mono text-[11px] uppercase font-bold text-[#92400E] mb-1";
bTitle.textContent = "SECURE 2.0 Mandatory Roth Catch-Up Triggered (2026 FICA > $155,000)";
bText.className = "text-[13px] text-[#78350F] leading-relaxed";
bText.textContent =
r.allowedCatchup <= 0
? "Your 2026 FICA wages exceeded $155,000, so any 2027 catch-up above $25,500 would require Roth 401(k) treatment—however, your entered 2027 salary does not exceed the $25,500 base deferral limit."
: `Your ${fmtUSD(r.allowedCatchup)} catch-up MUST go to a designated Roth 401(k) — your first ${fmtUSD(r.base401k)} base deferral can still stay Pre-Tax.`;
} else {
bEl.className = "mb-5 bg-[#F0FDF4] border border-[#15803D] p-4 shadow-sm";
bTitle.className = "font-mono text-[11px] uppercase font-bold text-[#15803D] mb-1";
bTitle.textContent = p.age < 50 ? "Under Age 50 — No Catch-Up Mandate Applies" : "Pre-Tax Catch-Up Eligible (2026 FICA ≤ $155,000)";
bText.className = "text-[13px] text-[#14532D] leading-relaxed";
bText.textContent = p.age < 50
? "Your 2027 401(k) base limit is $25,500 and may be split between Pre-Tax and Roth however you choose."
: `Because your 2026 W-2 Box 3 FICA wages (${fmtUSD(p.priorFica)}) did not exceed $155,000, your ${fmtUSD(r.allowedCatchup)} catch-up can remain Pre-Tax or go to Roth.`;
}
}
setText("rc-res-401k", fmtUSD(r.totalEmp401k));
setText(
"rc-res-401k-sub",
r.allowedCatchup > 0
? `${fmtUSD(r.base401k)} Base + ${fmtUSD(r.allowedCatchup)} ${r.rothMandate ? "Mandatory Roth" : "Pre-Tax / Roth"} Catch-Up`
: r.blockedNoRoth
? `${fmtUSD(r.base401k)} Base • Catch-Up Blocked (No Roth Option)`
: `${fmtUSD(r.base401k)} Base • $0 Catch-Up`
);
setText("rc-pay-lbl", `Required Paycheck Deferral (${p.payFreq}/yr)`);
setText("rc-res-def-pct", p.salary > 0 ? fmtPct(r.deferralPct, 2) : "—");
setText(
"rc-res-def-sub",
r.paycheckFlip > 0
? `${fmtUSD(r.perPaycheck, 2)} / check • Crosses $25.5K on Paycheck #${r.paycheckFlip}`
: `${fmtUSD(r.perPaycheck, 2)} / check • Even across ${p.payFreq} paychecks`
);
setText("rc-res-ira", fmtUSD(r.iraMax));
const iraSub = byId("rc-res-ira-sub");
if (iraSub) {
if (r.directRothIra < r.iraMax && r.iraMax > 0) {
iraSub.innerHTML = `${fmtUSD(r.directRothIra)} Direct Roth &rarr; Use <a href="/tools/backdoor-roth-pro-rata-calculator/" class="text-[#1D4ED8] hover:underline font-semibold">Backdoor Roth</a> &bull; ${fmtUSD(r.tradIraDed)} Trad. Deduction`;
} else {
iraSub.textContent = `${fmtUSD(r.directRothIra)} Direct Roth Eligible • ${fmtUSD(r.tradIraDed)} Trad. Deduction`;
}
}
setText("rc-res-total-cap", fmtUSD(r.totalAllTaxAdv));
setText(
"rc-res-total-sub",
`${fmtUSD(r.combinedEmpMax)} Employee + ${fmtUSD(r.empMatchAmt)} Match + ${fmtUSD(r.megaBackdoorRoom)} Mega Backdoor`
);
const tot = Math.max(1, r.totalAllTaxAdv);
const setW = (id, val) => {
const el = byId(id);
if (el) el.style.width = ((val / tot) * 100).toFixed(2) + "%";
};
setW("rc-bar-base", r.base401k);
setW("rc-bar-cu", r.allowedCatchup);
setW("rc-bar-match", r.empMatchAmt);
setW("rc-bar-mega", r.megaBackdoorRoom);
setW("rc-bar-ira", r.iraMax);
setText("rc-leg-base", `Base 401(k): ${fmtUSD(r.base401k)}`);
setText("rc-leg-cu", `Catch-Up: ${fmtUSD(r.allowedCatchup)}`);
setText("rc-leg-match", `Match: ${fmtUSD(r.empMatchAmt)}`);
setText("rc-leg-mega", `Mega Backdoor: ${fmtUSD(r.megaBackdoorRoom)}`);
setText("rc-leg-ira", `IRA: ${fmtUSD(r.iraMax)}`);
setText("rc-marg-rate", `${Math.round(r.margRate * 100)}%`);
setText("rc-base-save", fmtUSD(r.baseTaxSavings));
setText("rc-roth-upfront", fmtUSD(r.rothCatchupUpfrontTax));
setText("rc-fv-10", fmtUSD(r.fv10Yr));
setText("rc-av-22", fmtUSD(r.retTaxAvoided22));
setText(
"rc-trueup-warn",
`If your employer does not offer a 401(k) true-up match, set payroll deferral to ${p.salary > 0 ? fmtPct(r.deferralPct, 2) : "—"} evenly across all ${p.payFreq} paychecks rather than front-loading early in the year.`
);
return r;
}
function copyExcel() {
const r = calculate();
const p = r.p;
const tsv = [
["2027 401(k) & IRA Planner Input", "Value", "Note / Formula"],
["Age at Year-End 2027", p.age, "Years"],
["2027 Annual Gross Salary", p.salary, "$"],
["2026 W-2 Box 3 FICA Wages", p.priorFica, "$ (NOT Box 1)"],
["2027 Estimated MAGI", p.magi, "$"],
["Paychecks per Year", p.payFreq, "26/24/12/52"],
["Employer Match %", (p.empMatchPct / 100).toFixed(4), "Decimal"],
["Marginal Federal Tax Rate", r.margRate.toFixed(2), "2027 Rev. Proc. 2026-35"],
["--- Calculated 2027 Limits ---", "Value", "IRS Notice 2026-66"],
["Base 401(k) Deferral Limit", "=MIN(25500,B3)", "$25,500 cap"],
["401(k) Catch-Up Limit", "=IF(B2<50,0,IF(AND(B2>=60,B2<=63),11750,8500))", "Age 50+ / 60-63"],
["Total Employee 401(k)", "=B10+B11", "Base + Catch-Up"],
["Mandatory Roth Catch-Up?", '=IF(AND(B2>=50,B4>155000),"YES - ROTH","NO - PRE-TAX OK")', "$155K FICA rule"],
["Employer Match ($)", "=ROUND(MIN(B3,375000)*B7,0)", "$375K comp cap"],
["415(c) Total Cap", "=MIN(75000,B3)+B11", "$75K/$83.5K/$86.75K"],
["Mega Backdoor After-Tax Room", "=MAX(0,MIN(75000,B3)-B10-B14)", "415(c) - Base - Match"],
["2027 IRA Limit", "=MIN(7500+IF(B2>=50,1100,0),B3)", "$7,500 / $8,600"],
["Combined Employee Max (401k+IRA)", "=B12+B17", "$"],
["401(k) vs. IRA Gap", "=B12-B17", "$"],
["Per-Paycheck Deferral ($)", "=IF(B6>0,B12/B6,0)", "$ / paycheck"],
["Even Deferral Rate (%)", "=IF(B3>0,B12/B3,0)", "Avoid lost match"],
["Paycheck # Crossing $25.5K", "=IF(AND(B20>0,B11>0),ROUNDUP(B10/B20,0),0)", "Flips to Roth"],
["Base Pre-Tax Federal Savings", "=B10*B8", "$"],
["Roth Catch-Up Upfront Tax", "=IF(AND(B2>=50,B4>155000),B11*B8,0)", "$"],
]
.map((row) => row.join("\t"))
.join("\n");
const btn = byId("rc-copy-excel");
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
["2027 Retirement Metric", "Value"],
["Age (Year-End 2027)", r.p.age],
["Base 401(k) Limit", r.base401k],
["401(k) Catch-Up Allowed", r.allowedCatchup],
["Total Employee 401(k)", r.totalEmp401k],
["Mandatory Roth Catch-Up?", r.rothMandate ? "YES" : "NO"],
["Paycheck Deferral ($)", r.perPaycheck.toFixed(2)],
["Paycheck Deferral (%)", r.deferralPct.toFixed(2) + "%"],
["Roth Flip Paycheck #", r.paycheckFlip],
["Employer Match ($)", r.empMatchAmt],
["Mega Backdoor Room ($)", r.megaBackdoorRoom],
["415(c) Total Cap ($)", r.total415cCap],
["2027 IRA Limit ($)", r.iraMax],
["Direct Roth IRA Eligible ($)", r.directRothIra],
["Traditional IRA Deduction ($)", r.tradIraDed],
["Total Tax-Advantaged Cap ($)", r.totalAllTaxAdv],
];
const csv = out.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-2027-401k-ira-catchup-plan.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function init() {
[
"rc-age", "rc-salary", "rc-prior-fica", "rc-magi", "rc-status",
"rc-pay-freq", "rc-match-pct", "rc-covered", "rc-has-roth", "rc-has-super",
].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-rc-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const p = PRESETS[btn.getAttribute("data-rc-preset")];
if (!p) return;
resetBase();
if (byId("rc-age")) byId("rc-age").value = p.age;
if (byId("rc-salary")) byId("rc-salary").value = p.salary;
if (byId("rc-prior-fica")) byId("rc-prior-fica").value = p.priorFica;
if (byId("rc-magi")) byId("rc-magi").value = p.magi;
if (byId("rc-status")) byId("rc-status").value = p.status;
if (byId("rc-pay-freq")) byId("rc-pay-freq").value = p.payFreq;
if (byId("rc-match-pct")) byId("rc-match-pct").value = p.empMatchPct.toFixed(1);
if (byId("rc-covered")) byId("rc-covered").checked = p.covered401k;
if (byId("rc-has-roth")) byId("rc-has-roth").checked = p.planHasRoth;
if (byId("rc-has-super")) byId("rc-has-super").checked = p.planHasSuper;
calculate();
});
});
const copyBtn = byId("rc-copy-excel");
if (copyBtn) copyBtn.addEventListener("click", copyExcel);
const csvBtn = byId("rc-csv-btn");
if (csvBtn) csvBtn.addEventListener("click", exportCSV);
calculate();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();