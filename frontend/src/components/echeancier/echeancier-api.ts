import { apiClient } from "@/lib/api";
import { extractList } from "@/lib/api-list";

/**
 * Formes API consommées (vérifiées côté backend) :
 * - GET /reports/cashflow → { current_balance, history_6m: [{period, inflow, outflow, net}],
 *     open_invoices_count, projected_inflow_30d,
 *     next_due_invoices: [{ id, number, customer_name, due_date, remaining }] (10 max, sans statut ni total) }
 * - GET /roadmap/cashflow/projection?jours=365 → project_cashflow() + ajouts endpoint :
 *     { solde_actuel, moyenne_sortie_mensuelle, note,
 *       pessimiste|realiste|optimiste: [{ horizon_jours, date_cible, encaissements_prevus,
 *                                         decaissements_prevus, solde_projete }],
 *       alerte_negative, horizons, nb_factures_ouvertes, nb_recurrents_actifs, warnings? }
 *   Horizons renvoyés pour jours=365 : 30, 60, 90, 365.
 * - GET /invoices?page&limit (InvoiceResponse) → [{ id, number, invoice_number, status,
 *     customer_name, customer_email, issue_date, due_date, subtotal, discount_amount,
 *     tax_amount, total, total_paid, currency, paid_at, items }] (tableau nu, limit max 100)
 * - GET /roadmap/recurring → { recurrents: [{ id, name, amount, currency, frequency,
 *     interval_count, next_run_date, end_date, is_active, counterparty, ... }], nb, warnings }
 */

export const OPEN_INVOICE_STATUSES = ["sent", "partially_paid", "overdue"] as const;

export interface DueInvoice {
  id: string;
  /** invoice_number ?? number (backend InvoiceResponse) / number (cashflow). */
  number: string;
  customerName: string;
  status: string;
  /** "AAAA-MM-JJ" ou "" si absente/invalide. */
  dueDate: string;
  /** null si total inconnu (repli cashflow next_due_invoices). */
  total: number | null;
  totalPaid: number | null;
  reste: number;
}

export interface CashflowSummary {
  currentBalance: number | null;
  projectedInflow30d: number | null;
  openInvoicesCount: number | null;
  /** Repli d'affichage si /invoices échoue (10 lignes max, remaining fourni). */
  nextDueInvoices: DueInvoice[];
}

export interface ProjectionRow {
  horizonJours: number;
  dateCible: string;
  encaissementsPrevus: number;
  decaissementsPrevus: number;
  soldeProjete: number;
}

export type ProjectionScenario = "pessimiste" | "realiste" | "optimiste";

export interface CashflowProjection {
  soldeActuel: number | null;
  moyenneSortieMensuelle: number | null;
  alerteNegative: boolean;
  nbFacturesOuvertes: number | null;
  nbRecurrentsActifs: number | null;
  note: string;
  scenarios: Record<ProjectionScenario, ProjectionRow[]>;
}

export interface RecurringOutflow {
  id: string;
  name: string;
  counterparty: string;
  amount: number;
  currency: string;
  frequency: string;
  intervalCount: number;
  nextRunDate: string;
  endDate: string | null;
  isActive: boolean;
}

type RawRecord = Record<string, unknown>;

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function numOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Accepte un corps brut ou enveloppé { data: ... } (comme use-stats). */
function unwrap(data: unknown): unknown {
  if (isRecord(data) && "data" in data) return data.data;
  return data;
}

function str(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

/** "AAAA-MM-JJ" strict (les dates backend sont des date ISO sérialisées). */
export function isoDate(value: unknown): string {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10);
  }
  const s = str(value).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
}

function normalizeInvoiceRow(raw: unknown): DueInvoice {
  const r = isRecord(raw) ? raw : {};
  const total = numOrNull(r.total);
  const totalPaid = numOrNull(r.total_paid);
  return {
    id: str(r.id),
    number: str(r.invoice_number ?? r.number),
    customerName: str(r.customer_name) || "Client inconnu",
    status: str(r.status),
    dueDate: isoDate(r.due_date),
    total,
    totalPaid,
    reste:
      total !== null && totalPaid !== null ? total - totalPaid : num(r.reste_a_payer ?? r.remaining),
  };
}

