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
function fmtMult(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : v;
return `${clean.toFixed(2)}×`;
}
function fmtPct(v, dec) {
if (!Number.isFinite(v)) return "—";
const d = dec ?? 1;
const clean = Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v;
return `${clean.toFixed(d)}%`;
}
function fmtM(v) {
if (!Number.isFinite(v)) return "—";
const abs = Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: 0 });
return v < 0 ? `-$${abs}M` : `$${abs}M`;
}
const PRESETS = {
industrial: { rev: 10000, cogs: 5800, ebit: 2000, ni: 1500, cash: 1500, ca: 4500, inv: 900, ta: 12000, cl: 2500, debt: 3000, tl: 6000, eq: 6000 },
saas: { rev: 4000, cogs: 800, ebit: 1000, ni: 800, cash: 2400, ca: 3200, inv: 0, ta: 6000, cl: 1600, debt: 600, tl: 2400, eq: 3600 },
retailer: { rev: 20000, cogs: 15000, ebit: 1200, ni: 700, cash: 600, ca: 4200, inv: 2400, ta: 14000, cl: 3500, debt: 5600, tl: 9800, eq: 4200 },
};
function resetBase(key) {
const p = PRESETS[key] || PRESETS.industrial;
const map = {
"cs-rev": p.rev, "cs-cogs": p.cogs, "cs-ebit": p.ebit, "cs-ni": p.ni,
"cs-cash": p.cash, "cs-ca": p.ca, "cs-inv": p.inv, "cs-ta": p.ta,
"cs-cl": p.cl, "cs-debt": p.debt, "cs-tl": p.tl, "cs-eq": p.eq,
};
Object.keys(map).forEach((id) => {
const el = byId(id);
if (el) el.value = String(map[id]);
});
}
function calculate() {
const rev = Math.max(0, numVal("cs-rev", 10000));
const cogs = Math.max(0, numVal("cs-cogs", 5800));
const ebit = numVal("cs-ebit", 2000);
const ni = numVal("cs-ni", 1500);
const cash = Math.max(0, numVal("cs-cash", 1500));
const ca = Math.max(0, numVal("cs-ca", 4500));
const inv = Math.max(0, numVal("cs-inv", 900));
const ta = Math.max(0, numVal("cs-ta", 12000));
const cl = Math.max(0, numVal("cs-cl", 2500));
const debt = Math.max(0, numVal("cs-debt", 3000));
const tl = Math.max(0, numVal("cs-tl", 6000));
const eq = numVal("cs-eq", 6000);
const curRatio = cl > 0 ? ca / cl : NaN;
const quickRatio = cl > 0 ? (ca - inv) / cl : NaN;
const cashRatio = cl > 0 ? cash / cl : NaN;
const deRatio = eq > 0 ? debt / eq : NaN;
const liabAssets = ta > 0 ? (tl / ta) * 100 : NaN;
const gm = rev > 0 ? ((rev - cogs) / rev) * 100 : NaN;
const opm = rev > 0 ? (ebit / rev) * 100 : NaN;
const netm = rev > 0 ? (ni / rev) * 100 : NaN;
const roa = ta > 0 ? (ni / ta) * 100 : NaN;
const roe = eq > 0 ? (ni / eq) * 100 : NaN;
const capEmp = ta - cl;
const roce = capEmp > 0 ? (ebit / capEmp) * 100 : NaN;
const wc = ca - cl;
setText("cs-kpi-cur", fmtMult(curRatio));
setText("cs-kpi-cur-sub", `Quick ${fmtMult(quickRatio)} • Cash ${fmtMult(cashRatio)}`);
setText("cs-kpi-de", fmtMult(deRatio));
setText("cs-kpi-de-sub", `Liab/Assets ${fmtPct(liabAssets, 1)} • WC ${fmtM(wc)}`);
setText("cs-kpi-roe", fmtPct(roe, 2));
setText("cs-kpi-roe-sub", `ROA ${fmtPct(roa, 2)} • Net Margin ${fmtPct(netm, 1)}`);
setText("cs-kpi-roce", fmtPct(roce, 2));
setText("cs-kpi-roce-sub", `Op Margin ${fmtPct(opm, 1)} • Gross Margin ${fmtPct(gm, 1)}`);
const balanceDiff = Math.abs(ta - (tl + eq));
const warnEl = byId("cs-bal-warn");
if (warnEl) {
warnEl.classList.toggle("hidden", balanceDiff <= 1);
if (balanceDiff > 1) {
warnEl.textContent = `Balance Sheet Check: Total Assets (${fmtM(ta)}) differs from Total Liabilities + Equity (${fmtM(tl + eq)}) by ${fmtM(ta - (tl + eq))}.`;
}
}
const nonCa = Math.max(0, ta - ca);
const nonCl = Math.max(0, tl - cl);
setText("cs-bs-ca", fmtPct(ta > 0 ? (ca / ta) * 100 : NaN, 1));
setText("cs-bs-cash", fmtPct(ta > 0 ? (cash / ta) * 100 : NaN, 1));
setText("cs-bs-inv", fmtPct(ta > 0 ? (inv / ta) * 100 : NaN, 1));
setText("cs-bs-nonca", fmtPct(ta > 0 ? (nonCa / ta) * 100 : NaN, 1));
setText("cs-bs-cl", fmtPct(ta > 0 ? (cl / ta) * 100 : NaN, 1));
setText("cs-bs-noncl", fmtPct(ta > 0 ? (nonCl / ta) * 100 : NaN, 1));
setText("cs-bs-eq", fmtPct(ta > 0 ? (eq / ta) * 100 : NaN, 1));
setText("cs-is-cogs", fmtPct(rev > 0 ? (cogs / rev) * 100 : NaN, 1));
setText("cs-is-gm", fmtPct(gm, 1));
setText("cs-is-ebit", fmtPct(opm, 1));
setText("cs-is-ni", fmtPct(netm, 1));
return {
inputs: { rev, cogs, ebit, ni, cash, ca, inv, ta, cl, debt, tl, eq },
ratios: { curRatio, quickRatio, cashRatio, deRatio, liabAssets, gm, opm, netm, roa, roe, roce, wc },
};
}
function init() {
["cs-rev", "cs-cogs", "cs-ebit", "cs-ni", "cs-cash", "cs-ca", "cs-inv", "cs-ta", "cs-cl", "cs-debt", "cs-tl", "cs-eq"].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-cs-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
resetBase(btn.getAttribute("data-cs-preset"));
calculate();
});
});
const csvBtn = byId("cs-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const { inputs: i, ratios: r } = calculate();
const rows = [
["Metric", "Value"],
["Revenue ($M)", i.rev],
["COGS ($M)", i.cogs],
["EBIT ($M)", i.ebit],
["Net Income ($M)", i.ni],
["Cash ($M)", i.cash],
["Current Assets ($M)", i.ca],
["Inventory ($M)", i.inv],
["Total Assets ($M)", i.ta],
["Current Liabilities ($M)", i.cl],
["Total Debt ($M)", i.debt],
["Total Liabilities ($M)", i.tl],
["Shareholders Equity ($M)", i.eq],
["Current Ratio", fmtMult(r.curRatio)],
["Quick Ratio", fmtMult(r.quickRatio)],
["Cash Ratio", fmtMult(r.cashRatio)],
["Debt-to-Equity", fmtMult(r.deRatio)],
["Liabilities / Assets", fmtPct(r.liabAssets, 1)],
["Gross Margin", fmtPct(r.gm, 1)],
["Operating Margin (EBIT)", fmtPct(r.opm, 1)],
["Net Margin", fmtPct(r.netm, 1)],
["Return on Assets (ROA)", fmtPct(r.roa, 2)],
["Return on Equity (ROE)", fmtPct(r.roe, 2)],
["ROCE", fmtPct(r.roce, 2)],
["Working Capital ($M)", fmtM(r.wc)],
];
const csv = rows.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-balance-sheet-ratios-usd.csv";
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