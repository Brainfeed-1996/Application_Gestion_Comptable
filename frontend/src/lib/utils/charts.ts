/* Palette cabinet (vert / or) — source unique, alignée sur pie-chart.tsx. */
const CHART_PALETTE = [
  "#0E7A5F",
  "#C9973F",
  "#5FA88F",
  "#D9B26A",
  "#0B5C47",
  "#B07D2B",
  "#8FC1AE",
  "#E3C98F",
  "#2F6F5E",
  "#8A6A2B",
];

/** Coerce any API value (string numbers included) to a finite number, 0 otherwise. */
export function safeNumber(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function getChartColor(index: number): string {
  const i = Number.isFinite(index) ? Math.abs(Math.trunc(index)) : 0;
  return CHART_PALETTE[i % CHART_PALETTE.length];
}

export function getChartColors(count: number): string[] {
  const n = Math.max(0, Math.trunc(safeNumber(count)));
  return Array.from({ length: n }, (_, i) => getChartColor(i));
}

export function formatCurrency(value: number, currency = "EUR"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeNumber(value));
}

export function formatCompactCurrency(value: number, currency = "EUR"): string {
  const v = safeNumber(value);
  const sign = v < 0 ? "-" : "";
  const abs = Math.abs(v);
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(2).replace(".", ",")} M ${currency}`;
  }
  if (abs >= 1_000) {
    return `${sign}${(abs / 1_000).toFixed(1).replace(".", ",")} k ${currency}`;
  }
  return formatCurrency(v, currency);
}

export function calculatePercentage(part: number, total: number): number {
  const t = safeNumber(total);
  if (t === 0) return 0;
  return (safeNumber(part) / Math.abs(t)) * 100;
}

export function formatPercentage(value: number, decimals = 1): string {
  return `${safeNumber(value).toFixed(decimals).replace(".", ",")}%`;
}

export function computeTotal(values: readonly number[] | null | undefined): number {
  if (!values) return 0;
  return values.reduce((sum, v) => sum + safeNumber(v), 0);
}

/** "2025-01" / "2025-01-15" -> "janv. 25" (fr-FR). Returns the raw string if unparsable. */
export function formatMonthLabel(raw: string | null | undefined): string {
  if (!raw) return "—";
  const match = /^(\d{4})-(\d{2})/.exec(String(raw).trim());
  if (!match) {
    const d = new Date(String(raw));
    if (Number.isNaN(d.getTime())) return String(raw);
    return new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit" }).format(d);
  }
  const d = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  if (Number.isNaN(d.getTime())) return String(raw);
  return new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit" }).format(d);
}

export function formatDateFr(raw: string | null | undefined): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}
