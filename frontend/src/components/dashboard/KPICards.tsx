"use client";

import { FileText, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatFrenchCurrency } from "@/lib/formatters";

interface KPICardsProps {
  overview: {
    balance: number;
    total_income: number;
    total_expense: number;
    invoices_unpaid_amount: number;
    invoices_paid_count: number;
    invoices_count: number;
  };
  isLoading?: boolean;
}

const KPI_SKELETON_COUNT = 4;

function formatValue(value: number | undefined): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  return formatFrenchCurrency(value);
}

export function KPICards({ overview, isLoading }: KPICardsProps) {
  const cards = [
    {
      label: "Solde",
      value: overview.balance,
      icon: Wallet,
      color: overview.balance >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600",
      trend: overview.balance >= 0 ? "Positif" : "Négatif",
      trendColor: overview.balance >= 0 ? "text-emerald-600" : "text-rose-600",
    },
    {
      label: "Revenus (total)",
      value: overview.total_income,
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
      trend: "Cumulatif",
      trendColor: "text-emerald-600",
    },
    {
      label: "Dépenses (total)",
      value: overview.total_expense,
      icon: TrendingDown,
      color: "bg-rose-50 text-rose-600",
      trend: "Cumulatif",
      trendColor: "text-rose-600",
    },
    {
      label: "Factures impayées",
      value: overview.invoices_unpaid_amount,
      icon: FileText,
      color: "bg-amber-50 text-amber-600",
      trend: `${overview.invoices_paid_count}/${overview.invoices_count} payées`,
      trendColor: "text-amber-600",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4" role="region" aria-label="Statistiques clés en chargement">
        {Array.from({ length: KPI_SKELETON_COUNT }).map((_, i) => (
          <Card key={i} className="rounded-2xl border-border shadow-sm animate-pulse">
            <CardContent className="pt-4 pb-4">
              <div className="h-4 w-3/4 rounded bg-muted" />
              <div className="mt-3 h-8 w-1/2 rounded bg-muted" />
              <div className="mt-2 h-3 w-1/3 rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4" role="region" aria-label="Statistiques clés">
      {cards.map((card) => (
        <Card
          key={card.label}
          className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md"
        >
          <CardContent className="pt-4 pb-4">
            <div className="flex items-start justify-between">
              <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full [&>svg]:h-4 [&>svg]:w-4",
                  card.color
                )}
              >
                <card.icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-3 text-2xl font-bold tabular-nums tracking-tight text-foreground">
              {formatValue(card.value)}
            </div>
            <p className={cn("mt-1 text-xs tabular-nums", card.trendColor)}>
              {card.trend}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default KPICards;