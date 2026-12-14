"use client";

import { useMemo } from "react";
import BarChart from "@/components/charts/bar-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCompactCurrency, formatCurrency, safeNumber } from "@/lib/utils/charts";

export interface BilanChartProps {
  actif: number;
  passif: number;
  currency?: string;
  className?: string;
}

export default function BilanChart({
  actif: actifRaw,
  passif: passifRaw,
  currency = "EUR",
  className = "",
}: BilanChartProps) {
  const actif = safeNumber(actifRaw);
  const passif = safeNumber(passifRaw);
  const data = useMemo(
    () => [
      { label: "Actif", value: actif },
      { label: "Passif", value: passif },
    ],
    [actif, passif]
  );

  const isBalanced = Math.abs(actif - passif) < 0.01;
  const difference = actif - passif;

  return (
    <div className={`w-full ${className}`}>
      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="border-b border-border bg-muted/50">
          <CardTitle className="flex items-center justify-between text-foreground">
            <span>Comparaison Actif / Passif</span>
            <Badge
              variant={isBalanced ? "success" : "destructive"}
              className={isBalanced ? "border-emerald-200/80 bg-emerald-50 text-emerald-700" : "border-rose-200/80 bg-rose-50 text-rose-700"}
            >
              {isBalanced ? "✓ Équilibré" : `✗ Écart : ${formatCurrency(Math.abs(difference), currency)}`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <BarChart
            data={data}
            height={320}
            showValues={true}
            color="#0E7A5F"
            orientation="vertical"
            formatValue={(v) => formatCompactCurrency(v, currency)}
            emptyMessage="Aucun montant d’actif ou de passif à comparer pour ce bilan."
          />
          <div
            className={`mt-4 flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
              isBalanced
                ? "border-emerald-200/80 bg-emerald-50 text-emerald-700"
                : "border-rose-200/80 bg-rose-50 text-rose-700"
            }`}
          >
            <span aria-hidden="true">{isBalanced ? "✓" : "!"}</span>
            <span>
              {isBalanced
                ? "Le bilan est équilibré"
                : `Déséquilibre de ${formatCurrency(Math.abs(difference), currency)}`}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
