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
function fmtM(v) {
if (!Number.isFinite(v)) return "—";
const abs = Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: 0 });
return v < 0 ? `-$${abs}M` : `$${abs}M`;
}
function fmtPct(v, dec) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.5 * Math.pow(10, -dec) ? 0 : v;
return `${clean.toFixed(dec)}%`;
}
function fmtMult(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : v;
return `${clean.toFixed(2)}×`;
}
const PRESETS = {
healthy: {
nii: 3150, nonIntInc: 1350, nonIntExp: 2475, netInc: 1300,
aea: 90000, assets: 100000, loans: 64000, deposits: 80000,
nib: 24000, npl: 320, acl: 800,
cet1: 9000, rwa: 72000, tce: 8000, mcap: 14400
},
regional: {
nii: 2430, nonIntInc: 570, nonIntExp: 1950, netInc: 600,
aea: 90000, assets: 100000, loans: 72000, deposits: 80000,
nib: 16000, npl: 720, acl: 1080,
cet1: 7800, rwa: 75000, tce: 6500, mcap: 6825
},
stressed: {
nii: 2070, nonIntInc: 330, nonIntExp: 1728, netInc: 150,
aea: 90000, assets: 100000, loans: 78000, deposits: 75000,
nib: 10500, npl: 1950, acl: 1560,
cet1: 6240, rwa: 78000, tce: 5000, mcap: 3250
}
};
function applyPreset(key) {
const p = PRESETS[key] || PRESETS.healthy;
const map = {
"bk-nii": p.nii, "bk-nonint-inc": p.nonIntInc, "bk-nonint-exp": p.nonIntExp, "bk-netinc": p.netInc,
"bk-aea": p.aea, "bk-assets": p.assets, "bk-loans": p.loans, "bk-deposits": p.deposits,
"bk-nib": p.nib, "bk-npl": p.npl, "bk-acl": p.acl,
"bk-cet1": p.cet1, "bk-rwa": p.rwa, "bk-tce": p.tce, "bk-mcap": p.mcap
};
Object.keys(map).forEach((id) => {
const el = byId(id);
if (el) el.value = String(map[id]);
});
}
function badgeHtml(status) {
if (status === "Strong" || status === "Fair") {
return `<span class="inline-block px-2 py-0.5 text-[11px] font-mono font-bold uppercase bg-[#DCFCE7] text-[#15803D] border border-[#15803D]/30">${status}</span>`;
}
if (status === "Premium") {
return '<span class="inline-block px-2 py-0.5 text-[11px] font-mono font-bold uppercase bg-[#EFF6FF] text-[#1D4ED8] border border-blue-200">Premium</span>';
}
if (status === "Watch" || status === "Discount") {
return `<span class="inline-block px-2 py-0.5 text-[11px] font-mono font-bold uppercase bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">${status}</span>`;
}
if (status === "Red Flag") {
return '<span class="inline-block px-2 py-0.5 text-[11px] font-mono font-bold uppercase bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]">Red Flag</span>';
}
return '<span class="inline-block px-2 py-0.5 text-[11px] font-mono font-bold uppercase bg-[#F5F2EB] text-[#524E4A] border border-[#D6D3CD]">—</span>';
}
function classifyLDR(ldr) {
if (!Number.isFinite(ldr)) return "—";
if (ldr >= 65.0 && ldr <= 85.0) return "Strong";
if ((ldr >= 50.0 && ldr < 65.0) || (ldr > 85.0 && ldr <= 95.0)) return "Watch";
return "Red Flag";
}
function classifyPTBV(ptbv) {
if (!Number.isFinite(ptbv)) return "—";
if (ptbv > 1.8) return "Premium";
if (ptbv >= 1.0) return "Fair";
return "Discount";
}
function classifyHighGood(val, strongMin, watchMin) {
if (!Number.isFinite(val)) return "—";
if (val >= strongMin) return "Strong";
if (val >= watchMin) return "Watch";
return "Red Flag";
}
function classifyLowGood(val, strongMax, watchMax) {
if (!Number.isFinite(val)) return "—";
if (val <= strongMax) return "Strong";
if (val <= watchMax) return "Watch";
return "Red Flag";
}
function setStatus(id, status) {
const node = byId(id);
if (node) node.innerHTML = badgeHtml(status);
}
function calculate() {
const nii = numVal("bk-nii", 3150);
const nonIntInc = numVal("bk-nonint-inc", 1350);
const nonIntExp = Math.max(0, numVal("bk-nonint-exp", 2475));
const netInc = numVal("bk-netinc", 1300);
const aea = Math.max(0, numVal("bk-aea", 90000));
const assets = Math.max(0, numVal("bk-assets", 100000));
const loans = Math.max(0, numVal("bk-loans", 64000));
const deposits = Math.max(0, numVal("bk-deposits", 80000));
const nib = Math.max(0, numVal("bk-nib", 24000));
const npl = Math.max(0, numVal("bk-npl", 320));
const acl = Math.max(0, numVal("bk-acl", 800));
const cet1 = Math.max(0, numVal("bk-cet1", 9000));
const rwa = Math.max(0, numVal("bk-rwa", 72000));
const tce = Math.max(0, numVal("bk-tce", 8000));
const mcap = Math.max(0, numVal("bk-mcap", 14400));
const totRev = nii + nonIntInc;
const nim = aea > 0 ? (nii / aea) * 100 : NaN;
const eff = totRev > 0 ? (nonIntExp / totRev) * 100 : NaN;
const roa = assets > 0 ? (netInc / assets) * 100 : NaN;
const rotce = tce > 0 ? (netInc / tce) * 100 : NaN;
const cet1Ratio = rwa > 0 ? (cet1 / rwa) * 100 : NaN;
const t1Lev = assets > 0 ? (cet1 / assets) * 100 : NaN;
const tceTa = assets > 0 ? (tce / assets) * 100 : NaN;
const ldr = deposits > 0 ? (loans / deposits) * 100 : NaN;
const nibShare = deposits > 0 ? Math.min(100, (nib / deposits) * 100) : NaN;
const nplRatio = loans > 0 ? (npl / loans) * 100 : NaN;
const aclCov = npl > 0 ? (acl / npl) * 100 : NaN;
const ptbv = tce > 0 ? mcap / tce : NaN;
setText("bk-kpi-nim", fmtPct(nim, 2));
setText("bk-kpi-nim-sub", `${fmtM(nii)} NII ÷ ${fmtM(aea)} Avg Earning Assets`);
setText("bk-kpi-eff", fmtPct(eff, 1));
setText("bk-kpi-eff-sub", `${fmtM(nonIntExp)} Exp ÷ ${fmtM(totRev)} Total Rev`);
setText("bk-kpi-cet1", fmtPct(cet1Ratio, 2));
setText("bk-kpi-cet1-sub", `Tier 1 Lev ${fmtPct(t1Lev, 2)} • TCE/TA ${fmtPct(tceTa, 2)}`);
setText("bk-kpi-rotce", fmtPct(rotce, 2));
setText("bk-kpi-rotce-sub", `ROA ${fmtPct(roa, 2)} • ${fmtMult(ptbv)} Price / Tangible Book`);
const nibPct = Number.isFinite(nibShare) ? Math.max(0, Math.min(100, nibShare)) : 50;
const ibPct = Math.max(0, 100 - nibPct);
const barNib = byId("bk-bar-nib");
const barIb = byId("bk-bar-ib");
if (barNib) {
barNib.style.width = nibPct.toFixed(1) + "%";
barNib.textContent = nibPct >= 18 ? `NIB ${nibPct.toFixed(1)}%` : "";
}
if (barIb) {
barIb.style.width = ibPct.toFixed(1) + "%";
barIb.textContent = ibPct >= 18 ? `Interest-Bearing ${ibPct.toFixed(1)}%` : "";
}
const safeNib = Math.min(nib, deposits);
setText("bk-leg-nib", `NIB Deposits: ${fmtM(safeNib)} (${fmtPct(nibShare, 1)})`);
setText("bk-leg-ldr", `Loan-to-Deposit (LDR): ${fmtPct(ldr, 1)} (${fmtM(loans)} ÷ ${fmtM(deposits)})`);
const rows = [
{ id: "nim", val: fmtPct(nim, 2), st: classifyHighGood(nim, 3.0, 2.5) },
{ id: "eff", val: fmtPct(eff, 1), st: classifyLowGood(eff, 58.0, 68.0) },
{ id: "roa", val: fmtPct(roa, 2), st: classifyHighGood(roa, 1.0, 0.5) },
{ id: "rotce", val: fmtPct(rotce, 2), st: classifyHighGood(rotce, 13.0, 8.0) },
{ id: "cet1", val: fmtPct(cet1Ratio, 2), st: classifyHighGood(cet1Ratio, 10.5, 8.5) },
{ id: "t1lev", val: fmtPct(t1Lev, 2), st: classifyHighGood(t1Lev, 8.0, 5.0) },
{ id: "tceta", val: fmtPct(tceTa, 2), st: classifyHighGood(tceTa, 7.0, 5.5) },
{ id: "ldr", val: fmtPct(ldr, 1), st: classifyLDR(ldr) },
{ id: "nib", val: fmtPct(nibShare, 1), st: classifyHighGood(nibShare, 25.0, 18.0) },
{ id: "npl", val: fmtPct(nplRatio, 2), st: classifyLowGood(nplRatio, 0.75, 1.5) },
{ id: "acl", val: fmtPct(aclCov, 1), st: classifyHighGood(aclCov, 150.0, 100.0) },
{ id: "ptbv", val: fmtMult(ptbv), st: classifyPTBV(ptbv) },
];
rows.forEach((r) => {
setText(`bk-val-${r.id}`, r.val);
setStatus(`bk-st-${r.id}`, r.st);
});
return {
inputs: { nii, nonIntInc, nonIntExp, netInc, aea, assets, loans, deposits, nib, npl, acl, cet1, rwa, tce, mcap, totRev },
metrics: { nim, eff, roa, rotce, cet1Ratio, t1Lev, tceTa, ldr, nibShare, nplRatio, aclCov, ptbv },
rows
};
}
function init() {
const inputIds = [
"bk-nii", "bk-nonint-inc", "bk-nonint-exp", "bk-netinc",
"bk-aea", "bk-assets", "bk-loans", "bk-deposits", "bk-nib", "bk-npl", "bk-acl",
"bk-cet1", "bk-rwa", "bk-tce", "bk-mcap"
];
inputIds.forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-bk-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
applyPreset(btn.getAttribute("data-bk-preset"));
calculate();
});
});
const copyBtn = byId("bk-copy-excel");
if (copyBtn) {
copyBtn.addEventListener("click", () => {
const { inputs: i } = calculate();
const lines = [
["Net Interest Income ($M)", i.nii],
["Non-Interest Income ($M)", i.nonIntInc],
["Non-Interest Expense ($M)", i.nonIntExp],
["Net Income ($M)", i.netInc],
["Average Earning Assets ($M)", i.aea],
["Total Assets ($M)", i.assets],
["Total Loans ($M)", i.loans],
["Total Deposits ($M)", i.deposits],
["Non-Interest-Bearing Deposits ($M)", i.nib],
["Non-Performing Loans ($M)", i.npl],
["Allowance for Credit Losses ($M)", i.acl],
["CET1 Capital ($M)", i.cet1],
["Risk-Weighted Assets ($M)", i.rwa],
["Tangible Common Equity ($M)", i.tce],
["Market Capitalization ($M)", i.mcap],
["Total Revenue ($M)", "=B2+B3"],
["Net Interest Margin (NIM)", "=B2/B6"],
["Efficiency / Cost-to-Income Ratio", "=B4/B17"],
["Return on Assets (ROA)", "=B5/B7"],
["Return on Tangible Common Equity (ROTCE)", "=B5/B15"],
["CET1 Regulatory Capital Ratio", "=B13/B14"],
["Tier 1 Leverage Proxy", "=B13/B7"],
["Capital-to-Assets (TCE / TA)", "=B15/B7"],
["Loan-to-Deposit Ratio (LDR)", "=B8/B9"],
["Non-Interest-Bearing Deposit Share", "=B10/B9"],
["Non-Performing Loans (NPL %)", "=B11/B8"],
["ACL Reserve Coverage (ACL / NPL)", "=B12/B11"],
["Price / Tangible Book Value (P/TBV)", "=B16/B15"],
];
const tsv = lines.map((r) => r.join("\t")).join("\n");
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(tsv).then(() => {
const orig = copyBtn.textContent;
copyBtn.textContent = "Copied Formulas!";
setTimeout(() => { copyBtn.textContent = orig; }, 1800);
});
}
});
}
const csvBtn = byId("bk-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const { inputs: i, rows } = calculate();
const csvRows = [
["Section", "Metric", "Value", "Status"],
["Input", "Net Interest Income ($M)", i.nii, "—"],
["Input", "Non-Interest Income ($M)", i.nonIntInc, "—"],
["Input", "Non-Interest Expense ($M)", i.nonIntExp, "—"],
["Input", "Net Income ($M)", i.netInc, "—"],
["Input", "Average Earning Assets ($M)", i.aea, "—"],
["Input", "Total Assets ($M)", i.assets, "—"],
["Input", "Total Loans ($M)", i.loans, "—"],
["Input", "Total Deposits ($M)", i.deposits, "—"],
["Input", "Non-Interest-Bearing Deposits ($M)", i.nib, "—"],
["Input", "Non-Performing Loans ($M)", i.npl, "—"],
["Input", "Allowance for Credit Losses ($M)", i.acl, "—"],
["Input", "CET1 Capital ($M)", i.cet1, "—"],
["Input", "Risk-Weighted Assets ($M)", i.rwa, "—"],
["Input", "Tangible Common Equity ($M)", i.tce, "—"],
["Input", "Market Capitalization ($M)", i.mcap, "—"],
["Output", "Net Interest Margin (NIM)", rows[0].val, rows[0].st],
["Output", "Efficiency / Cost-to-Income", rows[1].val, rows[1].st],
["Output", "Return on Assets (ROA)", rows[2].val, rows[2].st],
["Output", "ROTCE", rows[3].val, rows[3].st],
["Output", "CET1 Capital Ratio", rows[4].val, rows[4].st],
["Output", "Tier 1 Leverage Proxy", rows[5].val, rows[5].st],
["Output", "Capital-to-Assets (TCE/TA)", rows[6].val, rows[6].st],
["Output", "Loan-to-Deposit Ratio (LDR)", rows[7].val, rows[7].st],
["Output", "NIB Deposit Share", rows[8].val, rows[8].st],
["Output", "Non-Performing Loans (NPL %)", rows[9].val, rows[9].st],
["Output", "ACL Reserve Coverage", rows[10].val, rows[10].st],
["Output", "Price / Tangible Book (P/TBV)", rows[11].val, rows[11].st],
];
const csv = csvRows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-us-bank-ratios-scorecard.csv";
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