'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatFrenchDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { FECEntry } from '@/types/tax';

interface FECReportProps {
  entries?: FECEntry[];
}

export function FECReport({ entries }: FECReportProps) {
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-09-30');

  const data = entries ?? [];
  const totalDebit = data.reduce((s, e) => s + e.debit, 0);
  const totalCredit = data.reduce((s, e) => s + e.credit, 0);
  const kpiBase = Math.max(Math.abs(totalDebit), Math.abs(totalCredit), 1);
  const kpiShare = (value: number) => Math.min(100, (Math.abs(value) / kpiBase) * 100);
  const balanced = data.length > 0 && totalDebit === totalCredit;

  const handleExport = () => {
    const csvContent = [
      ['Date', 'Pièce', 'Libellé', 'Compte', 'Débit', 'Crédit', 'Solde'],
      ...data.map((e) => [e.date, e.document, e.libelle, e.codeComptable, String(e.debit), String(e.credit), String(e.solde)]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(';'))
      .join('\n');

    const blob = new Blob([`﻿${csvContent}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fec_${dateFrom}_${dateTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Fichier Échanges Comptables (FEC)</h2>
          <p className="mt-1 text-sm text-slate-500">Écritures de la période, totaux débit/crédit et export CSV.</p>
        </div>
        <div className="flex items-center gap-2">
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-36 rounded-xl" aria-label="Date début" />
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-36 rounded-xl" aria-label="Date fin" />
          <Button variant="outline" onClick={handleExport}>Télécharger CSV</Button>
        </div>
      </div>

      <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
        </span>
        <div className="space-y-1">
          <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
          <p className="text-sm leading-relaxed text-slate-600">
            Le FEC (Fichier des Écritures Comptables) est le fichier normalisé de toutes vos écritures comptables, destiné à l&apos;administration fiscale en cas de contrôle. Chaque écriture y apparaît une fois, avec son débit et son crédit.
          </p>
          <p className="text-sm leading-relaxed text-slate-600">
            <strong className="font-semibold text-primary">Action conseillée :</strong> sélectionnez la période, vérifiez que débit = crédit, puis téléchargez le CSV des écritures chargées.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />Total Débit</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-slate-900">{totalDebit.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-primary" style={{ width: `${kpiShare(totalDebit)}%` }} /></div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />Total Crédit</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-slate-900">{totalCredit.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${kpiShare(totalCredit)}%` }} /></div>
          </CardContent>
        </Card>
        <Card className="border-border bg-primary shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="pt-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Entrées</p>
            <p className="mt-2 text-[28px] font-bold leading-tight tabular-nums tracking-tight text-white">{data.length}</p>
            <p className="mt-3 text-xs text-slate-400">
              Période : {formatFrenchDate(dateFrom)} → {formatFrenchDate(dateTo)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardHeader>
          <CardTitle className="text-lg tracking-tight text-slate-900">Écritures — {formatFrenchDate(dateFrom)} → {formatFrenchDate(dateTo)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm" role="table">
              <thead className="border-b border-border bg-slate-50">
                <tr>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Date</th>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Pièce</th>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Libellé</th>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Compte</th>
                  <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Débit</th>
                  <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Crédit</th>
                  <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Solde</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.map((entry) => (
                  <tr key={entry.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-3 py-3 tabular-nums text-slate-700"><time dateTime={entry.date}>{formatFrenchDate(entry.date)}</time></td>
                    <td className="px-3 py-3 font-mono text-slate-700">{entry.document}</td>
                    <td className="px-3 py-3 text-slate-900">{entry.libelle}</td>
                    <td className="px-3 py-3 font-mono text-slate-700">{entry.codeComptable}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-700">{entry.debit ? entry.debit.toLocaleString() : '-'}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-slate-700">{entry.credit ? entry.credit.toLocaleString() : '-'}</td>
                    <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">{entry.solde.toLocaleString()}</td>
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-10 text-center text-slate-500">
                      Aucune écriture chargée pour cette période : les écritures saisies apparaîtront ici ligne par ligne, et le CSV téléchargé reprendra celles qui sont chargées.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div
            className={cn(
              'mt-4 flex items-start gap-3 rounded-2xl border p-4 text-sm',
              data.length === 0
                ? 'border-border bg-slate-50 text-slate-700'
                : balanced
                  ? 'border-emerald-200/80 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200/80 bg-amber-50 text-amber-800'
            )}
          >
            <span
              className={cn(
                'mt-0.5 h-2 w-2 shrink-0 rounded-full',
                data.length === 0 ? 'bg-slate-400' : balanced ? 'bg-emerald-600' : 'bg-amber-600'
              )}
              aria-hidden="true"
            />
            <p>
              <strong>Statut validation :</strong>{' '}
              {data.length === 0
                ? 'Aucune écriture chargée (branchement à l’export FEC backend en cours)'
                : balanced
                  ? 'Écritures équilibrées (débit = crédit)'
                  : 'Écritures déséquilibrées (débit ≠ crédit)'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
