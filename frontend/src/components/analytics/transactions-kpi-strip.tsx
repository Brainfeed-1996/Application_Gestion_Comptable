"use client";

import { useMemo } from "react";
import { ListOrdered, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatCurrency, safeNumber } from "@/lib/utils/charts";
import type { Transaction } from "@/types/transaction";
import { aggregateOverview, type StatsOverview } from "./stats-api";

export interface TransactionsKpiStripProps {
  overview: StatsOverview | null;
  transactions: readonly Transaction[];
  loading?: boolean;
  className?: string;
}

export default function TransactionsKpiStrip({
  overview,
  transactions,
  loading = false,
  className = "",
}: TransactionsKpiStripProps) {
  const { source, isFallback } = useMemo(() => {
    if (overview) return { source: overview, isFallback: false };
    if (transactions.length > 0) return { source: aggregateOverview(transactions), isFallback: true };
    return { source: null, isFallback: false };
  }, [overview, transactions]);

  const money = (v: number | undefined) => (source && v !== undefined ? formatCurrency(safeNumber(v)) : "—");
  const balance = source?.balance;

  const items = [
    {
      label: "Revenus",
      value: money(source?.total_income),
      icon: TrendingUp,
      iconClass: "bg-emerald-50 text-emerald-700",
      valueClass: "text-emerald-700",
    },
    {
      label: "Dépenses",
      value: money(source?.total_expense),
      icon: TrendingDown,
      iconClass: "bg-rose-50 text-rose-700",
      valueClass: "text-rose-700",
    },
    {
      label: "Solde net",
      value: money(balance),
      icon: Wallet,
      iconClass: balance !== undefined && balance < 0 ? "bg-rose-50 text-rose-700" : "bg-primary/10 text-primary",
      valueClass: balance !== undefined && balance < 0 ? "text-rose-700" : balance !== undefined && balance > 0 ? "text-emerald-700" : "text-foreground",
    },
    {
      label: "Nb transactions",
      value: source ? safeNumber(source.transactions_count).toLocaleString("fr-FR") : "—",
      icon: ListOrdered,
      iconClass: "bg-muted text-muted-foreground",
      valueClass: "text-foreground",
    },
  ];

  return (
    <div className={className}>
      <Card
        className="grid grid-cols-2 divide-border rounded-2xl border-border shadow-soft lg:grid-cols-4 lg:divide-x"
        aria-busy={loading || undefined}
        aria-label="Indicateurs des transactions"
      >
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-start gap-3 p-4">
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", item.iconClass)}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                <p className={cn("mt-0.5 truncate text-lg font-bold tabular-nums tracking-tight", item.valueClass)} title={item.value}>
                  {loading && !source ? <span className="animate-pulse text-muted-foreground">…</span> : item.value}
                </p>
              </div>
            </div>
          );
        })}
      </Card>
      {isFallback && (
        <p className="mt-1.5 text-xs text-muted-foreground">
          Statistiques globales indisponibles : indicateurs calculés depuis la liste affichée.
        </p>
      )}
    </div>
  );
}
