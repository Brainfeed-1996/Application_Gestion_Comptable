import type { DueInvoice } from "./echeancier-api";

/**
 * Export CSV client-side des échéances affichées :
 * BOM UTF-8 (Excel FR), séparateur ";" (décimales en virgule),
 * échappement RFC 4180 (guillemets doublés si ; " saut de ligne).
 */
function escapeCell(value: string | number): string {
  const s = String(value);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function moneyCell(value: number | null): string {
  if (value === null) return "";
  return value.toFixed(2).replace(".", ",");
}

export function buildEcheancesCsv(
  rows: DueInvoice[],
  _horizonJours: number,
  daysUntil: (dueDate: string) => number | null,
): string {
  const header = [
    "Client",
    "Facture",
    "Échéance (AAAA-MM-JJ)",
    "Statut",
    "Jours (retard négatif)",
    "Total (EUR)",
    "Payé (EUR)",
    "Reste dû (EUR)",
  ];
  const lines = rows.map((row) =>
    [
      escapeCell(row.customerName),
      escapeCell(row.number),
      escapeCell(row.dueDate),
      escapeCell(row.status),
      daysUntil(row.dueDate) ?? "",
      moneyCell(row.total),
      moneyCell(row.totalPaid),
      moneyCell(row.reste),
    ].join(";"),
  );
  return [header.join(";"), ...lines].join("\r\n");
}

export function downloadEcheancesCsv(
  rows: DueInvoice[],
  horizonJours: number,
  daysUntil: (dueDate: string) => number | null,
): void {
  if (rows.length === 0) return;
  const csv = buildEcheancesCsv(rows, horizonJours, daysUntil);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `echeancier-${horizonJours}j-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
