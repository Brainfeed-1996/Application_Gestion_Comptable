'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatFrenchCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { BilanData } from '@/types/tax';

interface BilanReportProps {
  data?: BilanData;
}

function SectionBar({ amount, total, className }: { amount: number; total: number; className?: string }) {
  const width = total !== 0 ? Math.min(100, (Math.abs(amount) / Math.abs(total)) * 100) : 0;
  return (
    <span className="block h-1.5 w-24 max-w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
      <span className={cn('block h-full rounded-full', className)} style={{ width: `${width}%` }} />
    </span>
  );
}

export function BilanReport({ data }: BilanReportProps) {
  const [date, setDate] = useState('');

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Bilan</h2>
        <p className="mt-1 text-sm text-slate-500">Actif, passif et capitaux propres à la date sélectionnée.</p>
      </div>
      <div className="flex items-center gap-2">
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-40 rounded-xl"
          aria-label="Date du bilan"
        />
        <Button variant="outline" aria-label="Exporter en PDF">PDF</Button>
        <Button variant="outline" aria-label="Exporter en Excel">Excel</Button>
      </div>
    </div>
  );

  const helpBanner = (
    <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
      </span>
      <div className="space-y-1">
        <p className="font-display text-base font-semibold text-foreground">À quoi sert ce rapport ?</p>
        <p className="text-sm leading-relaxed text-slate-600">
          Le bilan est la photo de votre entreprise à la date choisie : ce que vous possédez (actif) face à ce que vous devez et ce qui vous appartient (passif et capitaux propres).
        </p>
        <p className="text-sm leading-relaxed text-slate-600">
          <strong className="font-semibold text-primary">Action conseillée :</strong> choisissez une date, puis vérifiez l&apos;équilibre Actif = Passif + Capitaux propres en bas du rapport.
        </p>
      </div>
    </div>
  );

  if (!data) {
    return (
      <div className="space-y-6">
        {header}
        {helpBanner}
        <Card className="border-border shadow-sm">
          <CardContent className="px-6 py-14">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l4-3l4 3m-4 2v6m-4 0h8" /></svg>
            </div>
            <p className="mt-4 text-center text-sm font-semibold text-slate-900">Aucune donnée de bilan chargée</p>
            <p className="mx-auto mt-1 max-w-md text-center text-sm leading-relaxed text-slate-500">
              Sélectionnez une date ci-dessus ; le bilan s’affichera dès que les données seront disponibles. Quand elles le seront, vous y lirez l&apos;actif (ce que vous possédez) et le passif avec les capitaux propres (ce que vous devez et ce qui vous appartient).
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const bilan = data;
  const balanced = Math.abs(bilan.assets.total - bilan.liabilities.total - bilan.equity.total) < 0.01;
  const summaryBase = Math.max(Math.abs(bilan.assets.total), Math.abs(bilan.liabilities.total), Math.abs(bilan.equity.total), 1);
  const summaryShare = (value: number) => Math.min(100, (Math.abs(value) / summaryBase) * 100);

  const sections = [
    {
      key: 'assets',
      title: 'Actif',
      dotClass: 'bg-emerald-600',
      barClass: 'bg-emerald-600',
      total: bilan.assets.total,
      items: bilan.assets.items,
      totalLabel: 'Total Actif',
    },
    {
      key: 'liabilities',
      title: 'Passif',
      dotClass: 'bg-rose-600',
      barClass: 'bg-rose-500',
      total: bilan.liabilities.total,
      items: bilan.liabilities.items,
      totalLabel: 'Total Passif',
    },
    {
      key: 'equity',
      title: 'Capitaux propres',
      dotClass: 'bg-primary',
      barClass: 'bg-primary',
      total: bilan.equity.total,
      items: bilan.equity.items,
      totalLabel: 'Total Capitaux Propres',
    },
  ];

  return (
    <div className="space-y-6">
      {header}
      {helpBanner}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />Total Actif</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-slate-900">{formatFrenchCurrency(bilan.assets.total)}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${summaryShare(bilan.assets.total)}%` }} /></div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><span className="h-2 w-2 rounded-full bg-rose-600" aria-hidden="true" />Total Passif</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-slate-900">{formatFrenchCurrency(bilan.liabilities.total)}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-rose-500" style={{ width: `${summaryShare(bilan.liabilities.total)}%` }} /></div>
          </CardContent>
        </Card>
        <Card className="border-border bg-primary shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400"><span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />Total Capitaux propres</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-white">{formatFrenchCurrency(bilan.equity.total)}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true"><div className="h-full rounded-full bg-white" style={{ width: `${summaryShare(bilan.equity.total)}%` }} /></div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {sections.map((section) => (
          <Card key={section.key} className="border-border shadow-sm transition-shadow hover:shadow-md">
            <CardHeader className="border-b border-border bg-slate-50">
              <CardTitle className="flex items-center gap-2 text-lg tracking-tight text-slate-900">
                <span className={cn('h-2.5 w-2.5 rounded-full', section.dotClass)} aria-hidden="true" />
                {section.title}
              </CardTitle>
              <p className="text-sm tabular-nums text-slate-500">Total : {formatFrenchCurrency(section.total)}</p>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm" role="table">
                <tbody className="divide-y divide-border">
                  {section.items.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50">
                      <td className="py-3 pr-3">
                        <span className="font-mono text-xs text-slate-500">{item.code}</span>{' '}
                        <span className="text-slate-900">{item.label}</span>
                        <span className="mt-1.5 block"><SectionBar amount={item.amount} total={section.total} className={section.barClass} /></span>
                      </td>
                      <td className="py-3 text-right font-medium tabular-nums text-slate-900">{formatFrenchCurrency(item.amount)}</td>
                    </tr>
                  ))}
                  {section.items.length === 0 && (
                    <tr>
                      <td colSpan={2} className="py-8 text-center text-slate-500">Aucune ligne dans cette section.</td>
                    </tr>
                  )}
                  <tr className="font-bold text-slate-900">
                    <td className="py-3">{section.totalLabel}</td>
                    <td className="py-3 text-right tabular-nums">{formatFrenchCurrency(section.total)}</td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="pt-6">
          <div className={cn(
            'flex items-start gap-3 rounded-2xl border p-4',
            balanced
              ? 'border-emerald-200/80 bg-emerald-50'
              : 'border-amber-200/80 bg-amber-50'
          )}>
            <span className={cn('mt-0.5 h-2 w-2 shrink-0 rounded-full', balanced ? 'bg-emerald-600' : 'bg-amber-600')} aria-hidden="true" />
            <div>
              <p className="font-medium text-slate-900">
                Vérification : Actif = Passif + Capitaux Propres
              </p>
              <p className="mt-0.5 text-sm tabular-nums text-slate-600">
                {formatFrenchCurrency(bilan.assets.total)} = {formatFrenchCurrency(bilan.liabilities.total + bilan.equity.total)}
                {balanced ? ' — Équilibré' : ' — Déséquilibre détecté'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
