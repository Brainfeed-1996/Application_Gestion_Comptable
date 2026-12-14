"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";

export interface CashFlowHistoryItem {
  period: string;
  inflow: number;
  outflow: number;
  net: number;
}

export interface NextDueInvoice {
  id: string;
  number: string;
  customer_name: string;
  due_date: string;
  remaining: number;
}

export interface CashFlowData {
  current_balance: number;
  history_6m: CashFlowHistoryItem[];
  open_invoices_count: number;
  projected_inflow_30d: number;
  next_due_invoices: NextDueInvoice[];
}

function coerceNumber(value: unknown): number {
  if (value === null || value === undefined) return 0;
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function normalizeCashFlow(data: unknown): CashFlowData {
  if (!data || typeof data !== "object") {
    return {
      current_balance: 0,
      history_6m: [],
      open_invoices_count: 0,
      projected_inflow_30d: 0,
      next_due_invoices: [],
    };
  }
  const d = data as Record<string, unknown>;
  return {
    current_balance: coerceNumber(d.current_balance),
    history_6m: Array.isArray(d.history_6m)
      ? d.history_6m.map((item: unknown) => {
          const h = item as Record<string, unknown>;
          return {
            period: String(h.period ?? ""),
            inflow: coerceNumber(h.inflow),
            outflow: coerceNumber(h.outflow),
            net: coerceNumber(h.net),
          };
        })
      : [],
    open_invoices_count: coerceNumber(d.open_invoices_count),
    projected_inflow_30d: coerceNumber(d.projected_inflow_30d),
    next_due_invoices: Array.isArray(d.next_due_invoices)
      ? d.next_due_invoices.map((item: unknown) => {
          const inv = item as Record<string, unknown>;
          return {
            id: String(inv.id ?? ""),
            number: String(inv.number ?? ""),
            customer_name: String(inv.customer_name ?? ""),
            due_date: String(inv.due_date ?? ""),
            remaining: coerceNumber(inv.remaining),
          };
        })
      : [],
  };
}

export function useCashFlow() {
  return useQuery<CashFlowData>({
    queryKey: ["reports", "cashflow"],
    queryFn: async () => {
      const response = await apiClient.get("/reports/cashflow");
      return normalizeCashFlow(response.data);
    },
    retry: false,
    staleTime: 30_000,
  });
}