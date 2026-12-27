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
return Number.isFinite(v) ? Math.max(0, v) : fallback;
}
function fmtSignedUSD(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : v;
const absStr = Math.abs(clean).toLocaleString("en-US", {
minimumFractionDigits: 2,
maximumFractionDigits: 2,
});
if (clean > 0) return `+$${absStr}`;
if (clean < 0) return `-$${absStr}`;
return `$0.00`;
}
function fmtUSD(v) {
if (!Number.isFinite(v)) return "—";
const clean = Math.abs(v) < 0.005 ? 0 : Math.abs(v);
return "$" + clean.toLocaleString("en-US", {
minimumFractionDigits: 2,
maximumFractionDigits: 2,
});
}
function schwabFidelityMarginRate(margin) {
if (margin >= 250000) return 0.10575;
if (margin >= 100000) return 0.10825;
if (margin >= 50000) return 0.10875;
if (margin >= 25000) return 0.11825;
return 0.12325;
}
function vanguardMarginRate(margin) {
if (margin >= 250000) return 0.105;
if (margin >= 100000) return 0.110;
if (margin >= 50000) return 0.115;
if (margin >= 20000) return 0.120;
return 0.125;
}
function ibkrProMarginCost(margin) {
if (margin <= 0) return 0;
const tier1 = Math.min(margin, 100000) * 0.0564;
const tier2 = Math.max(0, Math.min(margin, 1000000) - 100000) * 0.0514;
const tier3 = Math.max(0, margin - 1000000) * 0.0489;
return tier1 + tier2 + tier3;
}
const PRESETS = {
index: { cash: 15000, nav: 100000, margin: 0, options: 0, rhGold: true },
options: { cash: 10000, nav: 100000, margin: 0, options: 600, rhGold: true },
margin: { cash: 0, nav: 150000, margin: 25000, options: 0, rhGold: true },
};
function resetBase(key) {
const p = PRESETS[key] || PRESETS.index;
if (byId("br-cash")) byId("br-cash").value = String(p.cash);
if (byId("br-nav")) byId("br-nav").value = String(p.nav);
if (byId("br-margin")) byId("br-margin").value = String(p.margin);
if (byId("br-options")) byId("br-options").value = String(p.options);
if (byId("br-rh-gold")) byId("br-rh-gold").checked = Boolean(p.rhGold);
}
function computeBrokers(cash, nav, margin, options, rhGold) {
const fidCash = cash * 0.0379;
const fidMargin = margin * schwabFidelityMarginRate(margin);
const fidOpt = options * 0.65;
const fidSub = 0;
const schCash = cash * 0.0001;
const schMargin = margin * schwabFidelityMarginRate(margin);
const schOpt = options * 0.65;
const schSub = 0;
const vanCash = cash * 0.0394;
const vanMargin = margin * vanguardMarginRate(margin);
const vanOpt = options * 1.00;
const vanSub = 0;
const ibkrCash = cash > 10000 ? (cash - 10000) * 0.0364 * Math.min(1, nav / 100000) : 0;
const ibkrMargin = ibkrProMarginCost(margin);
const ibkrOpt = options * 0.65;
const ibkrSub = 0;
const rhCash = rhGold ? cash * 0.0375 : 0;
const rhMargin = rhGold ? Math.max(0, margin - 1000) * 0.055 : margin * 0.055;
const rhOpt = options * 0.04;
const rhSub = rhGold ? 50 : 0;
const list = [
{ id: "fid", name: "Fidelity", cash: fidCash, margin: fidMargin, opt: fidOpt, sub: fidSub },
{ id: "sch", name: "Charles Schwab (Sweep)", cash: schCash, margin: schMargin, opt: schOpt, sub: schSub },
{ id: "van", name: "Vanguard", cash: vanCash, margin: vanMargin, opt: vanOpt, sub: vanSub },
{ id: "ibkr", name: "Interactive Brokers Pro", cash: ibkrCash, margin: ibkrMargin, opt: ibkrOpt, sub: ibkrSub },
{ id: "rh", name: rhGold ? "Robinhood Gold" : "Robinhood Standard", cash: rhCash, margin: rhMargin, opt: rhOpt, sub: rhSub },
];
list.forEach((b) => {
b.net = b.cash - b.margin - b.opt - b.sub;
});
return list;
}
function calculate() {
const cash = numVal("br-cash", 15000);
const nav = numVal("br-nav", 100000);
const margin = numVal("br-margin", 0);
const options = numVal("br-options", 0);
const rhGold = byId("br-rh-gold") ? byId("br-rh-gold").checked : true;
const brokers = computeBrokers(cash, nav, margin, options, rhGold);
const sorted = [...brokers].sort((a, b) => b.net - a.net);
const best = sorted[0];
const runner = sorted[1];
const worst = sorted[sorted.length - 1];
const spread = best.net - worst.net;
const fid = brokers[0];
const sch = brokers[1];
const schwabOpp = Math.max(0, fid.cash - sch.cash);
setText("br-kpi-best", `${best.name} (${fmtSignedUSD(best.net)}/yr)`);
setText("br-kpi-best-sub", `Runner-up: ${runner.name} ${fmtSignedUSD(runner.net)}/yr`);
setText("br-kpi-spread", `${fmtUSD(spread)} / yr`);
setText("br-kpi-spread-sub", `${best.name} vs. ${worst.name}`);
setText("br-kpi-schwab-opp", `${fmtUSD(schwabOpp)} / yr`);
setText("br-rh-label", rhGold ? "Robinhood Gold" : "Robinhood Standard");
brokers.forEach((b) => {
setText(`br-${b.id}-cash`, fmtSignedUSD(b.cash));
setText(`br-${b.id}-margin`, b.margin > 0 ? `-${fmtUSD(b.margin)}` : "$0.00");
setText(`br-${b.id}-opt`, b.opt > 0 ? `-${fmtUSD(b.opt)}` : "$0.00");
setText(`br-${b.id}-sub`, b.sub > 0 ? `-${fmtUSD(b.sub)}` : "$0.00");
const netEl = byId(`br-${b.id}-net`);
if (netEl) {
netEl.textContent = fmtSignedUSD(b.net);
netEl.className = "py-2.5 px-3 text-right font-mono font-bold tabular-nums " +
(b.net > 0 ? "text-[#15803D]" : (b.net < 0 ? "text-[#991B1B]" : "text-[#1C1917]"));
}
const rowEl = byId(`br-row-${b.id}`);
if (rowEl) {
rowEl.classList.toggle("bg-[#DCFCE7]/40", b.id === best.id);
}
});
return { cash, nav, margin, options, rhGold, brokers };
}
function init() {
["br-cash", "br-nav", "br-margin", "br-options", "br-rh-gold"].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-br-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
resetBase(btn.getAttribute("data-br-preset"));
calculate();
});
});
const csvBtn = byId("br-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const res = calculate();
const rows = [
["Broker", "Idle_Cash_Interest_USD", "Margin_Interest_USD", "Options_Fees_USD", "Subscription_Fee_USD", "Net_Annual_Impact_USD"],
...res.brokers.map((b) => [
b.name,
b.cash.toFixed(2),
(-b.margin).toFixed(2),
(-b.opt).toFixed(2),
(-b.sub).toFixed(2),
b.net.toFixed(2),
]),
];
const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-us-broker-comparison.csv";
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