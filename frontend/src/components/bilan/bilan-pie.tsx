"use client";

import PieChart from "@/components/charts/pie-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCompactCurrency, formatCurrency, formatPercentage, safeNumber } from "@/lib/utils/charts";

export interface BilanPieProps {
  actif: number;
  passif: number;
  currency?: string;
  className?: string;
}

export default function BilanPie({
  actif: actifRaw,
  passif: passifRaw,
  currency = "EUR",
  className = "",
}: BilanPieProps) {
  const actif = safeNumber(actifRaw);
  const passif = safeNumber(passifRaw);
  const total = actif + passif;
  const data = [
    { label: "Actif", value: Math.max(actif, 0) },
    { label: "Passif", value: Math.max(passif, 0) },
  ];

  const isBalanced = Math.abs(actif - passif) < 0.01;
  const pct = (v: number) => (total > 0 ? formatPercentage((Math.max(v, 0) / total) * 100) : "—");

  return (
    <div className={`w-full ${className}`}>
      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="border-b border-border bg-muted/50">
          <CardTitle className="flex items-center justify-between text-foreground">
            <span>Répartition Actif / Passif</span>
            <Badge
              variant={isBalanced ? "success" : "destructive"}
              className={isBalanced ? "border-emerald-200/80 bg-emerald-50 text-emerald-700" : "border-rose-200/80 bg-rose-50 text-rose-700"}
            >
              {isBalanced ? "✓ Équilibré" : "✗ Déséquilibré"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <PieChart
            data={data}
            height={280}
            showLabels={true}
            showPercent={true}
            innerRadius={62}
            colors={["#0E7A5F", "#C9973F"]}
            centerLabel="Total"
            centerValue={formatCompactCurrency(total, currency)}
            formatValue={(v) => formatCurrency(v, currency)}
            emptyMessage="Aucun montant d’actif ou de passif à afficher pour ce bilan."
          />
          <div className="mt-2 grid grid-cols-1 gap-3 text-center sm:grid-cols-2 sm:gap-4">
            <div className="rounded-2xl border border-primary/30 bg-primary/10 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-primary">Actif · {pct(actif)}</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {formatCurrency(actif, currency)}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-muted/50 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Passif · {pct(passif)}</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {formatCurrency(passif, currency)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
