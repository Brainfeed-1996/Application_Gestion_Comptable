"use client";

import { useMemo } from "react";
import BarChart from "@/components/charts/bar-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface BilanChartProps {
  actif: number;
  passif: number;
  currency?: string;
  className?: string;
}

export default function BilanChart({
  actif,
  passif,
  currency = "EUR",
  className = "",
}: BilanChartProps) {
  const data = useMemo(
    () => [
      { label: "Actif", value: actif },
      { label: "Passif", value: passif },
    ],
    [actif, passif]
  );

  const isBalanced = useMemo(() => Math.abs(actif - passif) < 0.01, [actif, passif]);
  const difference = useMemo(() => actif - passif, [actif, passif]);

  return (
    <div className={`w-full ${className}`}>
      <Card className="border-slate-200/80 shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="flex items-center justify-between text-slate-900">
            <span>Comparaison Actif / Passif</span>
            <Badge
              variant={isBalanced ? "success" : "destructive"}
              className={isBalanced ? "border-emerald-200/80 bg-emerald-50 text-emerald-700" : "border-rose-200/80 bg-rose-50 text-rose-700"}
            >
              {isBalanced ? "✓ Équilibré" : `✗ Écart: ${Math.abs(difference).toLocaleString("fr-FR")} ${currency}`}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <BarChart
            data={data}
            height={350}
            showValues={true}
            color="#6366f1"
            orientation="vertical"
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
                : `Déséquilibre de ${Math.abs(difference).toLocaleString("fr-FR")} ${currency}`}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
