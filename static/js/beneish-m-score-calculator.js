(function () {
"use strict";
const BASE = {
rev_t: 10800, cogs_t: 6480, rec_t: 1080, ca_t: 3600, ppe_t: 4200, ta_t: 10000,
dep_t: 600, sga_t: 1620, ni_t: 1350, cfo_t: 1650, cl_t: 2000, ltd_t: 2500,
rev_p: 10000, cogs_p: 6000, rec_p: 1000, ca_p: 3400, ppe_p: 4000, ta_p: 9400,
dep_p: 570, sga_p: 1500, cl_p: 1900, ltd_p: 2400,
};
const PRESETS = {
healthy: { ...BASE },
channel: {
rev_t: 13500, cogs_t: 8505, rec_t: 2100, ca_t: 4200, ppe_t: 2800, ta_t: 10000,
dep_t: 350, sga_t: 1890, ni_t: 850, cfo_t: 100, cl_t: 2400, ltd_t: 3200,
rev_p: 10000, cogs_p: 5800, rec_p: 1000, ca_p: 3500, ppe_p: 3200, ta_p: 8500,
dep_p: 480, sga_p: 1500, cl_p: 1800, ltd_p: 2200,
},
ma: {
rev_t: 14500, cogs_t: 5800, rec_t: 1600, ca_t: 4800, ppe_t: 2200, ta_t: 12000,
dep_t: 360, sga_t: 4060, ni_t: 1200, cfo_t: 1050, cl_t: 2400, ltd_t: 2600,
rev_p: 10000, cogs_p: 4000, rec_p: 1000, ca_p: 4000, ppe_p: 2000, ta_p: 8500,
dep_p: 330, sga_p: 2900, cl_p: 1700, ltd_p: 1800,
},
};
const FIELD_MAP = [
["rev_t", "bm-rev-t"], ["cogs_t", "bm-cogs-t"], ["rec_t", "bm-rec-t"],
["ca_t", "bm-ca-t"], ["ppe_t", "bm-ppe-t"], ["ta_t", "bm-ta-t"],
["dep_t", "bm-dep-t"], ["sga_t", "bm-sga-t"], ["ni_t", "bm-ni-t"],
["cfo_t", "bm-cfo-t"], ["cl_t", "bm-cl-t"], ["ltd_t", "bm-ltd-t"],
["rev_p", "bm-rev-p"], ["cogs_p", "bm-cogs-p"], ["rec_p", "bm-rec-p"],
["ca_p", "bm-ca-p"], ["ppe_p", "bm-ppe-p"], ["ta_p", "bm-ta-p"],
["dep_p", "bm-dep-p"], ["sga_p", "bm-sga-p"], ["cl_p", "bm-cl-p"],
["ltd_p", "bm-ltd-p"],
];
function byId(id) {
return document.getElementById(id);
}
function cleanZero(v, dec) {
const eps = 0.5 * Math.pow(10, -dec);
return Math.abs(v) < eps ? 0 : v;
}
function fmtNum(v, dec) {
if (!Number.isFinite(v)) return "—";
const c = cleanZero(v, dec);
return c.toFixed(dec);
}
function fmtSigned(v, dec) {
if (!Number.isFinite(v)) return "—";
const c = cleanZero(v, dec);
if (c > 0) return "+" + c.toFixed(dec);
if (c < 0) return c.toFixed(dec);
return (0).toFixed(dec);
}
function setText(id, txt) {
const el = byId(id);
if (el) el.textContent = txt;
}
function resetBase() {
FIELD_MAP.forEach(([key, id]) => {
const el = byId(id);
if (el) el.value = BASE[key];
});
}
function readInputs() {
const v = {};
FIELD_MAP.forEach(([key, id]) => {
const el = byId(id);
const n = el ? parseFloat(el.value) : BASE[key];
v[key] = Number.isFinite(n) ? n : 0;
});
return v;
}
function statusBadge(val, cleanMax, watchMax) {
if (!Number.isFinite(val)) return { label: "—", cls: "bg-[#F5F2EB] text-[#524E4A] border-[#9E9890]" };
if (val <= cleanMax) return { label: "Clean", cls: "bg-[#DCFCE7] text-[#15803D] border-[#15803D]/30" };
if (val <= watchMax) return { label: "Watch", cls: "bg-[#FEF3C7] text-[#92400E] border-[#92400E]/30" };
return { label: "Red Flag", cls: "bg-[#FEE2E2] text-[#991B1B] border-[#991B1B]/30" };
}
function compute(v) {
const dsriNum = v.rev_t > 0 ? v.rec_t / v.rev_t : NaN;
const dsriDen = v.rev_p > 0 ? v.rec_p / v.rev_p : NaN;
const dsri = dsriDen > 0 ? dsriNum / dsriDen : NaN;
const gmP = v.rev_p > 0 ? (v.rev_p - v.cogs_p) / v.rev_p : NaN;
const gmT = v.rev_t > 0 ? (v.rev_t - v.cogs_t) / v.rev_t : NaN;
const gmi = gmT > 0 ? gmP / gmT : NaN;
const saT = v.ta_t > 0 ? 1 - (v.ca_t + v.ppe_t) / v.ta_t : NaN;
const saP = v.ta_p > 0 ? 1 - (v.ca_p + v.ppe_p) / v.ta_p : NaN;
let aqiNote = false;
let aqi = NaN;
if (Number.isFinite(saT) && Number.isFinite(saP)) {
if (saP <= 0) {
aqi = 1.0;
aqiNote = true;
} else {
aqi = saT / saP;
}
}
const sgi = v.rev_p > 0 ? v.rev_t / v.rev_p : NaN;
const depRateP = v.ppe_p + v.dep_p > 0 ? v.dep_p / (v.ppe_p + v.dep_p) : NaN;
const depRateT = v.ppe_t + v.dep_t > 0 ? v.dep_t / (v.ppe_t + v.dep_t) : NaN;
const depi = depRateT > 0 ? depRateP / depRateT : NaN;
const sgaT = v.rev_t > 0 ? v.sga_t / v.rev_t : NaN;
const sgaP = v.rev_p > 0 ? v.sga_p / v.rev_p : NaN;
const sgai = sgaP > 0 ? sgaT / sgaP : NaN;
const lvT = v.ta_t > 0 ? (v.cl_t + v.ltd_t) / v.ta_t : NaN;
const lvP = v.ta_p > 0 ? (v.cl_p + v.ltd_p) / v.ta_p : NaN;
const lvgi = lvP > 0 ? lvT / lvP : NaN;
const tata = v.ta_t > 0 ? (v.ni_t - v.cfo_t) / v.ta_t : NaN;
const allOk = [dsri, gmi, aqi, sgi, depi, sgai, lvgi, tata].every(Number.isFinite);
const m8 = allOk
? -4.84 + 0.92 * dsri + 0.528 * gmi + 0.404 * aqi + 0.892 * sgi + 0.115 * depi - 0.172 * sgai + 4.679 * tata - 0.327 * lvgi
: NaN;
const m5Ok = [dsri, gmi, aqi, sgi, depi].every(Number.isFinite);
const m5 = m5Ok
? -6.065 + 0.823 * dsri + 0.906 * gmi + 0.593 * aqi + 0.717 * sgi + 0.107 * depi
: NaN;
const shift = Number.isFinite(m8) ? m8 - -2.48 : NaN;
const items = [
{ key: "DSRI", name: "Days' Sales in Receivables", val: dsri, dec: 3, weight: 0.92, delta: Number.isFinite(dsri) ? 0.92 * (dsri - 1) : NaN, watch: "1.050 / 1.465", badge: statusBadge(dsri, 1.05, 1.465) },
{ key: "GMI", name: "Gross Margin Index", val: gmi, dec: 3, weight: 0.528, delta: Number.isFinite(gmi) ? 0.528 * (gmi - 1) : NaN, watch: "1.050 / 1.193", badge: statusBadge(gmi, 1.05, 1.193) },
{ key: "AQI", name: "Asset Quality Index", val: aqi, dec: 3, weight: 0.404, delta: Number.isFinite(aqi) ? 0.404 * (aqi - 1) : NaN, watch: "1.050 / 1.254", badge: statusBadge(aqi, 1.05, 1.254), note: aqiNote },
{ key: "SGI", name: "Sales Growth Index", val: sgi, dec: 3, weight: 0.892, delta: Number.isFinite(sgi) ? 0.892 * (sgi - 1) : NaN, watch: "1.250 / 1.607", badge: statusBadge(sgi, 1.25, 1.607) },
{ key: "DEPI", name: "Depreciation Index", val: depi, dec: 3, weight: 0.115, delta: Number.isFinite(depi) ? 0.115 * (depi - 1) : NaN, watch: "1.050 / 1.077", badge: statusBadge(depi, 1.05, 1.077) },
{ key: "SGAI", name: "SG&A Expense Index", val: sgai, dec: 3, weight: -0.172, delta: Number.isFinite(sgai) ? -0.172 * (sgai - 1) : NaN, watch: "1.041 / 1.150", badge: statusBadge(sgai, 1.041, 1.15) },
{ key: "LVGI", name: "Leverage Index", val: lvgi, dec: 3, weight: -0.327, delta: Number.isFinite(lvgi) ? -0.327 * (lvgi - 1) : NaN, watch: "1.050 / 1.111", badge: statusBadge(lvgi, 1.05, 1.111) },
{ key: "TATA", name: "Total Accruals / Total Assets", val: tata, dec: 4, weight: 4.679, delta: Number.isFinite(tata) ? 4.679 * tata : NaN, watch: "0.018 / 0.031", badge: statusBadge(tata, 0.018, 0.031) },
];
return { v, m8, m5, shift, items, aqiNote };
}
function calculate() {
const v = readInputs();
const res = compute(v);
const m8El = byId("bm-res-m8");
if (m8El) {
m8El.textContent = fmtNum(res.m8, 2);
if (!Number.isFinite(res.m8)) {
m8El.className = "font-mono text-[28px] font-extrabold text-[#1C1917] tabular-nums mt-1";
setText("bm-res-m8-sub", "Enter positive revenue & assets");
} else if (res.m8 > -1.78) {
m8El.className = "font-mono text-[28px] font-extrabold text-[#991B1B] tabular-nums mt-1";
setText("bm-res-m8-sub", "Likely Manipulator • Above -1.78 red-flag cutoff");
} else if (res.m8 >= -2.22) {
m8El.className = "font-mono text-[28px] font-extrabold text-[#92400E] tabular-nums mt-1";
setText("bm-res-m8-sub", "Watch / Gray Zone • Between -2.22 and -1.78");
} else {
m8El.className = "font-mono text-[28px] font-extrabold text-[#15803D] tabular-nums mt-1";
setText("bm-res-m8-sub", "Unlikely Manipulator • Below -2.22 clean threshold");
}
}
setText("bm-res-m5", fmtNum(res.m5, 2));
setText("bm-res-m5-sub", "Excludes SGAI, LVGI & TATA • Cutoff -1.78");
const shEl = byId("bm-res-shift");
if (shEl) {
shEl.textContent = fmtSigned(res.shift, 2);
shEl.className = `font-mono text-[28px] font-extrabold ${res.shift > 0 ? "text-[#991B1B]" : "text-[#15803D]"} tabular-nums mt-1`;
}
setText("bm-res-shift-sub", res.shift > 0 ? "Positive shift = higher manipulation risk" : "Negative shift = cleaner earnings quality");
const valid = res.items.filter((i) => Number.isFinite(i.delta));
if (valid.length) {
const topUp = valid.reduce((a, b) => (b.delta > a.delta ? b : a), valid[0]);
const topDown = valid.reduce((a, b) => (b.delta < a.delta ? b : a), valid[0]);
const drvEl = byId("bm-res-driver");
if (drvEl) {
if (topUp.delta <= 0.0005) {
drvEl.textContent = "None (0.000)";
drvEl.className = "font-mono text-[22px] font-extrabold text-[#524E4A] tabular-nums mt-1";
} else {
drvEl.textContent = `${topUp.key} (${fmtSigned(topUp.delta, 3)})`;
drvEl.className = "font-mono text-[22px] font-extrabold text-[#991B1B] tabular-nums mt-1";
}
}
setText(
"bm-res-driver-sub",
topDown.delta < -0.0005
? (topDown.key === "TATA"
? `Offset by TATA cash-flow cushion ${fmtSigned(topDown.delta, 3)}`
: `Offset by ${topDown.key} risk-reducing offset ${fmtSigned(topDown.delta, 3)}`)
: "No risk-reducing offset"
);
} else {
setText("bm-res-driver", "—");
setText("bm-res-driver-sub", "—");
}
const aqiNoteEl = byId("bm-aqi-note");
if (aqiNoteEl) {
aqiNoteEl.classList.toggle("hidden", !res.aqiNote);
}
const wfEl = byId("bm-waterfall");
if (wfEl) {
const maxAbs = Math.max(0.25, ...valid.map((i) => Math.abs(i.delta)));
wfEl.innerHTML = res.items
.map((it) => {
const d = Number.isFinite(it.delta) ? it.delta : 0;
const pct = Math.abs(d) < 0.0005 ? 0 : Math.min(100, (Math.abs(d) / maxAbs) * 100);
const posBar = d > 0.0005 ? `<div class="h-3.5 bg-[#991B1B]" style="width:${pct.toFixed(1)}%"></div>` : "";
const negBar = d < -0.0005 ? `<div class="h-3.5 bg-[#15803D] ml-auto" style="width:${pct.toFixed(1)}%"></div>` : "";
const colorCls = d > 0.0005 ? "text-[#991B1B]" : d < -0.0005 ? "text-[#15803D]" : "text-[#524E4A]";
return `<div class="grid grid-cols-12 items-center gap-2 font-mono text-[11px]">
<span class="col-span-2 font-bold text-[#1C1917]">${it.key}</span>
<div class="col-span-8 flex items-center h-4 bg-[#F5F2EB] border border-[#D6D3CD]">
<div class="w-1/2 flex justify-end border-r border-[#9E9890]">${negBar}</div>
<div class="w-1/2 flex justify-start">${posBar}</div>
</div>
<span class="col-span-2 text-right font-bold tabular-nums ${colorCls}">${fmtSigned(it.delta, 3)}</span>
</div>`;
})
.join("");
}
const tbody = byId("bm-scorecard-body");
if (tbody) {
tbody.innerHTML = res.items
.map((it) => {
const dCls = it.delta > 0.0005 ? "text-[#991B1B]" : it.delta < -0.0005 ? "text-[#15803D]" : "text-[#524E4A]";
return `<tr>
<td class="py-2 px-3 font-semibold text-[#1C1917]">${it.key} <span class="text-[#524E4A] font-normal">&mdash; ${it.name}</span></td>
<td class="py-2 px-3 text-right font-mono tabular-nums font-bold">${fmtNum(it.val, it.dec)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums text-[#524E4A]">${it.watch}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums">${it.weight > 0 ? "+" : ""}${it.weight.toFixed(3)}</td>
<td class="py-2 px-3 text-right font-mono tabular-nums font-bold ${dCls}">${fmtSigned(it.delta, 3)}</td>
<td class="py-2 px-3 text-center"><span class="inline-block px-2 py-0.5 font-mono text-[10px] font-bold uppercase border ${it.badge.cls}">${it.badge.label}</span></td>
</tr>`;
})
.join("");
}
return res;
}
function copyExcel() {
const v = readInputs();
const tsv = [
["Line Item ($M)", "Current Year (t)", "Prior Year (t-1)"],
["Revenue", v.rev_t, v.rev_p],
["Cost of Goods Sold (COGS)", v.cogs_t, v.cogs_p],
["Accounts Receivable", v.rec_t, v.rec_p],
["Current Assets", v.ca_t, v.ca_p],
["Net PP&E", v.ppe_t, v.ppe_p],
["Total Assets", v.ta_t, v.ta_p],
["Depreciation Expense", v.dep_t, v.dep_p],
["SG&A Expense", v.sga_t, v.sga_p],
["Income from Continuing Ops", v.ni_t, ""],
["Operating Cash Flow (CFO)", v.cfo_t, ""],
["Current Liabilities", v.cl_t, v.cl_p],
["Long-Term Debt", v.ltd_t, v.ltd_p],
["--- Calculated Indices ---", "Value", "Neutral / Watch"],
["DSRI", "=(B4/B2)/(C4/C2)", "1.050 / 1.465"],
["GMI", "=((C2-C3)/C2)/((B2-B3)/B2)", "1.050 / 1.193"],
["AQI", "=IFERROR((1-(B5+B6)/B7)/(1-(C5+C6)/C7),1)", "1.050 / 1.254"],
["SGI", "=B2/C2", "1.250 / 1.607"],
["DEPI", "=(C8/(C6+C8))/(B8/(B6+B8))", "1.050 / 1.077"],
["SGAI", "=(B9/B2)/(C9/C2)", "1.041 / 1.150"],
["LVGI", "=((B12+B13)/B7)/((C12+C13)/C7)", "1.050 / 1.111"],
["TATA", "=(B10-B11)/B7", "0.018 / 0.031"],
["Beneish M-Score (8-Variable)", "=-4.84+0.92*B15+0.528*B16+0.404*B17+0.892*B18+0.115*B19-0.172*B20+4.679*B22-0.327*B21", "Cutoff -1.78"],
["Beneish M-Score (5-Variable)", "=-6.065+0.823*B15+0.906*B16+0.593*B17+0.717*B18+0.107*B19", "Cutoff -1.78"],
["Verdict", '=IF(B23>-1.78,"Likely Manipulator",IF(B23>=-2.22,"Watch / Gray Zone","Unlikely Manipulator"))', "Beneish (1999)"],
]
.map((r) => r.join("\t"))
.join("\n");
const btn = byId("bm-copy-excel");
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
const res = calculate();
const rows = [
["Metric", "Value", "Neutral / Watch", "Weight", "Shift vs -2.48", "Status"],
["M-Score (8-Variable)", fmtNum(res.m8, 4), "-2.22 / -1.78", "—", fmtSigned(res.shift, 4), !Number.isFinite(res.m8) ? "Incomplete Inputs" : res.m8 > -1.78 ? "Likely Manipulator" : res.m8 >= -2.22 ? "Watch / Gray Zone" : "Unlikely Manipulator"],
["M-Score (5-Variable)", fmtNum(res.m5, 4), "-1.78 Cutoff", "—", "—", "Alt. 5-Variable"],
[],
];
res.items.forEach((it) => {
rows.push([`${it.key} - ${it.name}`, fmtNum(it.val, it.dec), it.watch, it.weight.toFixed(3), fmtSigned(it.delta, 4), it.badge.label]);
});
const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-beneish-m-score-scorecard.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function init() {
FIELD_MAP.forEach(([, id]) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-bm-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const p = PRESETS[btn.getAttribute("data-bm-preset")];
if (!p) return;
resetBase();
FIELD_MAP.forEach(([key, id]) => {
const el = byId(id);
if (el) el.value = p[key];
});
calculate();
});
});
const copyBtn = byId("bm-copy-excel");
if (copyBtn) copyBtn.addEventListener("click", copyExcel);
const csvBtn = byId("bm-csv-btn");
if (csvBtn) csvBtn.addEventListener("click", exportCSV);
calculate();
}
if (document.readyState === "loading") {
document.addEventListener("DOMContentLoaded", init);
} else {
init();
}
})();