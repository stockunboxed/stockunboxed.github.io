(function () {
"use strict";
const SHARES_M = 81.43;
const BASE_NET_DEBT_B = 1.2;
const SKYDIO_DEBT_B = 1.2;
const BASE = {
price: 440.53,
rev: 3.62,
softMix: 48.0,
ebitdaM: 25.6,
fcfConv: 40.5,
sbc: 585,
skydio: false,
};
function byId(id) {
return document.getElementById(id);
}
function num(id, fallback) {
const el = byId(id);
const v = el ? parseFloat(el.value) : NaN;
return Number.isFinite(v) ? v : fallback;
}
function setText(id, val) {
const el = byId(id);
if (el) el.textContent = val;
}
function fmtB(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : v;
return "$" + clean.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "B";
}
function fmtSignedM(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.round(v);
if (clean === 0) return "$0M";
const abs = Math.abs(clean).toLocaleString("en-US");
return (clean > 0 ? "+$" : "-$") + abs + "M";
}
function fmtM(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.round(v);
const abs = Math.abs(clean).toLocaleString("en-US");
return (clean < 0 ? "-$" : "$") + abs + "M";
}
function syncPair(numId, rangeId) {
const nEl = byId(numId);
const rEl = byId(rangeId);
if (!nEl || !rEl) return;
nEl.addEventListener("input", () => {
rEl.value = nEl.value;
calculate();
});
rEl.addEventListener("input", () => {
nEl.value = rEl.value;
calculate();
});
}
function setPair(numId, rangeId, val) {
const nEl = byId(numId);
const rEl = byId(rangeId);
if (nEl) nEl.value = val;
if (rEl) rEl.value = val;
}
function computeCase(p, revB, softPct, ebitdaM, fcfConv, sbcM, skydio) {
const mcapB = (SHARES_M * p) / 1000;
const netDebtB = BASE_NET_DEBT_B + (skydio ? SKYDIO_DEBT_B : 0);
const evB = mcapB + netDebtB;
const ebitdaValM = revB * 1000 * (ebitdaM / 100);
const fcfM = ebitdaValM * (fcfConv / 100);
const trueFcfM = fcfM - sbcM;
const evRev = p > 0 && revB > 0 ? evB / revB : NaN;
const evEbitda = p > 0 && ebitdaValM > 0 ? (evB * 1000) / ebitdaValM : NaN;
const evFcf = p > 0 && fcfM > 0 ? (evB * 1000) / fcfM : NaN;
const gm = softPct * 0.75 + (100 - softPct) * 0.45;
const sbcRevPct = revB > 0 ? (sbcM / (revB * 1000)) * 100 : NaN;
const sbcMcapPct = mcapB > 0 ? (sbcM / (mcapB * 1000)) * 100 : NaN;
return { mcapB, netDebtB, evB, ebitdaValM, fcfM, trueFcfM, evRev, evEbitda, evFcf, gm, sbcRevPct, sbcMcapPct };
}
function calculate() {
const price = Math.max(0, num("axon-price", BASE.price));
const revB = Math.max(0, num("axon-rev", BASE.rev));
const softPct = Math.min(100, Math.max(0, num("axon-soft-mix", BASE.softMix)));
const ebitdaM = Math.max(0, num("axon-ebitda-m", BASE.ebitdaM));
const fcfConv = Math.max(0, num("axon-fcf-conv", BASE.fcfConv));
const sbcM = Math.max(0, num("axon-sbc", BASE.sbc));
const skydio = byId("axon-skydio-debt") ? byId("axon-skydio-debt").checked : false;
const c = computeCase(price, revB, softPct, ebitdaM, fcfConv, sbcM, skydio);
setText("axon-kpi-ev", price > 0 ? fmtB(c.evB) : "—");
const evRevStr = Number.isFinite(c.evRev) ? c.evRev.toFixed(1) + "×" : "—";
const evEbStr = Number.isFinite(c.evEbitda) ? c.evEbitda.toFixed(1) + "×" : "—";
setText("axon-kpi-ev-sub", `${evRevStr} EV/Rev • ${evEbStr} EV/Adj. EBITDA • ${price > 0 ? fmtB(c.mcapB) : "—"} MCap`);
setText("axon-kpi-fcf", fmtM(c.fcfM));
const evFcfStr = Number.isFinite(c.evFcf) ? c.evFcf.toFixed(1) + "×" : "—";
setText("axon-kpi-fcf-sub", `${evFcfStr} EV/FCF • ${fcfConv.toFixed(1)}% of ${fmtM(c.ebitdaValM)} Adj. EBITDA`);
const tfEl = byId("axon-kpi-truefcf");
if (tfEl) {
tfEl.textContent = fmtSignedM(c.trueFcfM);
tfEl.className = "font-mono text-[26px] font-extrabold tabular-nums mt-1 " + (c.trueFcfM >= 0 ? "text-[#15803D]" : "text-[#991B1B]");
}
const sbcRevStr = Number.isFinite(c.sbcRevPct) ? c.sbcRevPct.toFixed(1) + "%" : "—";
const sbcMcStr = Number.isFinite(c.sbcMcapPct) ? c.sbcMcapPct.toFixed(2) + "%" : "—";
setText("axon-kpi-truefcf-sub", `${fmtM(sbcM)} SBC = ${sbcRevStr} of Rev • ${sbcMcStr} of MCap`);
setText("axon-kpi-gm", c.gm.toFixed(1) + "%");
setText("axon-kpi-gm-sub", `${softPct.toFixed(1)}% S&S @ 75% GM vs. ${(100 - softPct).toFixed(1)}% Devices @ 45% GM`);
const softB = revB * (softPct / 100);
const hardB = revB - softB;
const bSoft = byId("axon-bar-soft");
const bHard = byId("axon-bar-hard");
if (bSoft) {
bSoft.style.width = softPct.toFixed(1) + "%";
bSoft.textContent = softPct >= 18 ? `Software & Services ${softPct.toFixed(1)}%` : "";
}
if (bHard) {
bHard.style.width = (100 - softPct).toFixed(1) + "%";
bHard.textContent = (100 - softPct) >= 18 ? `Connected Devices ${(100 - softPct).toFixed(1)}%` : "";
}
setText("axon-leg-soft", `Software & Services: ${fmtB(softB)} (${softPct.toFixed(1)}%)`);
setText("axon-leg-hard", `Connected Devices: ${fmtB(hardB)} (${(100 - softPct).toFixed(1)}%)`);
return { price, revB, softPct, ebitdaM, fcfConv, sbcM, skydio, c };
}
function resetBase() {
setPair("axon-price", "axon-price-range", BASE.price);
setPair("axon-rev", "axon-rev-range", BASE.rev);
setPair("axon-soft-mix", "axon-soft-mix-range", BASE.softMix);
if (byId("axon-ebitda-m")) byId("axon-ebitda-m").value = BASE.ebitdaM;
if (byId("axon-fcf-conv")) byId("axon-fcf-conv").value = BASE.fcfConv;
setPair("axon-sbc", "axon-sbc-range", BASE.sbc);
if (byId("axon-skydio-debt")) byId("axon-skydio-debt").checked = BASE.skydio;
}
function csvCell(v) {
const s = String(v);
return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function init() {
if (!byId("axon-price")) return;
syncPair("axon-price", "axon-price-range");
syncPair("axon-rev", "axon-rev-range");
syncPair("axon-soft-mix", "axon-soft-mix-range");
syncPair("axon-sbc", "axon-sbc-range");
["axon-ebitda-m", "axon-fcf-conv"].forEach((id) => {
const el = byId(id);
if (el) el.addEventListener("input", calculate);
});
const skEl = byId("axon-skydio-debt");
if (skEl) skEl.addEventListener("change", calculate);
document.querySelectorAll("[data-axon-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
const key = btn.getAttribute("data-axon-preset");
resetBase();
if (key === "exinv") {
if (byId("axon-fcf-conv")) byId("axon-fcf-conv").value = 65.0;
} else if (key === "2028") {
setPair("axon-rev", "axon-rev-range", 6.0);
setPair("axon-soft-mix", "axon-soft-mix-range", 55.0);
if (byId("axon-ebitda-m")) byId("axon-ebitda-m").value = 28.0;
if (byId("axon-fcf-conv")) byId("axon-fcf-conv").value = 60.0;
setPair("axon-sbc", "axon-sbc-range", 600);
if (byId("axon-skydio-debt")) byId("axon-skydio-debt").checked = true;
}
calculate();
});
});
const csvBtn = byId("axon-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const cur = calculate();
const p = cur.price;
const scenarios = [
["Current Custom Inputs", cur.price, cur.revB, cur.softPct, cur.ebitdaM, cur.fcfConv, cur.sbcM, cur.skydio],
["FY2026 Guidance Base", p, 3.62, 48.0, 25.6, 40.5, 585, false],
["FY2026 Ex-Inventory Norm.", p, 3.62, 48.0, 25.6, 65.0, 585, false],
["2028 Management Target ($6.0B)", p, 6.00, 55.0, 28.0, 60.0, 600, true],
];
const rows = [
["Scenario", "Share Price ($)", "Revenue ($B)", "S&S Mix (%)", "Adj. EBITDA ($M)", "Headline FCF ($M)", "Annual SBC ($M)", "SBC-Adjusted FCF ($M)", "Enterprise Value ($B)", "EV/Rev", "EV/Adj. EBITDA", "EV/FCF", "Blended GM (%)"],
];
scenarios.forEach((sc) => {
const res = computeCase(sc[1], sc[2], sc[3], sc[4], sc[5], sc[6], sc[7]);
rows.push([
sc[0], sc[1].toFixed(2), sc[2].toFixed(2), sc[3].toFixed(1) + "%",
res.ebitdaValM.toFixed(0), res.fcfM.toFixed(0), sc[6].toFixed(0), res.trueFcfM.toFixed(0),
sc[1] > 0 ? res.evB.toFixed(2) : "—",
Number.isFinite(res.evRev) ? res.evRev.toFixed(1) + "x" : "—",
Number.isFinite(res.evEbitda) ? res.evEbitda.toFixed(1) + "x" : "—",
Number.isFinite(res.evFcf) ? res.evFcf.toFixed(1) + "x" : "—",
res.gm.toFixed(1) + "%",
]);
});
const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-axon-valuation-sbc-model.csv";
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