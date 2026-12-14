"use client";

import { useMemo, useState } from "react";
import PieChart from "@/components/charts/pie-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatCompactCurrency, formatCurrency, safeNumber } from "@/lib/utils/charts";
import type { CategoryStat, CategoryStatType } from "./stats-api";

const CREDIT_COLORS = ["#0E7A5F", "#C9973F", "#5FA88F", "#D9B26A", "#0B5C47", "#B07D2B", "#8FC1AE", "#E3C98F"];
const DEBIT_COLORS = ["#B42318", "#DC6803", "#C9973F", "#93370D", "#7A2E1F", "#D98E4A", "#B54708", "#E3C98F"];
export const MAX_SLICES = 8;

export interface CategoryDonutsProps {
  data: readonly CategoryStat[];
  isFallback?: boolean;
  className?: string;
}

export function topSlices(rows: readonly CategoryStat[], type: CategoryStatType) {
  const filtered = rows
    .filter((r) => r.type === type && safeNumber(r.total) > 0)
    .map((r) => ({ label: r.category, value: safeNumber(r.total) }))
    .sort((a, b) => b.value - a.value);

  if (filtered.length <= MAX_SLICES) return filtered;
  const head = filtered.slice(0, MAX_SLICES - 1);
  const rest = filtered.slice(MAX_SLICES - 1).reduce((s, r) => s + r.value, 0);
  return [...head, { label: "Autres", value: rest }];
}

export default function CategoryDonuts({ data, isFallback = false, className = "" }: CategoryDonutsProps) {
  const [type, setType] = useState<CategoryStatType>("debit");

  const slices = useMemo(() => topSlices(data, type), [data, type]);
  const total = slices.reduce((s, r) => s + r.value, 0);
  const isDebit = type === "debit";

  const toggle = (
    <div className="inline-flex rounded-full border border-border bg-muted/60 p-0.5" role="group" aria-label="Choisir revenus ou dépenses">
      {([
        { value: "debit" as const, label: "Dépenses" },
        { value: "credit" as const, label: "Revenus" },
      ]).map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={type === opt.value}
          onClick={() => setType(opt.value)}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            type === opt.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );

  return (
    <Card className={cn("h-full rounded-2xl border-border shadow-soft", className)}>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <CardTitle className="text-base tracking-tight text-foreground">
          Par catégorie{isFallback ? <span className="ml-2 text-xs font-normal text-muted-foreground">(liste affichée)</span> : null}
        </CardTitle>
        {toggle}
      </CardHeader>
      <CardContent className="pt-0">
        <PieChart
          data={slices}
          height={260}
          showLabels={true}
          showPercent={true}
          innerRadius={62}
          colors={isDebit ? DEBIT_COLORS : CREDIT_COLORS}
          centerLabel={isDebit ? "Dépenses" : "Revenus"}
          centerValue={total > 0 ? formatCompactCurrency(total) : "—"}
          formatValue={(v) => formatCurrency(v)}
          emptyMessage={
            isDebit
              ? "Aucune dépense enregistrée pour le moment."
              : "Aucun revenu enregistré pour le moment."
          }
        />
        {total > 0 && (
          <p className="mt-2 text-center text-xs text-muted-foreground">
            Total {isDebit ? "des dépenses" : "des revenus"} :{" "}
            <span className="font-semibold tabular-nums text-foreground">{formatCurrency(total)}</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
