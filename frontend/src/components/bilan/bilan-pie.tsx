"use client";

import PieChart from "@/components/charts/pie-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface BilanPieProps {
  actif: number;
  passif: number;
  currency?: string;
  className?: string;
}

export default function BilanPie({
  actif,
  passif,
  currency = "EUR",
  className = "",
}: BilanPieProps) {
  const data = [
    { label: "Actif", value: Math.max(actif, 0) },
    { label: "Passif", value: Math.max(passif, 0) },
  ];

  const isBalanced = Math.abs(actif - passif) < 0.01;

  return (
    <div className={`w-full ${className}`}>
      <Card className="border-slate-200/80 shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="flex items-center justify-between text-slate-900">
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
            height={320}
            showLabels={true}
            showPercent={true}
            innerRadius={0}
          />
          <div className="mt-2 grid grid-cols-1 gap-3 text-center sm:grid-cols-2 sm:gap-4">
            <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">Actif</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                {actif.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Passif</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                {passif.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
