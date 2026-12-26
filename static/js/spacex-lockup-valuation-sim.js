(function () {
  "use strict";

  const SHARES_B = 13.58;
  const Q3_LIQ_B = 89.86;
  const Q3_DEBT_B = 38.84;
  const Q3_NET_CASH_B = Q3_LIQ_B - Q3_DEBT_B; // +51.02B

  const BASE = {
    price: 155.0,
    eps27: 4.12,
    rev27: 165.17,
    capex: 37.5,
    ocf: 8.0,
    sellPct: 10,
  };

  const LOCKUPS = [
    { id: "q4", date: "2nd trading day post-Q4 2026 results (est. late Feb 2027)", tranche: "Track 2 (20%)", sharesB: 0.3519 },
    { id: "mar18", date: "Thu, Mar 18, 2027 (Day 280)", tranche: "Track 2 (10%)", sharesB: 0.17596 },
    { id: "q1", date: "2nd trading day post-Q1 2027 results (est. May 2027)", tranche: "Track 2 (20%)", sharesB: 0.3519 },
    { id: "may17", date: "Mon, May 17, 2027 (Day 340)", tranche: "Track 2 (10%)", sharesB: 0.17596 },
    { id: "jun14", date: "Sat, Jun 12, 2027 (Day 366 — 1st trading day Mon, Jun 14, 2027)", tranche: "Track 2 (20%, 351.9M) + Elon Musk (100%, 6.4B incl. 350M options)", sharesB: 6.7519 },
    { id: "q2", date: "2nd trading day post-Q2 2027 results (est. Aug 2027)", tranche: "Track 2 Final (20%)", sharesB: 0.3519 },
  ];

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

  function fmtValB(v) {
    if (!Number.isFinite(v)) return "—";
    if (Math.abs(v) >= 1000) return "$" + (v / 1000).toFixed(2) + "T";
    return "$" + v.toFixed(1) + "B";
  }

  function fmtSignedB(v) {
    if (!Number.isFinite(v)) return "—";
    const clean = Math.abs(v) < 0.05 ? 0 : v;
    const abs = Math.abs(clean).toFixed(1);
    if (clean > 0) return "+$" + abs + "B";
    if (clean < 0) return "-$" + abs + "B";
    return "$0.0B";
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

  function calculate() {
    const price = Math.max(0, num("spcx-price", BASE.price));
    const eps27 = num("spcx-eps27", BASE.eps27);
    const rev27 = num("spcx-rev27", BASE.rev27);
    const capex = Math.max(0, num("spcx-capex", BASE.capex));
    const ocf = num("spcx-ocf", BASE.ocf);
    const sellPct = Math.min(100, Math.max(0, num("spcx-sell-pct", BASE.sellPct)));

    const mcapB = SHARES_B * price;
    const evB = mcapB - Q3_NET_CASH_B;
    const fwdPE = price > 0 && eps27 > 0 ? price / eps27 : NaN;
    const fwdEvRev = price > 0 && rev27 > 0 ? evB / rev27 : NaN;

    const postQ4Gross = 0.3519 * price;
    const postQ4Sell = postQ4Gross * (sellPct / 100);
    const jun14Gross = 6.7519 * price;
    const jun14Sell = jun14Gross * (sellPct / 100);

    const q4FCF = ocf - capex;
    const pfNetCash = Q3_NET_CASH_B + q4FCF;
    const pfLiq = Math.max(0, Q3_LIQ_B + q4FCF);

    setText("spcx-kpi-mcap", fmtValB(mcapB));
    const peStr = Number.isFinite(fwdPE) ? fwdPE.toFixed(1) + "×" : "—";
    const evRevStr = Number.isFinite(fwdEvRev) ? fwdEvRev.toFixed(1) + "×" : "—";
    setText("spcx-kpi-mcap-sub", `${peStr} FY27 P/E • ${evRevStr} FY27 EV/Sales`);

    setText("spcx-kpi-q4lock", fmtValB(postQ4Sell));
    setText("spcx-kpi-q4lock-sub", `${fmtValB(postQ4Gross)} gross eligible @ ${sellPct.toFixed(0)}% sell-through`);

    setText("spcx-kpi-junlock", fmtValB(jun14Sell));
    setText("spcx-kpi-junlock-sub", `${fmtValB(jun14Gross)} gross eligible — Musk 6.4B + Track 2 351.9M`);

    setText("spcx-kpi-cash", fmtSignedB(pfNetCash));
    setText("spcx-kpi-cash-sub", `${fmtSignedB(q4FCF)} Q4 FCF • ~${fmtValB(pfLiq)} est. gross liquidity remaining`);

    // Q4 Liquidity Bridge Bar
    const burnAmt = Math.max(0, -q4FCF);
    const remShare = Q3_LIQ_B > 0 ? Math.min(100, Math.max(0, (pfLiq / Q3_LIQ_B) * 100)) : 100;
    const burnShare = Math.max(0, 100 - remShare);

    const bRem = byId("spcx-bar-rem");
    const bBurn = byId("spcx-bar-burn");
    if (bRem) {
      bRem.style.width = remShare.toFixed(1) + "%";
      bRem.textContent = remShare >= 18 ? `Est. Liquidity ${remShare.toFixed(1)}%` : "";
    }
    if (bBurn) {
      bBurn.style.width = burnShare.toFixed(1) + "%";
      bBurn.textContent = burnShare >= 14 ? `Q4 Burn ${burnShare.toFixed(1)}%` : "";
    }
    setText("spcx-leg-rem", `Remaining Liquidity: ~${fmtValB(pfLiq)} (${remShare.toFixed(1)}%)`);
    setText("spcx-leg-burn", burnAmt > 0
      ? `Q4 Net Burn: ${fmtValB(burnAmt)} (${burnShare.toFixed(1)}%)`
      : `Q4 Net Cash Build: ${fmtSignedB(q4FCF)}`);

    // Update 6-row Lockup Schedule table $ values
    LOCKUPS.forEach((lk) => {
      const gVal = lk.sharesB * price;
      const sVal = gVal * (sellPct / 100);
      const gFormatted = gVal.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      setText("lk-val-" + lk.id, fmtValB(gVal) + (lk.id === "jun14" && gVal >= 1000 ? ` ($${gFormatted}B)` : ""));
      setText("lk-sell-" + lk.id, fmtValB(sVal));
    });

    return { price, eps27, rev27, capex, ocf, sellPct, mcapB, pfNetCash };
  }

  function resetBase() {
    setPair("spcx-price", "spcx-price-range", BASE.price);
    if (byId("spcx-eps27")) byId("spcx-eps27").value = BASE.eps27;
    if (byId("spcx-rev27")) byId("spcx-rev27").value = BASE.rev27;
    setPair("spcx-capex", "spcx-capex-range", BASE.capex);
    if (byId("spcx-ocf")) byId("spcx-ocf").value = BASE.ocf;
    setPair("spcx-sell-pct", "spcx-sell-pct-range", BASE.sellPct);
  }

  function csvCell(v) {
    const s = String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function init() {
    if (!byId("spcx-price")) return;

    syncPair("spcx-price", "spcx-price-range");
    syncPair("spcx-capex", "spcx-capex-range");
    syncPair("spcx-sell-pct", "spcx-sell-pct-range");

    ["spcx-eps27", "spcx-rev27", "spcx-ocf"].forEach((id) => {
      const el = byId(id);
      if (el) el.addEventListener("input", calculate);
    });

    document.querySelectorAll("[data-spcx-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-spcx-preset");
        resetBase();
        if (key === "bull") {
          setPair("spcx-price", "spcx-price-range", 246.3);
          setPair("spcx-capex", "spcx-capex-range", 35.0);
          if (byId("spcx-ocf")) byId("spcx-ocf").value = 10.0;
          setPair("spcx-sell-pct", "spcx-sell-pct-range", 5);
        } else if (key === "bear") {
          setPair("spcx-price", "spcx-price-range", 115.0);
          if (byId("spcx-eps27")) byId("spcx-eps27").value = 3.0;
          if (byId("spcx-rev27")) byId("spcx-rev27").value = 120.0;
          setPair("spcx-capex", "spcx-capex-range", 40.0);
          if (byId("spcx-ocf")) byId("spcx-ocf").value = 5.0;
          setPair("spcx-sell-pct", "spcx-sell-pct-range", 20);
        }
        calculate();
      });
    });

    const csvBtn = byId("spcx-csv-btn");
    if (csvBtn) {
      csvBtn.addEventListener("click", () => {
        const r = calculate();
        const rows = [
          ["2027 Unlock Window", "Lockup Pool", "Shares Unlocked (B)", "Gross Value @ $" + r.price.toFixed(2) + " ($B)", "Assumed Sell Supply @ " + r.sellPct.toFixed(0) + "% ($B)"],
        ];
        LOCKUPS.forEach((lk) => {
          const gVal = lk.sharesB * r.price;
          const sVal = gVal * (r.sellPct / 100);
          rows.push([lk.date, lk.tranche, lk.sharesB.toFixed(4), gVal.toFixed(2), sVal.toFixed(2)]);
        });
        const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "stockunboxed-spacex-2027-lockup-schedule.csv";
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
