'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatFrenchDate } from '@/lib/formatters';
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
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Fichier Échanges Comptables (FEC)</h2>
        <div className="flex items-center gap-2">
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-36" aria-label="Date début" />
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-36" aria-label="Date fin" />
          <Button variant="outline" onClick={handleExport}>📥 Télécharger CSV</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Période: {formatFrenchDate(dateFrom)} → {formatFrenchDate(dateTo)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Débit</p>
              <p className="text-xl font-bold">{totalDebit.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Crédit</p>
              <p className="text-xl font-bold">{totalCredit.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Entrées</p>
              <p className="text-xl font-bold">{data.length}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-2">Date</th>
                  <th className="text-left py-2">Pièce</th>
                  <th className="text-left py-2">Libellé</th>
                  <th className="text-left py-2">Compte</th>
                  <th className="text-right py-2">Débit</th>
                  <th className="text-right py-2">Crédit</th>
                  <th className="text-right py-2">Solde</th>
                </tr>
              </thead>
              <tbody>
                {data.map((entry) => (
                  <tr key={entry.id} className="border-b hover:bg-accent">
                    <td className="py-2"><time dateTime={entry.date}>{formatFrenchDate(entry.date)}</time></td>
                    <td className="py-2 font-mono">{entry.document}</td>
                    <td className="py-2">{entry.libelle}</td>
                    <td className="py-2 font-mono">{entry.codeComptable}</td>
                    <td className="py-2 text-right">{entry.debit ? entry.debit.toLocaleString() : '-'}</td>
                    <td className="py-2 text-right">{entry.credit ? entry.credit.toLocaleString() : '-'}</td>
                    <td className="py-2 text-right">{entry.solde.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-muted">
            <p className="text-sm">
              <strong>Statut validation:</strong>{' '}
              {data.length === 0
                ? 'Aucune écriture chargée (branchement à l’export FEC backend en cours)'
                : totalDebit === totalCredit
                  ? 'Écritures équilibrées (débit = crédit)'
                  : 'Écritures déséquilibrées (débit ≠ crédit)'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
