import { apiClient } from "@/lib/api";
import { safeNumber } from "@/lib/utils/charts";
import type { Transaction } from "@/types/transaction";

export interface StatsOverview {
  total_income: number;
  total_expense: number;
  balance: number;
  transactions_count: number;
  invoices_count: number;
  invoices_paid_count: number;
  invoices_unpaid_amount: number;
  clients_count: number;
}

export type CategoryStatType = "credit" | "debit";

export interface CategoryStat {
  category: string;
  type: CategoryStatType;
  total: number;
  count: number;
}

export interface MonthStat {
  month: string;
  income: number;
  expense: number;
  net: number;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function unwrapList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  const rec = asRecord(raw);
  if (!rec) return [];
  if (Array.isArray(rec.data)) return rec.data;
  if (Array.isArray(rec.items)) return rec.items;
  if (Array.isArray(rec.results)) return rec.results;
  return [];
}

function unwrapObject(raw: unknown): Record<string, unknown> | null {
  if (Array.isArray(raw)) return null;
  const rec = asRecord(raw);
  if (!rec) return null;
  return asRecord(rec.data) ?? rec;
}

function normalizeType(raw: unknown): CategoryStatType {
  const t = String(raw ?? "").toLowerCase();
  if (t.includes("credit") || t.includes("income") || t.includes("recette") || t.includes("revenu") || t.includes("crédit")) {
    return "credit";
  }
  return "debit";
}

export function normalizeOverview(raw: unknown): StatsOverview | null {
  const rec = unwrapObject(raw);
  if (!rec) return null;
  const hasKnownKey = [
    "total_income",
    "total_expense",
    "balance",
    "transactions_count",
    "invoices_count",
  ].some((k) => k in rec);
  if (!hasKnownKey) return null;

  const totalIncome = safeNumber(rec.total_income);
  const totalExpense = safeNumber(rec.total_expense);
  return {
    total_income: totalIncome,
    total_expense: totalExpense,
    balance: "balance" in rec ? safeNumber(rec.balance) : totalIncome - totalExpense,
    transactions_count: safeNumber(rec.transactions_count),
    invoices_count: safeNumber(rec.invoices_count),
    invoices_paid_count: safeNumber(rec.invoices_paid_count),
    invoices_unpaid_amount: safeNumber(rec.invoices_unpaid_amount),
    clients_count: safeNumber(rec.clients_count),
  };
}

export function normalizeCategories(raw: unknown): CategoryStat[] {
  const map = new Map<string, CategoryStat>();
  for (const item of unwrapList(raw)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const category = String(rec.category ?? rec.category_name ?? rec.name ?? rec.label ?? "Sans catégorie").trim() || "Sans catégorie";
    const type = normalizeType(rec.type ?? rec.direction);
    const total = Math.abs(safeNumber(rec.total ?? rec.amount ?? rec.value));
    const count = safeNumber(rec.count);
    const key = `${type}:${category}`;
    const existing = map.get(key);
    if (existing) {
      existing.total += total;
      existing.count += count;
    } else {
      map.set(key, { category, type, total, count });
    }
  }
  return Array.from(map.values()).filter((c) => c.total > 0);
}

export function normalizeMonths(raw: unknown): MonthStat[] {
  const rows: MonthStat[] = [];
  for (const item of unwrapList(raw)) {
    const rec = asRecord(item);
    if (!rec) continue;
    const monthRaw = String(rec.month ?? rec.period ?? rec.date ?? "").trim();
    const month = monthRaw.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) continue;
    const income = Math.abs(safeNumber(rec.income ?? rec.total_income ?? rec.credit));
    const expense = Math.abs(safeNumber(rec.expense ?? rec.total_expense ?? rec.debit));
    const net = "net" in rec ? safeNumber(rec.net) : income - expense;
    rows.push({ month, income, expense, net });
  }
  rows.sort((a, b) => a.month.localeCompare(b.month));
  return rows;
}

export function transactionDirection(t: Pick<Transaction, "direction" | "type">): CategoryStatType {
  return (t.direction ?? t.type) === "credit" ? "credit" : "debit";
}

export function transactionDateKey(t: Transaction): string {
  const raw = t.date ?? t.transactionDate ?? t.transaction_date ?? "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${mm}`;
}

export function aggregateOverview(transactions: readonly Transaction[]): StatsOverview {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    const amount = Math.abs(safeNumber(t.amount));
    if (transactionDirection(t) === "credit") income += amount;
    else expense += amount;
  }
  return {
    total_income: income,
    total_expense: expense,
    balance: income - expense,
    transactions_count: transactions.length,
    invoices_count: 0,
    invoices_paid_count: 0,
    invoices_unpaid_amount: 0,
    clients_count: 0,
  };
}

export function aggregateByCategory(transactions: readonly Transaction[]): CategoryStat[] {
  const map = new Map<string, CategoryStat>();
  for (const t of transactions) {
    const type = transactionDirection(t);
    const category = (t.categoryName ?? t.category ?? "Sans catégorie").trim() || "Sans catégorie";
    const key = `${type}:${category}`;
    const existing = map.get(key);
    const amount = Math.abs(safeNumber(t.amount));
    if (existing) {
      existing.total += amount;
      existing.count += 1;
    } else {
      map.set(key, { category, type, total: amount, count: 1 });
    }
  }
  return Array.from(map.values()).filter((c) => c.total > 0);
}

export function aggregateByMonth(transactions: readonly Transaction[], months = 12): MonthStat[] {
  const map = new Map<string, MonthStat>();
  for (const t of transactions) {
    const month = transactionDateKey(t);
    if (!month) continue;
    const amount = Math.abs(safeNumber(t.amount));
    const row = map.get(month) ?? { month, income: 0, expense: 0, net: 0 };
    if (transactionDirection(t) === "credit") row.income += amount;
    else row.expense += amount;
    row.net = row.income - row.expense;
    map.set(month, row);
  }
  const rows = Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month));
  return months > 0 ? rows.slice(-months) : rows;
}

export async function getStatsOverview(): Promise<StatsOverview | null> {
  try {
    const response = await apiClient.get<unknown>("/stats/overview");
    return normalizeOverview(response.data);
  } catch {
    return null;
  }
}

export async function getStatsByCategory(): Promise<CategoryStat[] | null> {
  try {
    const response = await apiClient.get<unknown>("/stats/transactions-by-category");
    const rows = normalizeCategories(response.data);
    return rows.length > 0 ? rows : null;
  } catch {
    return null;
  }
}

export async function getStatsByMonth(months = 12): Promise<MonthStat[] | null> {
  try {
    const response = await apiClient.get<unknown>(
      `/stats/transactions-by-month?months=${Math.max(1, Math.trunc(safeNumber(months)) || 12)}`,
    );
    const rows = normalizeMonths(response.data);
    return rows.length > 0 ? rows : null;
  } catch {
    return null;
  }
}
