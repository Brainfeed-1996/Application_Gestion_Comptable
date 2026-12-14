"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatFrenchCurrency } from "@/lib/formatters";
import PieChart from "@/components/charts/pie-chart";

interface ExpensesByCategoryDonutProps {
  data: { category: string; type: "income" | "expense"; total: number; count: number }[];
  isLoading?: boolean;
  topN?: number;
}

const EXPENSE_PALETTE = [
  "#0E7A5F",
  "#C9973F",
  "#5FA88F",
  "#D9B26A",
  "#0B5C47",
  "#B07D2B",
  "#8FC1AE",
  "#E3C98F",
];

function getColor(index: number): string {
  return EXPENSE_PALETTE[index % EXPENSE_PALETTE.length];
}

export function ExpensesByCategoryDonut({
  data,
  isLoading,
  topN = 6,
}: ExpensesByCategoryDonutProps) {
  const chartData = useMemo(() => {
    const expenseData = data
      .filter((d) => d.type === "expense" && d.total > 0)
      .sort((a, b) => b.total - a.total);

    if (expenseData.length === 0) return [];

    const topItems = expenseData.slice(0, topN);
    const others = expenseData.slice(topN);
    const othersTotal = others.reduce((sum, d) => sum + d.total, 0);

    const result = topItems.map((d, i) => ({
      label: d.category,
      value: d.total,
      color: getColor(i),
      count: d.count,
    }));

    if (othersTotal > 0) {
      result.push({
        label: "Autres",
        value: othersTotal,
        color: getColor(topItems.length),
        count: others.reduce((sum, d) => sum + d.count, 0),
      });
    }

    return result;
  }, [data, topN]);

  const totalExpenses = useMemo(
    () => chartData.reduce((sum, d) => sum + d.value, 0),
    [chartData]
  );

  if (isLoading) {
    return (
      <Card className="rounded-2xl border-border shadow-sm animate-pulse">
        <CardHeader>
          <CardTitle className="text-foreground">Dépenses par catégorie</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="h-64 rounded bg-muted" />
          <div className="mt-4 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-5 w-3/4 rounded bg-muted" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (chartData.length === 0) {
    return (
      <Card className="rounded-2xl border-dashed border-border bg-muted/50 shadow-none">
        <CardHeader>
          <CardTitle className="text-foreground">Dépenses par catégorie</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3 px-6 py-10 text-center pt-0">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </span>
          <p className="text-sm text-muted-foreground">Aucune dépense enregistrée pour la période.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md">
      <CardHeader>
        <CardTitle className="text-foreground">Dépenses par catégorie (Top {topN})</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 min-w-0">
            <PieChart
              data={chartData.map((d) => ({ label: d.label, value: d.value }))}
              height={280}
              showLabels={true}
              showPercent={true}
              innerRadius={60}
            />
          </div>
          <div className="w-full md:w-72 space-y-2 max-h-[280px] overflow-y-auto pr-2">
            {chartData.map((slice) => {
              const percent = totalExpenses > 0 ? ((slice.value / totalExpenses) * 100).toFixed(1) : "0";
              return (
                <div
                  key={slice.label}
                  className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted/50 transition-colors"
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${slice.color}20` }}
                  >
                    <span
                      className="h-4 w-4 rounded"
                      style={{ backgroundColor: slice.color }}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground truncate">{slice.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {slice.count} opération{slice.count > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold tabular-nums text-foreground">
                      {formatFrenchCurrency(slice.value)}
                    </p>
                    <p className="text-xs tabular-nums text-muted-foreground">{percent}%</p>
                  </div>
                </div>
              );
            })}
            <div className="pt-2 border-t border-border flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Total</span>
              <span className="text-sm font-bold tabular-nums text-foreground">
                {formatFrenchCurrency(totalExpenses)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default ExpensesByCategoryDonut;