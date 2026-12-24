(function () {
"use strict";
const PRESETS = {
default: { E: 700, D: 300, Rf: 4.40, bL: 1.12, ERP: 5.00, Rd: 6.00, T: 21.0 },
bigtech: { E: 950, D: 50,  Rf: 4.40, bL: 1.20, ERP: 5.00, Rd: 4.90, T: 21.0 },
levind:  { E: 450, D: 550, Rf: 4.40, bL: 1.45, ERP: 5.00, Rd: 7.80, T: 21.0 },
nol163j: { E: 600, D: 400, Rf: 4.40, bL: 1.35, ERP: 5.00, Rd: 8.50, T: 0.0 }
};
function el(id) { return document.getElementById(id); }
function fmtM(n, dec = 1) {
if (!Number.isFinite(n)) return "—";
return `$${n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })}M`;
}
function calcBondPV(bookD, interest, maturity, ytmPct) {
const r = ytmPct / 100.0;
if (r <= 0) return interest * maturity + bookD;
return interest * (1.0 - Math.pow(1.0 + r, -maturity)) / r + bookD / Math.pow(1.0 + r, maturity);
}
let latestState = {};
function calculate() {
const E = Math.max(0, parseFloat(el("wacc-equity")?.value || "700") || 0);
const D = Math.max(0, parseFloat(el("wacc-debt")?.value || "300") || 0);
const Rf = Math.max(0, parseFloat(el("wacc-rf")?.value || "4.40") || 0);
const bL = Math.max(0, parseFloat(el("wacc-beta")?.value || "1.12") || 0);
const ERP = Math.max(0, parseFloat(el("wacc-erp")?.value || "5.00") || 0);
const T = Math.max(0, Math.min(60, parseFloat(el("wacc-tax-rate")?.value || "21.0") || 0));
const mode = el("wacc-rd-mode")?.value || "direct";
const intWrap = el("wacc-interest-wrap");
if (intWrap) intWrap.classList.toggle("hidden", mode !== "effective");
let Rd = Math.max(0, parseFloat(el("wacc-rd-pre")?.value || "6.00") || 0);
if (mode === "effective") {
const intExp = Math.max(0, parseFloat(el("wacc-interest-exp")?.value || "18.0") || 0);
Rd = D > 0 ? (intExp / D) * 100.0 : 0;
if (el("wacc-rd-pre")) el("wacc-rd-pre").value = Rd.toFixed(2);
}
const V = E + D;
const wE = V > 0 ? E / V : 0;
const wD = V > 0 ? D / V : 0;
const de = E > 0 ? D / E : 0;
const Re = Rf + bL * ERP;
const RdAT = Rd * (1.0 - T / 100.0);
const wRe = wE * Re;
const wRd = wD * RdAT;
const wacc = wRe + wRd;
const preTaxWacc = wE * Re + wD * Rd;
const shieldBps = Math.round((preTaxWacc - wacc) * 100);
const shieldUSD = D * (Rd / 100.0) * (T / 100.0);
const bU = bL / (1.0 + (1.0 - T / 100.0) * de);
const Ru = Rf + bU * ERP;
if (el("wacc-cap-v")) el("wacc-cap-v").textContent = `V = ${fmtM(V, 1)}`;
if (el("wacc-cap-ev")) el("wacc-cap-ev").textContent = `E/V = ${(wE * 100).toFixed(2)}%`;
if (el("wacc-cap-dv")) el("wacc-cap-dv").textContent = `D/V = ${(wD * 100).toFixed(2)}%`;
if (el("wacc-cap-de")) el("wacc-cap-de").textContent = `D/E = ${de.toFixed(2)}x`;
if (el("res-wacc")) el("res-wacc").textContent = `${wacc.toFixed(2)}%`;
if (el("res-wacc-sub")) el("res-wacc-sub").textContent = `Pre-Tax WACC: ${preTaxWacc.toFixed(2)}% • Tax Shield Saves ${shieldBps} bps`;
if (el("res-rdat")) el("res-rdat").textContent = `${RdAT.toFixed(2)}%`;
if (el("res-rdat-sub")) el("res-rdat-sub").textContent = `${Rd.toFixed(2)}% pre-tax • ${(wD * 100).toFixed(2)}% debt weight → ${wRd.toFixed(2)}% WACC contribution • ${fmtM(shieldUSD, 2)}/yr tax shield`;
if (el("res-re")) el("res-re").textContent = `${Re.toFixed(2)}%`;
if (el("res-re-sub")) el("res-re-sub").textContent = `${Rf.toFixed(2)}% Rf + ${bL.toFixed(2)} β × ${ERP.toFixed(2)}% ERP • ${(wE * 100).toFixed(2)}% equity weight → ${wRe.toFixed(2)}% WACC contribution`;
if (el("res-ru")) el("res-ru").textContent = `${Ru.toFixed(2)}%`;
if (el("res-ru-sub")) el("res-ru-sub").textContent = `Hamada Unlevered Beta: ${bU.toFixed(3)} • Debt-Free Discount Rate`;
const eqPct = wacc > 0 ? (wRe / wacc) * 100 : 100;
const dbPct = wacc > 0 ? 100 - eqPct : 0;
if (el("wacc-bar-eq")) { el("wacc-bar-eq").style.width = `${eqPct.toFixed(1)}%`; el("wacc-bar-eq").textContent = eqPct >= 14 ? `Equity ${eqPct.toFixed(1)}%` : ""; }
if (el("wacc-bar-db")) { el("wacc-bar-db").style.width = `${dbPct.toFixed(1)}%`; el("wacc-bar-db").textContent = dbPct >= 14 ? `Debt ${dbPct.toFixed(1)}%` : ""; }
if (el("wacc-leg-eq")) el("wacc-leg-eq").textContent = `Equity Contribution: ${wRe.toFixed(2)}% (${eqPct.toFixed(1)}% of WACC)`;
if (el("wacc-leg-db")) el("wacc-leg-db").textContent = `After-Tax Debt Contribution: ${wRd.toFixed(2)}% (${dbPct.toFixed(1)}% of WACC)`;
const pvBook = Math.max(0, parseFloat(el("pv-book")?.value || "300") || 0);
const pvInt = Math.max(0, parseFloat(el("pv-int")?.value || "18") || 0);
const pvMat = Math.max(1, parseFloat(el("pv-mat")?.value || "5") || 5);
const pvYtm = Math.max(0.01, parseFloat(el("pv-ytm")?.value || "7.0") || 7.0);
const pvVal = calcBondPV(pvBook, pvInt, pvMat, pvYtm);
const pvDiffPct = pvBook > 0 ? (pvVal / pvBook - 1.0) * 100.0 : 0;
if (el("pv-out")) el("pv-out").textContent = `${fmtM(pvVal, 2)} (${pvDiffPct >= 0 ? "+" : ""}${pvDiffPct.toFixed(2)}% vs. book)`;
const cellOut = {
"xl-b2": fmtM(E, 1), "xl-b3": fmtM(D, 1), "xl-b4": fmtM(V, 1),
"xl-b5": `${(wE * 100).toFixed(2)}%`, "xl-b6": `${(wD * 100).toFixed(2)}%`,
"xl-b7": `${Rf.toFixed(2)}%`, "xl-b8": bL.toFixed(2), "xl-b9": `${ERP.toFixed(2)}%`,
"xl-b10": `${Re.toFixed(2)}%`, "xl-b11": `${Rd.toFixed(2)}%`, "xl-b12": `${T.toFixed(2)}%`,
"xl-b13": `${RdAT.toFixed(2)}%`, "xl-b14": `${wRe.toFixed(2)}%`, "xl-b15": `${wRd.toFixed(2)}%`,
"xl-b16": `${wacc.toFixed(2)}%`, "xl-b17": `${wacc.toFixed(2)}%`, "xl-b18": fmtM(pvVal, 2)
};
Object.keys(cellOut).forEach((id) => { if (el(id)) el(id).textContent = cellOut[id]; });
latestState = { E, D, Rf, bL, ERP, Rd, T, pvBook, pvInt, pvMat, pvYtm, pvVal };
}
function excelRows() {
const s = latestState;
return [
["Line Item", "Formula / Input", "Note"],
["Market Value of Equity ($M)", String(s.E), "Input"],
["Market Value of Debt ($M)", String(s.D), "Input"],
["Total Capital (V)", "=B2+B3", "Auto"],
["Equity Weight (E/V)", "=B2/B4", "Auto"],
["Debt Weight (D/V)", "=B3/B4", "Auto"],
["Risk-Free Rate (Rf)", `${s.Rf}%`, "Input"],
["Levered Beta (bL)", String(s.bL), "Input"],
["Equity Risk Premium (ERP)", `${s.ERP}%`, "Input"],
["Cost of Equity (Re)", "=B7+(B8*B9)", "CAPM"],
["Pre-Tax Cost of Debt (Rd)", `${s.Rd}%`, "Input"],
["Marginal Tax Rate (T)", `${s.T}%`, "IRC 11"],
["After-Tax Cost of Debt", "=B11*(1-B12)", "Tax Shield"],
["Weighted Cost of Equity", "=B5*B10", "Auto"],
["Weighted After-Tax Debt", "=B6*B13", "Auto"],
["WACC (Step-by-Step)", "=B14+B15", "Auto"],
["WACC (Single-Cell Formula)", "=(B2/(B2+B3))*(B7+B8*B9)+(B3/(B2+B3))*B11*(1-B12)", "Auto"],
["Market Value of Debt (Bond PV)", `=PV(${s.pvYtm}%,${s.pvMat},-${s.pvInt},-${s.pvBook})`, "PV Check"]
];
}
function copyExcel() {
const tsv = excelRows().slice(1).map((r) => r.join("\t")).join("\n");
const btn = el("wacc-copy-excel");
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(tsv).then(() => {
if (btn) { btn.textContent = "Copied A2:C18!"; setTimeout(() => { btn.textContent = "Copy All Excel Formulas"; }, 2000); }
});
}
}
function downloadCSV() {
const csv = excelRows().map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-wacc-cost-of-debt-template.csv";
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
}
function init() {
["wacc-equity", "wacc-debt", "wacc-rf", "wacc-beta", "wacc-erp", "wacc-rd-pre", "wacc-interest-exp", "wacc-tax-rate", "wacc-rd-mode", "pv-book", "pv-int", "pv-mat", "pv-ytm"].forEach((id) => {
const node = el(id);
if (node) { node.addEventListener("input", calculate); node.addEventListener("change", calculate); }
});
document.querySelectorAll("[data-wacc-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const p = PRESETS[btn.getAttribute("data-wacc-preset")];
if (!p) return;
if (el("wacc-equity")) el("wacc-equity").value = p.E;
if (el("wacc-debt")) el("wacc-debt").value = p.D;
if (el("wacc-rf")) el("wacc-rf").value = p.Rf.toFixed(2);
if (el("wacc-beta")) el("wacc-beta").value = p.bL.toFixed(2);
if (el("wacc-erp")) el("wacc-erp").value = p.ERP.toFixed(2);
if (el("wacc-rd-mode")) el("wacc-rd-mode").value = "direct";
if (el("wacc-rd-pre")) el("wacc-rd-pre").value = p.Rd.toFixed(2);
if (el("wacc-tax-rate")) el("wacc-tax-rate").value = p.T.toFixed(1);
calculate();
});
});
document.querySelectorAll("[data-wacc-tax]").forEach((btn) => {
btn.addEventListener("click", () => {
if (el("wacc-tax-rate")) el("wacc-tax-rate").value = btn.getAttribute("data-wacc-tax");
calculate();
});
});
const applyPv = el("pv-apply-btn");
if (applyPv) {
applyPv.addEventListener("click", () => {
if (el("wacc-debt")) el("wacc-debt").value = latestState.pvVal.toFixed(2);
if (el("wacc-rd-mode")) el("wacc-rd-mode").value = "direct";
if (el("wacc-rd-pre")) el("wacc-rd-pre").value = latestState.pvYtm.toFixed(2);
calculate();
});
}
if (el("wacc-copy-excel")) el("wacc-copy-excel").addEventListener("click", copyExcel);
if (el("wacc-download-csv")) el("wacc-download-csv").addEventListener("click", downloadCSV);
calculate();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();