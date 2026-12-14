"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";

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

export interface TransactionsByMonth {
  month: string;
  income: number;
  expense: number;
  net: number;
}

export interface TransactionsByCategory {
  category: string;
  type: "income" | "expense";
  total: number;
  count: number;
}

export interface InvoicesByStatus {
  status: string;
  count: number;
  amount: number;
}

function coerceNumber(value: unknown): number {
  if (value === null || value === undefined) return 0;
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function unwrap(data: unknown): unknown {
  if (data !== null && typeof data === "object" && !Array.isArray(data) && "data" in data) {
    return (data as Record<string, unknown>).data;
  }
  return data;
}

function normalizeOverview(data: unknown): StatsOverview {
  const d = unwrap(data) as Record<string, unknown> | null;
  if (!d) {
    return {
      total_income: 0,
      total_expense: 0,
      balance: 0,
      transactions_count: 0,
      invoices_count: 0,
      invoices_paid_count: 0,
      invoices_unpaid_amount: 0,
      clients_count: 0,
    };
  }
  return {
    total_income: coerceNumber(d.total_income),
    total_expense: coerceNumber(d.total_expense),
    balance: coerceNumber(d.balance),
    transactions_count: coerceNumber(d.transactions_count),
    invoices_count: coerceNumber(d.invoices_count),
    invoices_paid_count: coerceNumber(d.invoices_paid_count),
    invoices_unpaid_amount: coerceNumber(d.invoices_unpaid_amount),
    clients_count: coerceNumber(d.clients_count),
  };
}

function normalizeTransactionsByMonth(data: unknown): TransactionsByMonth[] {
  const list = unwrap(data);
  if (!Array.isArray(list)) return [];
  return list.map((item) => {
    const d = item as Record<string, unknown>;
    return {
      month: String(d.month ?? ""),
      income: coerceNumber(d.income),
      expense: coerceNumber(d.expense),
      net: coerceNumber(d.net),
    };
  });
}

function normalizeTransactionsByCategory(data: unknown): TransactionsByCategory[] {
  const list = unwrap(data);
  if (!Array.isArray(list)) return [];
  return list.map((item) => {
    const d = item as Record<string, unknown>;
    return {
      category: String(d.category ?? ""),
      type: typeof d.type === "string" && /credit|income|recette|revenu/i.test(d.type) ? "income" : "expense",
      total: coerceNumber(d.total),
      count: coerceNumber(d.count),
    };
  });
}

function normalizeInvoicesByStatus(data: unknown): InvoicesByStatus[] {
  const list = unwrap(data);
  if (!Array.isArray(list)) return [];
  return list.map((item) => {
    const d = item as Record<string, unknown>;
    return {
      status: String(d.status ?? ""),
      count: coerceNumber(d.count),
      amount: coerceNumber(d.amount),
    };
  });
}

export function useStatsOverview() {
  return useQuery<StatsOverview>({
    queryKey: ["stats", "overview"],
    queryFn: async () => {
      const response = await apiClient.get("/stats/overview");
      return normalizeOverview(response.data);
    },
    retry: false,
    staleTime: 30_000,
  });
}

export function useTransactionsByMonth(months = 6) {
  return useQuery<TransactionsByMonth[]>({
    queryKey: ["stats", "transactions-by-month", months],
    queryFn: async () => {
      const response = await apiClient.get("/stats/transactions-by-month", {
        params: { months },
      });
      return normalizeTransactionsByMonth(response.data);
    },
    retry: false,
    staleTime: 30_000,
  });
}

export function useTransactionsByCategory() {
  return useQuery<TransactionsByCategory[]>({
    queryKey: ["stats", "transactions-by-category"],
    queryFn: async () => {
      const response = await apiClient.get("/stats/transactions-by-category");
      return normalizeTransactionsByCategory(response.data);
    },
    retry: false,
    staleTime: 30_000,
  });
}

export function useInvoicesByStatus() {
  return useQuery<InvoicesByStatus[]>({
    queryKey: ["stats", "invoices-by-status"],
    queryFn: async () => {
      const response = await apiClient.get("/stats/invoices-by-status");
      return normalizeInvoicesByStatus(response.data);
    },
    retry: false,
    staleTime: 30_000,
  });
}