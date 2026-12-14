"use client";

import { useMemo } from "react";
import BarChart from "@/components/charts/bar-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatCompactCurrency, formatCurrency, formatMonthLabel, safeNumber } from "@/lib/utils/charts";
import type { MonthStat } from "./stats-api";

export interface CashflowChartProps {
  data: readonly MonthStat[];
  isFallback?: boolean;
  className?: string;
}

export default function CashflowChart({ data, isFallback = false, className = "" }: CashflowChartProps) {
  const groups = useMemo(
    () =>
      data.map((m) => ({
        label: formatMonthLabel(m.month),
        values: [
          { value: safeNumber(m.income), color: "#0E7A5F", label: "Revenus" },
          { value: safeNumber(m.expense), color: "#B42318", label: "Dépenses" },
        ],
      })),
    [data],
  );

  const netSeries = useMemo(
    () =>
      data.map((m) => ({
        label: formatMonthLabel(m.month),
        value: safeNumber(m.net),
      })),
    [data],
  );

  const totals = useMemo(
    () => ({
      income: data.reduce((s, m) => s + safeNumber(m.income), 0),
      expense: data.reduce((s, m) => s + safeNumber(m.expense), 0),
    }),
    [data],
  );
  const net = totals.income - totals.expense;

  return (
    <Card className={cn("h-full rounded-2xl border-border shadow-soft", className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base tracking-tight text-foreground">
          Flux de trésorerie par mois
          {isFallback ? <span className="ml-2 text-xs font-normal text-muted-foreground">(liste affichée)</span> : null}
        </CardTitle>
        <p className="text-xs text-muted-foreground">Revenus et dépenses par mois, solde net en courbe dorée.</p>
      </CardHeader>
      <CardContent className="pt-0">
        <BarChart
          groups={groups}
          netSeries={netSeries.length > 1 ? netSeries : undefined}
          height={280}
          showValues={false}
          formatValue={(v) => formatCompactCurrency(v)}
          emptyMessage="Aucun flux mensuel à afficher : enregistrez des transactions pour voir la tendance."
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[#0E7A5F]" aria-hidden="true" />Revenus</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[#B42318]" aria-hidden="true" />Dépenses</span>
            <span className="flex items-center gap-1.5"><span className="h-0 w-5 border-t-2 border-[#C9973F]" aria-hidden="true" />Solde net</span>
          </div>
          {data.length > 0 && (
            <p className="text-xs tabular-nums text-muted-foreground">
              <span className="font-semibold text-emerald-700">{formatCurrency(totals.income)}</span>
              {" · "}
              <span className="font-semibold text-rose-700">{formatCurrency(totals.expense)}</span>
              {" · net "}
              <span className={cn("font-semibold", net >= 0 ? "text-emerald-700" : "text-rose-700")}>{formatCurrency(net)}</span>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
