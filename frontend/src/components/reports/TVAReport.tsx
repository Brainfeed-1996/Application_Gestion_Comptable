'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { formatFrenchCurrency } from '@/lib/formatters';
import type { TVAReport } from '@/types/tax';

interface TVAReportProps {
  data?: TVAReport;
}

const PERIODS = [
  { value: 'q1', label: 'T1 2026' },
  { value: 'q2', label: 'T2 2026' },
  { value: 'q3', label: 'T3 2026' },
  { value: 'q4', label: 'T4 2026' },
];

export function TVAReport({ data }: TVAReportProps) {
  const [period, setPeriod] = useState('q3');

  if (!data) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Déclaration TVA</h2>
          <p className="mt-1 text-sm text-slate-500">TVA collectée, déductible et due par période.</p>
        </div>
        <Card className="border-border shadow-sm">
          <CardContent className="px-6 py-14">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <p className="mt-4 text-center text-sm font-semibold text-slate-900">Aucune donnée TVA chargée</p>
            <p className="mx-auto mt-1 max-w-md text-center text-sm leading-relaxed text-slate-500">
              Quand les données seront chargées, vous y lirez la TVA collectée sur vos ventes, la TVA déductible sur vos achats, et la TVA due à reverser (collectée − déductible). Branchement à l’endpoint /roadmap/tva/ca3 en cours.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const report = data;
  const kpiBase = Math.max(Math.abs(report.collectedTVA), Math.abs(report.deductibleTVA), Math.abs(report.tvaDue), 1);
  const kpiShare = (value: number) => Math.min(100, (Math.abs(value) / kpiBase) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Déclaration TVA</h2>
          <p className="mt-1 text-sm text-slate-500">TVA collectée, déductible et due par période.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod} aria-label="Période">
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </Select>
          <Button variant="outline">PDF</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />TVA collectée</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-slate-900">{formatFrenchCurrency(report.collectedTVA)}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-primary" style={{ width: `${kpiShare(report.collectedTVA)}%` }} /></div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />TVA déductible</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-slate-900">{formatFrenchCurrency(report.deductibleTVA)}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${kpiShare(report.deductibleTVA)}%` }} /></div>
          </CardContent>
        </Card>
        <Card className="border-border bg-primary shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400"><span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />TVA due</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-white">{formatFrenchCurrency(report.tvaDue)}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true"><div className="h-full rounded-full bg-white" style={{ width: `${kpiShare(report.tvaDue)}%` }} /></div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardHeader><CardTitle className="text-lg tracking-tight text-slate-900">Détail par taux</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm" role="table">
            <thead className="border-b border-border bg-slate-50">
              <tr>
                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Taux</th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Collectée</th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Déductible</th>
                <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Due</th>
                <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Part de la TVA due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {report.breakdown.map((item) => {
                const dueBase = Math.abs(Number(report.tvaDue ?? 0)) || 0;
                const dueShare = dueBase !== 0 ? Math.min(100, (Math.abs(Number(item.due ?? 0)) / dueBase) * 100) : 0;
                return (
                <tr key={item.rate} className="transition-colors hover:bg-slate-50">
                  <td className="px-3 py-3 font-medium tabular-nums text-slate-900">{item.rate}%</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatFrenchCurrency(item.collected)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatFrenchCurrency(item.deductible)}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">{formatFrenchCurrency(item.due)}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                        <span className="block h-full rounded-full bg-primary" style={{ width: `${dueShare}%` }} />
                      </span>
                      <span className="text-xs tabular-nums text-slate-500">{dueShare.toFixed(0)}%</span>
                    </div>
                  </td>
                </tr>
                );
              })}
              {report.breakdown.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-10 text-center text-slate-500">
                    Aucun détail par taux pour cette période.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 font-bold text-slate-900">
                <td className="px-3 py-3">Total</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatFrenchCurrency(report.collectedTVA)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatFrenchCurrency(report.deductibleTVA)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{formatFrenchCurrency(report.tvaDue)}</td>
                <td className="px-3 py-3" aria-hidden="true" />
              </tr>
            </tfoot>
          </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
