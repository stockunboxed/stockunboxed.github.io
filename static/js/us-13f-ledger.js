(function () {
"use strict";
function initLedger(tableId, searchId, csvBtnId, csvName) {
const table = document.getElementById(tableId);
const search = document.getElementById(searchId);
const csvBtn = document.getElementById(csvBtnId);
if (!table) return;
if (search) {
search.addEventListener("input", () => {
const q = search.value.trim().toLowerCase();
table.querySelectorAll("tbody tr[data-filter-row]").forEach((tr) => {
const hay = (tr.getAttribute("data-search") || tr.textContent || "").toLowerCase();
tr.classList.toggle("hidden", Boolean(q) && !hay.includes(q));
});
});
}
if (csvBtn) {
csvBtn.addEventListener("click", () => {
const rows = [];
const headers = Array.from(table.querySelectorAll("thead th")).map((th) => th.textContent.trim());
rows.push(headers);
table.querySelectorAll("tbody tr[data-filter-row]").forEach((tr) => {
rows.push(Array.from(tr.cells).map((td) => td.textContent.replace(/\s+/g, " ").trim()));
});
const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = csvName;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
});
}
}
function init() {
initLedger("ps-ledger-table", "ps-search", "ps-csv-btn", "pershing-square-q3-2026-13f.csv");
initLedger("ll-ledger-table", "ll-search", "ll-csv-btn", "himalaya-capital-q3-2026-13f.csv");
initLedger("dt-ledger-table", "dt-search", "dt-csv-btn", "appaloosa-q3-2026-13f.csv");
initLedger("bg-ledger-table", "bg-search", "bg-csv-btn", "gates-foundation-q3-2026-13f.csv");
initLedger("sd-ledger-table", "sd-search", "sd-csv-btn", "duquesne-q3-2026-13f.csv");
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();