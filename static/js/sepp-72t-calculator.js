(function () {
"use strict";
const IRS_SINGLE_LIFE = [84.6, 83.7, 82.8, 81.8, 80.8, 79.8, 78.8, 77.9, 76.9, 75.9, 74.9, 73.9, 72.9, 71.9, 70.9, 69.9, 69.0, 68.0, 67.0, 66.0, 65.0, 64.1, 63.1, 62.1, 61.1, 60.2, 59.2, 58.2, 57.3, 56.3, 55.3, 54.4, 53.4, 52.5, 51.5, 50.5, 49.6, 48.6, 47.7, 46.7, 45.7, 44.8, 43.8, 42.9, 41.9, 41.0, 40.0, 39.0, 38.1, 37.1, 36.2, 35.3, 34.3, 33.4, 32.5, 31.6, 30.6, 29.8, 28.9, 28.0, 27.1, 26.2, 25.4, 24.5, 23.7, 22.9, 22.0, 21.2, 20.4, 19.6, 18.8, 18.0, 17.2, 16.4, 15.6, 14.8, 14.1, 13.3, 12.6, 11.9, 11.2, 10.5, 9.9, 9.3, 8.7, 8.1, 7.6, 7.1, 6.6, 6.1, 5.7, 5.3, 4.9, 4.6, 4.3, 4.0, 3.7, 3.4, 3.2, 3.0, 2.8, 2.6, 2.5, 2.3, 2.2, 2.1, 2.1, 2.1, 2.0, 2.0, 2.0, 2.0, 2.0, 1.9, 1.9, 1.8, 1.8, 1.6, 1.4, 1.1, 1.0];
const IRS_MORTALITY_Q = [0.001762, 0.000441, 0.000292, 0.000232, 0.000177, 0.000161, 0.000153, 0.000145, 0.000132, 0.000127, 0.000128, 0.000135, 0.000146, 0.000164, 0.000192, 0.000223, 0.000253, 0.000276, 0.000293, 0.000304, 0.000313, 0.000343, 0.000377, 0.000421, 0.000466, 0.00052, 0.000581, 0.00063, 0.000677, 0.00072, 0.000763, 0.000799, 0.000824, 0.000833, 0.00083, 0.000823, 0.000819, 0.000824, 0.000836, 0.000853, 0.000879, 0.000909, 0.000945, 0.00098, 0.001019, 0.001065, 0.001132, 0.001225, 0.001345, 0.001485, 0.001656, 0.001874, 0.002121, 0.002397, 0.002701, 0.003032, 0.00339, 0.003774, 0.004181, 0.004613, 0.005071, 0.005554, 0.006071, 0.006624, 0.007225, 0.007884, 0.008238, 0.008659, 0.009163, 0.009767, 0.010491, 0.011358, 0.012385, 0.013598, 0.015014, 0.01667, 0.018587, 0.020815, 0.023391, 0.026387, 0.02985, 0.033883, 0.038544, 0.04388, 0.049956, 0.056799, 0.064436, 0.072882, 0.082137, 0.092172, 0.102919, 0.114344, 0.126605, 0.139936, 0.154844, 0.171902, 0.18721, 0.204659, 0.222921, 0.241884, 0.261476, 0.281536, 0.301847, 0.322371, 0.34294, 0.361261, 0.372886, 0.381098, 0.383358, 0.385709, 0.388092, 0.390353, 0.392822, 0.395188, 0.397567, 0.4, 0.4, 0.4, 0.4, 0.4, 1.0];
const IRS_UNIFORM_LIFETIME_OFFSET = 10;
const IRS_UNIFORM_LIFETIME = [88.2, 87.2, 86.2, 85.2, 84.2, 83.2, 82.2, 81.2, 80.2, 79.2, 78.2, 77.2, 76.2, 75.2, 74.2, 73.3, 72.3, 71.3, 70.3, 69.3, 68.3, 67.3, 66.3, 65.3, 64.3, 63.3, 62.3, 61.3, 60.3, 59.4, 58.4, 57.4, 56.4, 55.4, 54.4, 53.4, 52.4, 51.5, 50.5, 49.5, 48.5, 47.5, 46.5, 45.6, 44.6, 43.6, 42.6, 41.6, 40.7, 39.7, 38.7, 37.7, 36.8, 35.8, 34.9, 33.9, 33.0, 32.0, 31.1, 30.1, 29.2, 28.3, 27.4, 26.5, 25.5, 24.6, 23.7, 22.9, 22.0, 21.1, 20.2, 19.4, 18.5, 17.7, 16.8, 16.0, 15.2, 14.4, 13.7, 12.9, 12.2, 11.5, 10.8, 10.1, 9.5, 8.9, 8.4, 7.8, 7.3, 6.8, 6.4, 6.0, 5.6, 5.2, 4.9, 4.6, 4.3, 4.1, 3.9, 3.7, 3.5, 3.4, 3.3, 3.1, 3.0, 2.9, 2.8, 2.7, 2.5, 2.3, 2.0];
const IRS_AFR_120 = {
"2026-10": { label: "Oct 2026 (Rev. Rul. 2026-19)", annual: 5.54, semiannual: 5.47, quarterly: 5.43, monthly: 5.41 },
"2026-11": { label: "Nov 2026 (Rev. Rul. 2026-21)", annual: 6.11, semiannual: 6.02, quarterly: 5.98, monthly: 5.95 },
"2026-12": { label: "Dec 2026 (Rev. Rul. 2026-24)", annual: 5.91, semiannual: 5.83, quarterly: 5.79, monthly: 5.76 },
"2027-01": { label: "Jan 2027 (Rev. Rul. 2027-2)",  annual: 5.90, semiannual: 5.82, quarterly: 5.78, monthly: 5.75 }
};
const START_MONTH_LOOKBACK = {
"2026-12": { label: "December 2026 Start", months: ["2026-10", "2026-11"] },
"2027-01": { label: "January 2027 Start",  months: ["2026-11", "2026-12"] },
"2027-02": { label: "February 2027 Start", months: ["2026-12", "2027-01"] }
};
const fmtUSD = (n, decimals = 0) => {
if (!Number.isFinite(n)) return "—";
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
minimumFractionDigits: decimals,
maximumFractionDigits: decimals
}).format(n);
};
function clampAge(age) {
const a = Math.round(Number(age));
if (!Number.isFinite(a)) return 50;
return Math.max(0, Math.min(120, a));
}
function survivalArray(age) {
const x = clampAge(age);
const maxT = 120 - x;
const arr = new Array(maxT + 1);
arr[0] = 1.0;
for (let t = 1; t <= maxT; t++) {
const k = x + t - 1;
arr[t] = k >= 120 ? 0.0 : arr[t - 1] * (1.0 - IRS_MORTALITY_Q[k]);
}
return arr;
}
function jointLifeExpectancy(age1, age2) {
const x = clampAge(age1);
const y = clampAge(age2);
const sx = survivalArray(x);
const sy = survivalArray(y);
const maxT = Math.max(sx.length, sy.length) - 1;
let sum = 0.0;
for (let t = 1; t <= maxT; t++) {
const px = t < sx.length ? sx[t] : 0.0;
const py = t < sy.length ? sy[t] : 0.0;
sum += px + py - px * py;
}
return Math.round((0.5 + sum) * 10) / 10;
}
function getLifeExpectancy(tableType, age, beneAge) {
const x = clampAge(age);
if (tableType === "single") {
return IRS_SINGLE_LIFE[x];
}
if (tableType === "uniform") {
const idx = Math.max(0, Math.min(IRS_UNIFORM_LIFETIME.length - 1, x - IRS_UNIFORM_LIFETIME_OFFSET));
return IRS_UNIFORM_LIFETIME[idx];
}
return jointLifeExpectancy(x, clampAge(beneAge));
}
function getAnnuityFactor(tableType, age, beneAge, rateDecimal) {
const x = clampAge(age);
const sx = survivalArray(x);
if (tableType === "single" || tableType === "uniform") {
let sum = 0.0;
for (let t = 1; t < sx.length; t++) {
sum += sx[t] / Math.pow(1.0 + rateDecimal, t);
}
return sum;
}
const y = clampAge(beneAge);
const sy = survivalArray(y);
const maxT = Math.max(sx.length, sy.length) - 1;
let sum = 0.0;
for (let t = 1; t <= maxT; t++) {
const px = t < sx.length ? sx[t] : 0.0;
const py = t < sy.length ? sy[t] : 0.0;
sum += (px + py - px * py) / Math.pow(1.0 + rateDecimal, t);
}
return sum;
}
function getAmortFactor(le, rateDecimal) {
if (rateDecimal <= 0) return le;
return (1.0 - Math.pow(1.0 + rateDecimal, -le)) / rateDecimal;
}
function getRequiredDurationYears(startAge) {
const yearsTo59Half = Math.max(0, Math.ceil(59.5 - startAge));
return Math.max(5, yearsTo59Half);
}
function el(id) {
return document.getElementById(id);
}
let latestScheduleRows = [];
function calculate() {
const balance = Math.max(0, parseFloat(el("sepp-balance")?.value || "0") || 0);
const age = clampAge(el("sepp-age")?.value || "50");
const beneAge = clampAge(el("sepp-bene-age")?.value || "47");
const tableType = el("sepp-table")?.value || "single";
const startMonthKey = el("sepp-start-month")?.value || "2027-01";
const freq = el("sepp-frequency")?.value || "annual";
const switchYearNum = parseInt(el("sepp-rmd-switch-year")?.value || "0", 10) || 0;
const ratePct = Math.max(0, parseFloat(el("sepp-rate")?.value || "6.11") || 0);
const taxRatePct = Math.max(0, Math.min(45, parseFloat(el("sepp-tax-rate")?.value || "15") || 0));
const growthPct = Math.max(-50, Math.min(30, parseFloat(el("sepp-growth")?.value || "6.0") || 0));
const targetAnnual = Math.max(0, parseFloat((el("sepp-target-income") || el("sepp-target-annual"))?.value || "30000") || 0);
const beneWrap = el("sepp-bene-wrap");
if (beneWrap) {
beneWrap.classList.toggle("hidden", tableType !== "joint");
}
const uniformNote = el("sepp-uniform-note");
if (uniformNote) {
uniformNote.classList.toggle("hidden", tableType !== "uniform");
}
const lookback = START_MONTH_LOOKBACK[startMonthKey] || START_MONTH_LOOKBACK["2027-01"];
const m1 = IRS_AFR_120[lookback.months[0]];
const m2 = IRS_AFR_120[lookback.months[1]];
const m1Rate = m1[freq] ?? m1.annual;
const m2Rate = m2[freq] ?? m2.annual;
const maxAfr = Math.max(m1Rate, m2Rate);
const maxAllowedRate = Math.max(5.0, maxAfr);
const bestMonth = m1Rate >= m2Rate ? m1 : m2;
const freqLabel = freq.charAt(0).toUpperCase() + freq.slice(1);
if (el("sepp-afr-summary")) {
el("sepp-afr-summary").textContent =
`Max Allowed (${freqLabel}): ${maxAllowedRate.toFixed(2)}% (${bestMonth.label}: ${maxAfr.toFixed(2)}% vs. 5.00% safe harbor)`;
}
if (el("sepp-afr-m1")) {
el("sepp-afr-m1").textContent = `${m1.label}: ${m1Rate.toFixed(2)}% ${freq}`;
}
if (el("sepp-afr-m2")) {
el("sepp-afr-m2").textContent = `${m2.label}: ${m2Rate.toFixed(2)}% ${freq}`;
}
const rateWarn = el("sepp-rate-warning");
if (rateWarn) {
if (ratePct > maxAllowedRate + 0.0001) {
rateWarn.classList.remove("hidden");
rateWarn.textContent = `Rate Warning: ${ratePct.toFixed(2)}% exceeds the Notice 2022-6 ceiling of ${maxAllowedRate.toFixed(2)}% for ${lookback.label}.`;
} else {
rateWarn.classList.add("hidden");
}
}
const r = ratePct / 100.0;
const g = growthPct / 100.0;
const le = getLifeExpectancy(tableType, age, beneAge);
const amortFactor = getAmortFactor(le, r);
const annuitFactor = getAnnuityFactor(tableType, age, beneAge, r);
const rmdAnnual = le > 0 ? balance / le : 0;
const amortAnnual = amortFactor > 0 ? balance / amortFactor : 0;
const annuitAnnual = annuitFactor > 0 ? balance / annuitFactor : 0;
const netMult = 1.0 - taxRatePct / 100.0;
const perPeriodDiv = freq === "semiannual" ? 2 : (freq === "quarterly" ? 4 : 12);
const perPeriodUnit = freq === "semiannual" ? "/ semi" : (freq === "quarterly" ? "/ qtr" : "/ mo");
if (el("res-le")) el("res-le").textContent = le.toFixed(1);
if (el("res-rmd-annual")) el("res-rmd-annual").textContent = fmtUSD(rmdAnnual);
if (el("res-rmd-monthly")) el("res-rmd-monthly").textContent = `${fmtUSD(rmdAnnual / perPeriodDiv)} ${perPeriodUnit}`;
if (el("res-rmd-aftertax")) el("res-rmd-aftertax").textContent = `Est. after-tax: ${fmtUSD((rmdAnnual / perPeriodDiv) * netMult)} ${perPeriodUnit} (${taxRatePct.toFixed(0)}%)`;
if (el("res-rmd-factor")) el("res-rmd-factor").textContent = `Divisor: ${le.toFixed(1)}`;
if (el("res-amort-annual")) el("res-amort-annual").textContent = fmtUSD(amortAnnual);
if (el("res-amort-monthly")) el("res-amort-monthly").textContent = `${fmtUSD(amortAnnual / perPeriodDiv)} ${perPeriodUnit}`;
if (el("res-amort-aftertax")) el("res-amort-aftertax").textContent = `Est. after-tax: ${fmtUSD((amortAnnual / perPeriodDiv) * netMult)} ${perPeriodUnit} (${taxRatePct.toFixed(0)}%)`;
if (el("res-amort-factor")) el("res-amort-factor").textContent = `Factor: ${amortFactor.toFixed(4)}`;
if (el("res-annuit-annual")) el("res-annuit-annual").textContent = fmtUSD(annuitAnnual);
if (el("res-annuit-monthly")) el("res-annuit-monthly").textContent = `${fmtUSD(annuitAnnual / perPeriodDiv)} ${perPeriodUnit}`;
if (el("res-annuit-aftertax")) el("res-annuit-aftertax").textContent = `Est. after-tax: ${fmtUSD((annuitAnnual / perPeriodDiv) * netMult)} ${perPeriodUnit} (${taxRatePct.toFixed(0)}%)`;
if (el("res-annuit-factor")) el("res-annuit-factor").textContent = `Factor: ${annuitFactor.toFixed(4)}`;
const durationYears = getRequiredDurationYears(age);
const startYear = parseInt(startMonthKey.slice(0, 4), 10) || 2027;
const releaseYear = startYear + durationYears;
const releaseAge = age + durationYears;
if (el("res-duration")) el("res-duration").textContent = `${durationYears} Years`;
if (el("res-release-meta")) {
const exactTo595 = (59.5 - age).toFixed(1);
el("res-release-meta").textContent = age <= 54
? `Age 59½ (~${exactTo595} yrs, ${releaseYear}) • Longer of 5 yrs or age 59½`
: `Release Age ${releaseAge} (${releaseYear}) • Longer of 5 yrs or age 59½`;
}
const dispAmortFactor = Number(amortFactor.toFixed(4));
const dispAnnuitFactor = Number(annuitFactor.toFixed(4));
const reqRmd = Math.round(targetAnnual * le);
const reqAmort = Math.round(targetAnnual * dispAmortFactor);
const reqAnnuit = Math.round(targetAnnual * dispAnnuitFactor);
if (el("sepp-target-monthly")) el("sepp-target-monthly").textContent = `${fmtUSD(targetAnnual / 12)} / mo`;
if (el("rev-rmd-bal")) el("rev-rmd-bal").textContent = fmtUSD(reqRmd);
if (el("rev-amort-bal")) el("rev-amort-bal").textContent = fmtUSD(reqAmort);
if (el("rev-annuit-bal")) el("rev-annuit-bal").textContent = fmtUSD(reqAnnuit);
const setLeftover = (id, req) => {
const node = el(id);
if (!node) return;
if (req <= balance) {
node.textContent = `Leaves ${fmtUSD(balance - req)} untouched`;
node.className = "text-[11px] text-[#1C1917] mt-1";
} else {
node.textContent = `Exceeds ${fmtUSD(balance)} balance`;
node.className = "text-[11px] text-[#991B1B] font-semibold mt-1";
}
};
setLeftover("rev-amort-left", reqAmort);
setLeftover("rev-annuit-left", reqAnnuit);
setLeftover("rev-rmd-left", reqRmd);
const totalRows = Math.max(durationYears + 1, 10);
let rmdBal = balance;
let amortBal = balance;
let annuitBal = balance;
let noSwitchAmortBal = balance;
let noSwitchAnnuitBal = balance;
latestScheduleRows = [];
const tbody = el("sepp-schedule-body");
if (tbody) {
let html = "";
for (let i = 0; i < totalRows; i++) {
const yearNum = i + 1;
const curYear = startYear + i;
const curAge = age + i;
const curBeneAge = beneAge + i;
const curLe = getLifeExpectancy(tableType, curAge, curBeneAge);
const isSwitched = switchYearNum >= 2 && yearNum >= switchYearNum;
const isSwitchYear = switchYearNum >= 2 && yearNum === switchYearNum;
const rmdPay = rmdBal > 0 ? Math.min(rmdBal, rmdBal / curLe) : 0;
const amortPay = amortBal > 0 ? Math.min(amortBal, isSwitched ? amortBal / curLe : amortAnnual) : 0;
const annuitPay = annuitBal > 0 ? Math.min(annuitBal, isSwitched ? annuitBal / curLe : annuitAnnual) : 0;
const baseAmortPay = noSwitchAmortBal > 0 ? Math.min(noSwitchAmortBal, amortAnnual) : 0;
const baseAnnuitPay = noSwitchAnnuitBal > 0 ? Math.min(noSwitchAnnuitBal, annuitAnnual) : 0;
noSwitchAmortBal = Math.round(Math.max(0, (noSwitchAmortBal - baseAmortPay) * (1 + g)));
noSwitchAnnuitBal = Math.round(Math.max(0, (noSwitchAnnuitBal - baseAnnuitPay) * (1 + g)));
const statusLabel = isSwitchYear ? "RMD Switch" : (i < durationYears ? "SEPP Locked" : "Penalty-Free");
const rowClass = isSwitchYear
? "bg-[#FEF3C7]/60 font-semibold"
: (i >= durationYears ? "bg-[#DCFCE7]/50 font-semibold" : "hover:bg-[#FAF8F5]");
latestScheduleRows.push({
year: curYear,
age: curAge,
status: statusLabel,
rmdPay: Math.round(rmdPay),
rmdEndBal: Math.round(Math.max(0, (rmdBal - rmdPay) * (1 + g))),
amortPay: Math.round(amortPay),
amortEndBal: Math.round(Math.max(0, (amortBal - amortPay) * (1 + g))),
annuitPay: Math.round(annuitPay),
annuitEndBal: Math.round(Math.max(0, (annuitBal - annuitPay) * (1 + g)))
});
const rowData = latestScheduleRows[latestScheduleRows.length - 1];
html += `<tr class="${rowClass}">
<td class="py-2.5 px-3 font-mono text-[#1C1917]">${curYear}</td>
<td class="py-2.5 px-3 font-mono text-[#1C1917]">${curAge}</td>
<td class="py-2.5 px-3 text-[11px] font-mono uppercase ${isSwitchYear ? "text-[#92400E] font-bold" : (i >= durationYears ? "text-[#15803D] font-bold" : "text-[#524E4A]")}">${statusLabel}</td>
<td class="py-2.5 px-3 text-right font-mono tabular-nums">${fmtUSD(rowData.rmdPay)}</td>
<td class="py-2.5 px-3 text-right font-mono tabular-nums">${fmtUSD(rowData.amortPay)}</td>
<td class="py-2.5 px-3 text-right font-mono tabular-nums">${fmtUSD(rowData.amortEndBal)}</td>
<td class="py-2.5 px-3 text-right font-mono tabular-nums">${fmtUSD(rowData.annuitPay)}</td>
<td class="py-2.5 px-3 text-right font-mono tabular-nums">${fmtUSD(rowData.annuitEndBal)}</td>
</tr>`;
rmdBal = rowData.rmdEndBal;
amortBal = rowData.amortEndBal;
annuitBal = rowData.annuitEndBal;
}
tbody.innerHTML = html;
}
const switchSummary = el("sepp-switch-summary");
if (switchSummary) {
if (switchYearNum >= 2) {
const amortPreserved = amortBal - noSwitchAmortBal;
const annuitPreserved = annuitBal - noSwitchAnnuitBal;
switchSummary.classList.remove("hidden");
switchSummary.textContent = `Notice 2022-6 §3.03(b) Switch in Year ${switchYearNum}: Preserves +${fmtUSD(amortPreserved)} (Amort) / +${fmtUSD(annuitPreserved)} (Annuit) in tax-deferred principal by Year ${totalRows} vs. staying fixed.`;
} else {
switchSummary.classList.add("hidden");
}
}
const bobBadge = el("sepp-bob-badge");
if (bobBadge) {
const isBob =
Math.abs(balance - 400000) < 0.01 &&
age === 50 &&
tableType === "single" &&
Math.abs(ratePct - 4.0) < 0.001;
bobBadge.classList.toggle("hidden", !isBob);
}
}
function downloadCSV() {
const headers = [
"Year", "Age", "SEPP_Status",
"RMD_Payment_USD", "RMD_End_Balance_USD",
"Amort_Payment_USD", "Amort_End_Balance_USD",
"Annuit_Payment_USD", "Annuit_End_Balance_USD"
];
const lines = [headers.join(",")];
latestScheduleRows.forEach((r) => {
lines.push([
r.year, r.age, r.status,
r.rmdPay, r.rmdEndBal,
r.amortPay, r.amortEndBal,
r.annuitPay, r.annuitEndBal
].join(","));
});
const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-72t-sepp-schedule.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function parseUtcDate(str) {
const parts = String(str || "").split("-");
if (parts.length !== 3) return null;
const y = parseInt(parts[0], 10);
const m = parseInt(parts[1], 10);
const d = parseInt(parts[2], 10);
if (!y || !m || !d) return null;
return { y, m, d, ms: Date.UTC(y, m - 1, d) };
}
function fmtUtcDate(ms) {
return new Date(ms).toLocaleDateString("en-US", {
month: "short",
day: "numeric",
year: "numeric",
timeZone: "UTC",
});
}
function updateLockupManager() {
const dob = parseUtcDate(el("sepp-dob")?.value || "1976-06-15");
const fp = parseUtcDate(el("sepp-first-pay")?.value || "2027-01-15");
if (!dob || !fp) return;
const date595Ms = Date.UTC(dob.y + 59, dob.m - 1 + 6, dob.d);
const date5YrMs = Date.UTC(fp.y + 5, fp.m - 1, fp.d);
const age595Governs = date595Ms >= date5YrMs;
const safeMs = age595Governs ? date595Ms : date5YrMs;
if (el("lockup-595-date")) el("lockup-595-date").textContent = fmtUtcDate(date595Ms);
if (el("lockup-5yr-date")) el("lockup-5yr-date").textContent = fmtUtcDate(date5YrMs);
if (el("lockup-safe-date")) el("lockup-safe-date").textContent = fmtUtcDate(safeMs);
if (el("lockup-rule-badge")) {
el("lockup-rule-badge").textContent = age595Governs
? "Binding Rule: Age 59½"
: "Binding Rule: 5 Full Years";
}
}
function init() {
const formIds = [
"sepp-balance", "sepp-age", "sepp-bene-age", "sepp-table",
"sepp-start-month", "sepp-frequency", "sepp-rmd-switch-year",
"sepp-rate", "sepp-tax-rate", "sepp-growth", "sepp-target-annual",
"sepp-target-income"
];
formIds.forEach((id) => {
const node = el(id);
if (node) {
node.addEventListener("input", calculate);
node.addEventListener("change", calculate);
}
});
const bobBtn = el("sepp-bob-btn");
if (bobBtn) {
bobBtn.addEventListener("click", () => {
if (el("sepp-balance")) el("sepp-balance").value = "400000";
if (el("sepp-age")) el("sepp-age").value = "50";
if (el("sepp-table")) el("sepp-table").value = "single";
if (el("sepp-frequency")) el("sepp-frequency").value = "annual";
if (el("sepp-rate")) el("sepp-rate").value = "4.00";
if (el("sepp-start-month")) el("sepp-start-month").value = "2026-12";
calculate();
});
}
const maxRateBtn = el("sepp-use-max-rate");
if (maxRateBtn) {
maxRateBtn.addEventListener("click", () => {
const key = el("sepp-start-month")?.value || "2027-01";
const freq = el("sepp-frequency")?.value || "annual";
const lb = START_MONTH_LOOKBACK[key] || START_MONTH_LOOKBACK["2027-01"];
const r1 = IRS_AFR_120[lb.months[0]][freq] ?? IRS_AFR_120[lb.months[0]].annual;
const r2 = IRS_AFR_120[lb.months[1]][freq] ?? IRS_AFR_120[lb.months[1]].annual;
const maxR = Math.max(5.0, r1, r2);
if (el("sepp-rate")) el("sepp-rate").value = maxR.toFixed(2);
calculate();
});
}
const floorRateBtn = el("sepp-use-floor-rate");
if (floorRateBtn) {
floorRateBtn.addEventListener("click", () => {
if (el("sepp-rate")) el("sepp-rate").value = "5.00";
calculate();
});
}
const csvBtn = el("sepp-download-csv");
if (csvBtn) {
csvBtn.addEventListener("click", downloadCSV);
}
const applySplitBtn = el("sepp-apply-split-btn");
if (applySplitBtn) {
applySplitBtn.addEventListener("click", () => {
const target = Math.max(0, parseFloat(el("sepp-target-income")?.value || "30000") || 0);
const age = clampAge(el("sepp-age")?.value || "50");
const beneAge = clampAge(el("sepp-bene-age")?.value || "47");
const tableType = el("sepp-table")?.value || "single";
const ratePct = Math.max(0, parseFloat(el("sepp-rate")?.value || "6.11") || 0);
const le = getLifeExpectancy(tableType, age, beneAge);
const dispAmort = Number(getAmortFactor(le, ratePct / 100.0).toFixed(4));
const reqPrincipal = Math.round(target * dispAmort);
if (el("sepp-balance")) {
el("sepp-balance").value = String(reqPrincipal);
calculate();
}
});
}
["sepp-dob", "sepp-first-pay"].forEach((id) => {
const node = el(id);
if (node) {
node.addEventListener("input", updateLockupManager);
node.addEventListener("change", updateLockupManager);
}
});
document.querySelectorAll("[data-lockup-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.getAttribute("data-lockup-preset");
if (key === "age56") {
if (el("sepp-dob")) el("sepp-dob").value = "1970-06-15";
if (el("sepp-first-pay")) el("sepp-first-pay").value = "2027-01-15";
} else {
if (el("sepp-dob")) el("sepp-dob").value = "1976-06-15";
if (el("sepp-first-pay")) el("sepp-first-pay").value = "2027-01-15";
}
updateLockupManager();
});
});
const copyExcelBtn = el("sepp-copy-excel");
if (copyExcelBtn) {
copyExcelBtn.addEventListener("click", () => {
const balance = Math.max(0, parseFloat(el("sepp-balance")?.value || "500000") || 0);
const age = clampAge(el("sepp-age")?.value || "50");
const beneAge = clampAge(el("sepp-bene-age")?.value || "47");
const tableType = el("sepp-table")?.value || "single";
const ratePct = Math.max(0, parseFloat(el("sepp-rate")?.value || "6.11") || 0);
const le = getLifeExpectancy(tableType, age, beneAge);
const rows = [
["IRS Rule 72(t) SEPP Parameter", "Value"],
["IRA Account Balance ($)", balance],
["IRS Life Expectancy (Notice 2022-6)", le.toFixed(1)],
["Assumed Interest Rate (%)", ratePct.toFixed(2) + "%"],
["RMD Method Annual Payment ($)", "=B2/B3"],
["Fixed Amortization Annual Payment ($)", "=PMT(B4,B3,-B2,0,0)"],
];
const tsv = rows.map((r) => r.join("\t")).join("\n");
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(tsv).then(() => {
const orig = copyExcelBtn.textContent;
copyExcelBtn.textContent = "Copied Formulas!";
setTimeout(() => { copyExcelBtn.textContent = orig; }, 1800);
});
}
});
}
calculate();
updateLockupManager();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();