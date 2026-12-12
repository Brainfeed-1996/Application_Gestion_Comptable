'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { formatFrenchCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { CRData } from '@/types/tax';

interface CRReportProps {
  data?: CRData;
}

const PERIODS = [
  { value: 'q1', label: 'T1 2026' },
  { value: 'q2', label: 'T2 2026' },
  { value: 'q3', label: 'T3 2026' },
  { value: 'q4', label: 'T4 2026' },
];

export function CRReport({ data }: CRReportProps) {
  const [period, setPeriod] = useState('q3');

  if (!data) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Compte de résultat</h2>
          <p className="mt-1 text-sm text-slate-500">Revenus, dépenses et résultat net par période.</p>
        </div>
        <Card className="border-border shadow-sm">
          <CardContent className="px-6 py-14">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600" aria-hidden="true">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </div>
            <p className="mt-4 text-center text-sm font-semibold text-slate-900">Aucune donnée chargée</p>
            <p className="mx-auto mt-1 max-w-md text-center text-sm leading-relaxed text-slate-500">
              Quand les données seront chargées, vous y lirez les revenus et les dépenses de la période : leur différence donne le bénéfice (ou la perte). Branchement à l’endpoint /reports/income-statement en cours.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const report = data;
  const kpiBase = Math.max(Math.abs(report.revenues), Math.abs(report.expenses), Math.abs(report.netIncome), 1);
  const kpiShare = (value: number) => Math.min(100, (Math.abs(value) / kpiBase) * 100);
  const detailBase = Math.max(...report.details.map((item) => Math.abs(item.amount)), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Compte de résultat</h2>
          <p className="mt-1 text-sm text-slate-500">Revenus, dépenses et résultat net par période.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod} aria-label="Période">
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </Select>
          <Button variant="outline" aria-label="Exporter en PDF">PDF</Button>
          <Button variant="outline" aria-label="Exporter en Excel">Excel</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />Revenus</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-slate-900">{formatFrenchCurrency(report.revenues)}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${kpiShare(report.revenues)}%` }} /></div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><span className="h-2 w-2 rounded-full bg-rose-600" aria-hidden="true" />Dépenses</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-slate-900">{formatFrenchCurrency(report.expenses)}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-rose-600" style={{ width: `${kpiShare(report.expenses)}%` }} /></div>
          </CardContent>
        </Card>
        <Card className={cn("border-border shadow-sm transition-shadow hover:shadow-md", report.netIncome >= 0 ? "bg-emerald-600" : "bg-rose-600")}>
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/80"><span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />Résultat net</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-white">
              {formatFrenchCurrency(report.netIncome)}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20" aria-hidden="true"><div className="h-full rounded-full bg-white" style={{ width: `${kpiShare(report.netIncome)}%` }} /></div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardHeader><CardTitle className="text-lg tracking-tight text-slate-900">Détail</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm" role="table">
            <thead className="border-b border-border bg-slate-50">
              <tr>
                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Catégorie</th>
                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Type</th>
                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Répartition</th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Montant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {report.details.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-3 py-3 font-medium text-slate-900">{item.label}</td>
                  <td className="px-3 py-3">
                    <span className={cn(
                      'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium',
                      item.type === 'revenue' ? 'border-emerald-200/80 bg-emerald-50 text-emerald-700' : 'border-rose-200/80 bg-rose-50 text-rose-700'
                    )}>
                      {item.type === 'revenue' ? 'Recette' : 'Dépense'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className="block h-1.5 w-36 max-w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                      <span className={cn("block h-full rounded-full", item.type === 'revenue' ? "bg-emerald-600" : "bg-rose-500")} style={{ width: `${Math.min(100, (Math.abs(item.amount) / detailBase) * 100)}%` }} />
                    </span>
                  </td>
                  <td className={cn('px-3 py-3 text-right font-medium tabular-nums', item.type === 'revenue' ? 'text-emerald-600' : 'text-rose-600')}>
                    {item.type === 'revenue' ? '+' : '-'}{formatFrenchCurrency(item.amount)}
                  </td>
                </tr>
              ))}
              {report.details.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-3 py-10 text-center text-slate-500">
                    Aucun détail pour cette période.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 font-bold text-slate-900">
                <td className="px-3 py-3" colSpan={3}>Résultat net</td>
                <td className={cn('px-3 py-3 text-right tabular-nums', report.netIncome >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                  {formatFrenchCurrency(report.netIncome)}
                </td>
              </tr>
            </tfoot>
          </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
