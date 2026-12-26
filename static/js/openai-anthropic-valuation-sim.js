(function () {
  "use strict";

  const BASE = {
    oaiArr: 50.0,
    oaiMult: 25.0,
    oaiGm: 50,
    antArr: 81.0,
    antMult: 23.2,
    antGm: 60,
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
    const clean = Math.abs(v) < 0.05 ? 0 : v;
    return "$" + clean.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "B";
  }

  function fmtSignedB(v) {
    if (!Number.isFinite(v)) return "—";
    const clean = Math.abs(v) < 0.05 ? 0 : v;
    const abs = Math.abs(clean).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (clean > 0) return "+$" + abs + "B";
    if (clean < 0) return "-$" + abs + "B";
    return "$0.0B";
  }

  function fmtSignedPct(v) {
    if (!Number.isFinite(v)) return "—";
    const clean = Math.abs(v) < 0.05 ? 0 : v;
    if (clean > 0) return "+" + clean.toFixed(1) + "%";
    if (clean < 0) return clean.toFixed(1) + "%";
    return "0.0%";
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
    const oaiARR = Math.max(0, num("oai-arr", BASE.oaiArr));
    const oaiMult = Math.max(0, num("oai-mult", BASE.oaiMult));
    const oaiGM = Math.min(95, Math.max(1, num("oai-gm", BASE.oaiGm)));

    const antARR = Math.max(0, num("ant-arr", BASE.antArr));
    const antMult = Math.max(0, num("ant-mult", BASE.antMult));
    const antGM = Math.min(95, Math.max(1, num("ant-gm", BASE.antGm)));

    const oaiEV = oaiARR * oaiMult;
    const antEV = antARR * antMult;
    const evSpread = oaiEV - antEV;
    const multGap = oaiMult - antMult;

    const oaiEvGp = oaiGM > 0 ? oaiMult / (oaiGM / 100) : NaN;
    const antEvGp = antGM > 0 ? antMult / (antGM / 100) : NaN;

    const oaiAtAntMult = oaiARR * antMult;
    const reratingPct = oaiEV > 0 ? ((oaiAtAntMult - oaiEV) / oaiEV) * 100 : NaN;

    setText("sim-oai-ev", fmtB(oaiEV));
    setText("sim-oai-sub", `${oaiMult.toFixed(1)}× ARR • EV / Gross Profit: ${Number.isFinite(oaiEvGp) ? oaiEvGp.toFixed(1) + "×" : "—"}`);

    setText("sim-ant-ev", fmtB(antEV));
    setText("sim-ant-sub", `${antMult.toFixed(1)}× ARR • EV / Gross Profit: ${Number.isFinite(antEvGp) ? antEvGp.toFixed(1) + "×" : "—"}`);

    setText("sim-ev-spread", fmtSignedB(evSpread));
    const gapSign = Math.abs(multGap) < 0.05 ? "" : (multGap > 0 ? "+" : "");
    setText("sim-spread-sub", `Multiple Gap: ${gapSign}${(Math.abs(multGap) < 0.05 ? 0 : multGap).toFixed(1)}× ARR`);

    setText("sim-oai-rerate", fmtB(oaiAtAntMult));
    setText("sim-rerate-sub", `${fmtSignedPct(reratingPct)} vs. current OpenAI input`);

    const totalEV = oaiEV + antEV;
    const oaiShare = totalEV > 0 ? (oaiEV / totalEV) * 100 : 50;
    const antShare = totalEV > 0 ? 100 - oaiShare : 50;
    const bOai = byId("sim-bar-oai");
    const bAnt = byId("sim-bar-ant");
    if (bOai) {
      bOai.style.width = oaiShare.toFixed(1) + "%";
      bOai.textContent = oaiShare >= 18 ? `OpenAI ${oaiShare.toFixed(1)}%` : "";
    }
    if (bAnt) {
      bAnt.style.width = antShare.toFixed(1) + "%";
      bAnt.textContent = antShare >= 18 ? `Anthropic ${antShare.toFixed(1)}%` : "";
    }
    setText("sim-leg-oai", `OpenAI: ${fmtB(oaiEV)} (${oaiShare.toFixed(1)}%)`);
    setText("sim-leg-ant", `Anthropic (ANT): ${fmtB(antEV)} (${antShare.toFixed(1)}%)`);

    return { oaiARR, oaiMult, oaiGM, antARR, antMult, antGM, oaiEV, antEV, evSpread, oaiAtAntMult };
  }

  function csvCell(v) {
    const s = String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function init() {
    if (!byId("oai-arr")) return;

    syncPair("oai-arr", "oai-arr-range");
    syncPair("oai-mult", "oai-mult-range");
    syncPair("ant-arr", "ant-arr-range");
    syncPair("ant-mult", "ant-mult-range");

    ["oai-gm", "ant-gm"].forEach((id) => {
      const el = byId(id);
      if (el) el.addEventListener("input", calculate);
    });

    function resetBase() {
      setPair("oai-arr", "oai-arr-range", BASE.oaiArr);
      setPair("oai-mult", "oai-mult-range", BASE.oaiMult);
      if (byId("oai-gm")) byId("oai-gm").value = BASE.oaiGm;
      setPair("ant-arr", "ant-arr-range", BASE.antArr);
      setPair("ant-mult", "ant-mult-range", BASE.antMult);
      if (byId("ant-gm")) byId("ant-gm").value = BASE.antGm;
    }

    document.querySelectorAll("[data-ai-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-ai-preset");
        resetBase();
        if (key === "compress") {
          setPair("oai-mult", "oai-mult-range", 15.0);
          setPair("ant-mult", "ant-mult-range", 15.0);
        } else if (key === "margin") {
          if (byId("oai-gm")) byId("oai-gm").value = Math.min(90, BASE.oaiGm + 10);
          if (byId("ant-gm")) byId("ant-gm").value = Math.min(90, BASE.antGm + 10);
        }
        calculate();
      });
    });

    const csvBtn = byId("sim-csv-btn");
    if (csvBtn) {
      csvBtn.addEventListener("click", () => {
        const r = calculate();
        const mults = [10, 15, 20, 30, 40];
        const rows = [
          ["EV / Forward ARR Multiple", "OpenAI Implied EV ($B @ " + r.oaiARR.toFixed(1) + "B ARR)", "OpenAI EV/Gross Profit", "Anthropic Implied EV ($B @ " + r.antARR.toFixed(1) + "B ARR)", "Anthropic EV/Gross Profit", "Spread (OpenAI - ANT, $B)"],
        ];
        mults.forEach((m) => {
          const oev = r.oaiARR * m;
          const aev = r.antARR * m;
          const ogp = m / (r.oaiGM / 100);
          const agp = m / (r.antGM / 100);
          rows.push([m + "x", oev.toFixed(1), ogp.toFixed(1) + "x", aev.toFixed(1), agp.toFixed(1) + "x", (oev - aev).toFixed(1)]);
        });
        const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "stockunboxed-openai-vs-anthropic-sensitivity.csv";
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
