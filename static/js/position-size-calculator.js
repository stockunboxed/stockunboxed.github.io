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
function fmtUSD(v, dec) {
if (!Number.isFinite(v)) return "—";
const d = dec ?? 2;
const clean = Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v;
const abs = Math.abs(clean).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
return clean < 0 ? `-$${abs}` : `$${abs}`;
}
function fmtPct(v, dec) {
if (!Number.isFinite(v)) return "—";
const d = dec ?? 2;
const clean = Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v;
return `${clean.toFixed(d)}%`;
}
const PRESETS = {
swing: { acct: 50000, risk: 1.0, entry: 100.0, stop: 90.0, target: 130.0, cap: 25.0 },
tightcap: { acct: 50000, risk: 2.0, entry: 100.0, stop: 98.0, target: 106.0, cap: 25.0 },
small: { acct: 10000, risk: 1.5, entry: 50.0, stop: 47.0, target: 59.0, cap: 25.0 },
};
function resetBase(key) {
const p = PRESETS[key] || PRESETS.swing;
if (byId("ps-acct")) byId("ps-acct").value = String(p.acct);
if (byId("ps-risk")) byId("ps-risk").value = p.risk.toFixed(1);
if (byId("ps-entry")) byId("ps-entry").value = p.entry.toFixed(2);
if (byId("ps-stop")) byId("ps-stop").value = p.stop.toFixed(2);
if (byId("ps-target")) byId("ps-target").value = p.target.toFixed(2);
if (byId("ps-cap")) byId("ps-cap").value = p.cap.toFixed(0);
}
function calculate() {
const acct = Math.max(0, numVal("ps-acct", 50000));
const riskPct = Math.max(0, numVal("ps-risk", 1.0));
const entry = Math.max(0, numVal("ps-entry", 100.0));
const stop = Math.max(0, numVal("ps-stop", 90.0));
const target = Math.max(0, numVal("ps-target", 130.0));
const capPct = Math.max(1, Math.min(100, numVal("ps-cap", 25.0)));
const warnEl = byId("ps-err-warn");
const capBanner = byId("ps-cap-banner");
if (!(entry > 0) || Math.abs(entry - stop) < 0.0001) {
if (warnEl) {
warnEl.classList.remove("hidden");
warnEl.textContent = "Stop-loss must differ from entry price (and entry must be > $0).";
}
if (capBanner) capBanner.classList.add("hidden");
["ps-kpi-shares", "ps-kpi-pos", "ps-kpi-risk", "ps-kpi-rr"].forEach((id) => setText(id, "—"));
setText("ps-kpi-shares-sub", "Invalid entry / stop");
setText("ps-kpi-pos-sub", "—");
setText("ps-kpi-risk-sub", "—");
setText("ps-kpi-rr-sub", "—");
return { valid: false };
}
if (warnEl) warnEl.classList.add("hidden");
const isLong = entry > stop;
const stopDist = Math.abs(entry - stop);
const stopDistPct = (stopDist / entry) * 100;
const maxRiskDollars = acct * (riskPct / 100);
const uncappedFrac = maxRiskDollars / stopDist;
const uncappedShares = Math.floor(uncappedFrac);
const maxPosDollars = acct * (capPct / 100);
const capShares = Math.floor(maxPosDollars / entry);
const isCapped = uncappedShares > capShares;
const finalShares = isCapped ? capShares : uncappedShares;
const finalFrac = isCapped ? maxPosDollars / entry : uncappedFrac;
const posValue = finalShares * entry;
const posPct = acct > 0 ? (posValue / acct) * 100 : NaN;
const actualRisk = finalShares * stopDist;
const actualRiskPct = acct > 0 ? (actualRisk / acct) * 100 : NaN;
const rewardPerShare = isLong ? (target - entry) : (entry - target);
const rr = rewardPerShare > 0 ? rewardPerShare / stopDist : NaN;
const targetProfit = rewardPerShare > 0 ? finalShares * rewardPerShare : NaN;
const breakevenWin = Number.isFinite(rr) && rr > 0 ? (100 / (1 + rr)) : NaN;
if (capBanner) {
capBanner.classList.toggle("hidden", !isCapped);
if (isCapped) {
capBanner.textContent = `Portfolio Cap Guardrail Active: Uncapped ${uncappedShares.toLocaleString("en-US")} shares (${fmtUSD(uncappedShares * entry, 0)}) trimmed to ${finalShares.toLocaleString("en-US")} shares (${fmtPct(capPct, 0)} cap), reducing actual risk to ${fmtUSD(actualRisk, 0)} (${fmtPct(actualRiskPct, 2)}).`;
}
}
setText("ps-kpi-shares", `${finalShares.toLocaleString("en-US")} sh`);
setText("ps-kpi-shares-sub", `${isLong ? "Long" : "Short"} • Fractional: ${finalFrac.toFixed(2)} sh • Stop -${fmtUSD(stopDist, 2)} (${fmtPct(stopDistPct, 1)})`);
setText("ps-kpi-pos", fmtUSD(posValue, 0));
setText("ps-kpi-pos-sub", `${fmtPct(posPct, 1)} of ${fmtUSD(acct, 0)} account`);
setText("ps-kpi-risk", fmtUSD(actualRisk, 0));
setText("ps-kpi-risk-sub", `${fmtPct(actualRiskPct, 2)} actual risk (Budget ${fmtUSD(maxRiskDollars, 0)})`);
setText("ps-kpi-rr", Number.isFinite(rr) ? `${rr.toFixed(2)}:1` : "—");
setText("ps-kpi-rr-sub", Number.isFinite(targetProfit) ? `Target +${fmtUSD(targetProfit, 0)} • Breakeven ${fmtPct(breakevenWin, 1)}` : "Set Target beyond Entry for R:R");
return {
valid: true, acct, riskPct, entry, stop, target, capPct,
isLong, finalShares, finalFrac, posValue, posPct, actualRisk, actualRiskPct, rr, targetProfit, breakevenWin
};
}
function init() {
["ps-acct", "ps-risk", "ps-entry", "ps-stop", "ps-target", "ps-cap"].forEach((id) => {
const el = byId(id);
if (el) {
el.addEventListener("input", calculate);
el.addEventListener("change", calculate);
}
});
document.querySelectorAll("[data-ps-preset]").forEach((btn) => {
btn.addEventListener("click", () => {
resetBase(btn.getAttribute("data-ps-preset"));
calculate();
});
});
const csvBtn = byId("ps-csv-btn");
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const r = calculate();
if (!r.valid) return;
const rows = [
["Parameter", "Value"],
["Direction", r.isLong ? "Long" : "Short"],
["Account Equity ($)", r.acct],
["Risk Budget (%)", r.riskPct.toFixed(2) + "%"],
["Entry Price ($)", r.entry.toFixed(2)],
["Stop-Loss Price ($)", r.stop.toFixed(2)],
["Target Price ($)", r.target.toFixed(2)],
["Max Position Cap (%)", r.capPct.toFixed(1) + "%"],
["Recommended Whole Shares", r.finalShares],
["Fractional Shares", r.finalFrac.toFixed(2)],
["Position Size ($)", r.posValue.toFixed(2)],
["Portfolio Allocation (%)", r.posPct.toFixed(1) + "%"],
["Actual Dollar Risk ($)", r.actualRisk.toFixed(2)],
["Actual Account Risk (%)", r.actualRiskPct.toFixed(2) + "%"],
["Risk-to-Reward Ratio", Number.isFinite(r.rr) ? `${r.rr.toFixed(2)}:1` : "—"],
["Target Profit ($)", Number.isFinite(r.targetProfit) ? r.targetProfit.toFixed(2) : "—"],
["Breakeven Win Rate (%)", Number.isFinite(r.breakevenWin) ? r.breakevenWin.toFixed(1) + "%" : "—"],
];
const csv = rows.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "stockunboxed-position-size-trade-plan.csv";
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