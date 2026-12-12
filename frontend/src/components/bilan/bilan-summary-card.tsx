"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type BalanceSheetCategory } from "@/types/balance-sheet";
import { CATEGORY_LABELS } from "@/lib/constants/balance-sheet";

export interface BilanTotals {
  actif: number;
  passif: number;
  capitaux_propres: number;
  [key: string]: number;
}

export interface BilanSummaryCardProps {
  totals: BilanTotals;
  currency?: string;
  className?: string;
  showDetails?: boolean;
  detailTotals?: Record<BalanceSheetCategory, Record<string, number>>;
}

function formatAmount(amount: number, currency = "EUR"): string {
  const formatted = Math.abs(amount).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} ${currency}`;
}

function getBalanceStatus(assets: number, totalPassif: number): {
  isBalanced: boolean;
  difference: number;
  label: string;
  variant: "success" | "error" | "warning";
} {
  const difference = assets - totalPassif;
  const isBalanced = Math.abs(difference) < 0.01;

  if (isBalanced) {
    return {
      isBalanced: true,
      difference: 0,
      label: "Bilan équilibré",
      variant: "success",
    };
  }

  return {
    isBalanced: false,
    difference,
    label: difference > 0 ? "Actif > Passif" : "Passif > Actif",
    variant: "error",
  };
}

export function BilanSummaryCard({
  totals,
  currency = "EUR",
  className = "",
  showDetails = true,
  detailTotals,
}: BilanSummaryCardProps) {
  const assets = useMemo(() => (totals.actif as number) ?? 0, [totals]);
  const liabilities = useMemo(() => (totals.passif as number) ?? 0, [totals]);
  const equity = useMemo(() => (totals.capitaux_propres as number) ?? 0, [totals]);

  const netWorth = useMemo(() => assets - liabilities, [assets, liabilities]);
  const totalPassif = useMemo(() => liabilities + equity, [liabilities, equity]);

  const balanceStatus = useMemo(
    () => getBalanceStatus(assets, totalPassif),
    [assets, totalPassif]
  );

  return (
    <div className={`grid gap-4 lg:grid-cols-3 ${className}`}>
      {/* Actif Card */}
      <Card className="border-slate-200/80 shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="border-b border-slate-100 bg-indigo-50/60">
          <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight text-slate-900">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" aria-hidden="true" />
            Actif
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-5">
          <div className="flex items-baseline justify-between gap-3 text-lg font-bold text-slate-900">
            <span className="text-sm font-medium text-slate-500">{CATEGORY_LABELS.actif}</span>
            <span className="tabular-nums">{formatAmount(assets, currency)}</span>
          </div>

          {showDetails && detailTotals?.actif && (
            <div className="space-y-2 border-t border-indigo-100 pt-3">
              {Object.entries(detailTotals.actif).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between text-sm text-slate-600"
                >
                  <span>{key}</span>
                  <span className="font-medium tabular-nums">{formatAmount(value, currency)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Passif Card */}
      <Card className="border-slate-200/80 shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="flex items-center gap-2 text-base font-semibold tracking-tight text-slate-900">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-700" aria-hidden="true" />
            Passif
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-5">
          <div className="flex items-baseline justify-between gap-3 text-lg font-bold text-slate-900">
            <span className="text-sm font-medium text-slate-500">{CATEGORY_LABELS.passif}</span>
            <span className="tabular-nums">{formatAmount(liabilities, currency)}</span>
          </div>

          <div className="flex items-baseline justify-between gap-3 text-base font-medium text-slate-700">
            <span className="text-sm font-medium text-slate-500">{CATEGORY_LABELS.capitaux_propres}</span>
            <span className="tabular-nums">{formatAmount(equity, currency)}</span>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <div className="flex items-baseline justify-between gap-3 text-lg font-bold text-slate-900">
              <span className="text-sm font-medium text-slate-500">Total passif</span>
              <span className="tabular-nums">{formatAmount(totalPassif, currency)}</span>
            </div>
          </div>

          {showDetails && detailTotals?.passif && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              {Object.entries(detailTotals.passif).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between text-sm text-slate-600"
                >
                  <span>{key}</span>
                  <span className="font-medium tabular-nums">{formatAmount(value, currency)}</span>
                </div>
              ))}
            </div>
          )}

          {showDetails && detailTotals?.capitaux_propres && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              {Object.entries(detailTotals.capitaux_propres).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between text-sm text-slate-600"
                >
                  <span>{key}</span>
                  <span className="font-medium tabular-nums">{formatAmount(value, currency)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Net Worth / Balance Card */}
      <Card
        className={`shadow-sm transition-shadow hover:shadow-md ${
          balanceStatus.isBalanced ? "border-emerald-200/80" : "border-rose-200/80"
        }`}
      >
        <CardHeader
          className={`${balanceStatus.isBalanced ? "bg-emerald-50/70" : "bg-rose-50/70"} border-b ${
            balanceStatus.isBalanced ? "border-emerald-100" : "border-rose-100"
          }`}
        >
          <CardTitle
            className="flex items-center gap-2 text-base font-semibold tracking-tight text-slate-900"
          >
            <span className={`h-2.5 w-2.5 rounded-full ${balanceStatus.isBalanced ? "bg-emerald-600" : "bg-rose-600"}`} aria-hidden="true" />
            Bilan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-5">
          <div className="space-y-2">
            <div className="flex justify-between text-slate-700">
              <span>Actif total</span>
              <span className="font-medium tabular-nums">{formatAmount(assets, currency)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Passif total</span>
              <span className="font-medium tabular-nums">{formatAmount(totalPassif, currency)}</span>
            </div>
            <div className="border-t border-slate-200/80 pt-2">
              <div className="flex justify-between text-lg font-bold">
                <span className={
                  netWorth >= 0 ? "text-emerald-700" : "text-rose-700"
                }>
                  Résultat net
                </span>
                <span className={`tabular-nums ${
                  netWorth >= 0 ? "text-emerald-700" : "text-rose-700"
                }`}>
                  {formatAmount(netWorth, currency)}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`rounded-xl border px-4 py-3 text-center font-semibold ${
              balanceStatus.isBalanced
                ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                : "bg-rose-50 text-rose-700 border-rose-200/80"
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span>
                {balanceStatus.isBalanced ? "✓" : "✗"}
              </span>
              <span>{balanceStatus.label}</span>
            </div>
            {!balanceStatus.isBalanced && balanceStatus.difference !== 0 && (
              <div className="mt-1 text-sm opacity-80">
                Écart : {formatAmount(Math.abs(balanceStatus.difference), currency)}
              </div>
            )}
          </div>

          {showDetails && (
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                Détail par catégorie
              </h4>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  { label: "Actif", value: assets, bar: "bg-indigo-600", tile: "border-indigo-200/80 bg-indigo-50/60 text-indigo-700" },
                  { label: "Passif", value: liabilities, bar: "bg-slate-600", tile: "border-slate-200/80 bg-slate-50 text-slate-700" },
                  { label: "Cap. propres", value: equity, bar: "bg-emerald-600", tile: "border-emerald-200/80 bg-emerald-50/60 text-emerald-700" },
                ].map((item) => {
                  const maxBase = Math.max(Math.abs(assets), Math.abs(totalPassif), 1);
                  const width = Math.min(100, (Math.abs(item.value) / maxBase) * 100);
                  return (
                    <div key={item.label} className={`rounded-xl border p-2.5 text-center ${item.tile}`}>
                      <div className="font-medium">{item.label}</div>
                      <div className="mt-0.5 break-words font-semibold tabular-nums">{formatAmount(item.value, currency)}</div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/70" aria-hidden="true">
                        <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${width}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export interface CompactBilanSummaryProps {
  totals: BilanTotals;
  currency?: string;
  className?: string;
}

export function CompactBilanSummary({
  totals,
  currency = "EUR",
  className = "",
}: CompactBilanSummaryProps) {
  const assets = (totals.actif as number) ?? 0;
  const liabilities = (totals.passif as number) ?? 0;
  const equity = (totals.capitaux_propres as number) ?? 0;
  const netWorth = assets - liabilities;
  const totalPassif = liabilities + equity;
  const isBalanced = Math.abs(assets - totalPassif) < 0.01;

  return (
    <Card className={`border-slate-200/80 p-4 shadow-sm transition-shadow hover:shadow-md ${className}`}>
      <div className="grid grid-cols-2 gap-3 text-center sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">Actif</div>
          <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">{formatAmount(assets, currency)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Passif</div>
          <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">{formatAmount(liabilities, currency)}</div>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">Cap. propres</div>
          <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">{formatAmount(equity, currency)}</div>
        </div>
        <div
          className={`rounded-2xl border p-3 ${
            isBalanced ? "border-emerald-200/80 bg-emerald-50/60" : "border-rose-200/80 bg-rose-50/60"
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Résultat net
          </div>
          <div
            className={`mt-1 text-xl font-bold tabular-nums sm:text-2xl ${
              netWorth >= 0 ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {formatAmount(netWorth, currency)}
          </div>
        </div>
      </div>
      <div className="mt-4 text-center">
        <Badge
          variant={isBalanced ? "success" : "error"}
          className="text-sm px-3 py-1"
        >
          {isBalanced ? "✓ Bilan équilibré" : "✗ Bilan déséquilibré"}
        </Badge>
      </div>
    </Card>
  );
}

export default BilanSummaryCard;