export async function getCashflowSummary(): Promise<CashflowSummary> {
  const response = await apiClient.get<unknown>("/reports/cashflow");
  const d = unwrap(response.data);
  const r = isRecord(d) ? d : {};
  const nextRaw = Array.isArray(r.next_due_invoices) ? r.next_due_invoices : [];
  return {
    currentBalance: numOrNull(r.current_balance),
    projectedInflow30d: numOrNull(r.projected_inflow_30d),
    openInvoicesCount: numOrNull(r.open_invoices_count),
    nextDueInvoices: nextRaw.map((raw) => {
      const row = normalizeInvoiceRow(raw);
      const c = isRecord(raw) ? raw : {};
      return {
        ...row,
        number: str(c.number ?? c.invoice_number),
        status: "",
        total: null,
        totalPaid: null,
        reste: num(c.remaining),
      };
    }),
  };
}

function normalizeProjectionRows(raw: unknown): ProjectionRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isRecord)
    .map((r) => ({
      horizonJours: num(r.horizon_jours),
      dateCible: isoDate(r.date_cible),
      encaissementsPrevus: num(r.encaissements_prevus),
      decaissementsPrevus: num(r.decaissements_prevus),
      soldeProjete: num(r.solde_projete),
    }))
    .filter((row) => row.horizonJours > 0)
    .sort((a, b) => a.horizonJours - b.horizonJours);
}

export async function getCashflowProjection(): Promise<CashflowProjection> {
  const response = await apiClient.get<unknown>("/roadmap/cashflow/projection", {
    params: { jours: 365 },
  });
  const d = unwrap(response.data);
  const r = isRecord(d) ? d : {};
  return {
    soldeActuel: numOrNull(r.solde_actuel),
    moyenneSortieMensuelle: numOrNull(r.moyenne_sortie_mensuelle),
    alerteNegative: r.alerte_negative === true,
    nbFacturesOuvertes: numOrNull(r.nb_factures_ouvertes),
    nbRecurrentsActifs: numOrNull(r.nb_recurrents_actifs),
    note: str(r.note),
    scenarios: {
      pessimiste: normalizeProjectionRows(r.pessimiste),
      realiste: normalizeProjectionRows(r.realiste),
      optimiste: normalizeProjectionRows(r.optimiste),
    },
  };
}

/**
 * Toutes les factures ouvertes (statuts sent/partially_paid/overdue, reste > 0).
 * GET /invoices renvoie un tableau nu paginé (limit max 100) : on pagine
 * jusqu'à une page incomplète (garde-fou 20 pages = 2000 factures).
 */
export async function getOpenDueInvoices(): Promise<DueInvoice[]> {
  const all: DueInvoice[] = [];
  for (let page = 1; page <= 20; page += 1) {
    const response = await apiClient.get<unknown>("/invoices", {
      params: { page, limit: 100 },
    });
    const items = extractList<unknown>(unwrap(response.data));
    for (const raw of items) {
      const row = normalizeInvoiceRow(raw);
      if (!(OPEN_INVOICE_STATUSES as readonly string[]).includes(row.status)) continue;
      if (row.reste <= 0) continue;
      all.push(row);
    }
    if (items.length < 100) break;
  }
  return all;
}

export async function getRecurringOutflows(): Promise<RecurringOutflow[]> {
  const response = await apiClient.get<unknown>("/roadmap/recurring");
  const d = unwrap(response.data);
  const r = isRecord(d) ? d : {};
  const list = Array.isArray(r.recurrents) ? r.recurrents : extractList<unknown>(d);
  return list.filter(isRecord).map((rec) => ({
    id: str(rec.id),
    name: str(rec.name) || "Opération récurrente",
    counterparty: str(rec.counterparty),
    amount: num(rec.amount),
    currency: str(rec.currency) || "EUR",
    frequency: str(rec.frequency) || "monthly",
    intervalCount: num(rec.interval_count) || 1,
    nextRunDate: isoDate(rec.next_run_date),
    endDate: isoDate(rec.end_date) || null,
    isActive: rec.is_active !== false,
  }));
}
