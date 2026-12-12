'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { formatFrenchCurrency } from '@/lib/formatters';
import { Plus, X } from 'lucide-react';
import type { Invoice } from '@/types/invoice';

interface QuoteEditorProps {
  onSubmit: (data: Partial<Invoice>) => void;
  onCancel: () => void;
  initialData?: Partial<Invoice>;
}

export function QuoteEditor({ onSubmit, onCancel, initialData }: QuoteEditorProps) {
  const [clientName, setClientName] = useState(initialData?.clientName || '');
  const [clientEmail, setClientEmail] = useState(initialData?.clientEmail || '');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [lines, setLines] = useState(
    initialData?.lines || [
      { id: 'l1', description: '', quantity: 1, unitPrice: 0, tvaRate: 20, totalHT: 0, totalTVA: 0, totalTTC: 0 },
    ]
  );

  const updateLine = (id: string, updates: Partial<typeof lines[0]>) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const line = { ...l, ...updates };
        line.totalHT = line.quantity * line.unitPrice;
        line.totalTVA = line.totalHT * (line.tvaRate / 100);
        line.totalTTC = line.totalHT + line.totalTVA;
        return line;
      })
    );
  };

  const addLine = () => {
    setLines((prev) => [
      ...prev,
      { id: `l${Date.now()}`, description: '', quantity: 1, unitPrice: 0, tvaRate: 20, totalHT: 0, totalTVA: 0, totalTTC: 0 },
    ]);
  };

  const totalHT = lines.reduce((s, l) => s + l.totalHT, 0);
  const totalTVA = lines.reduce((s, l) => s + l.totalTVA, 0);
  const totalTTC = lines.reduce((s, l) => s + l.totalTTC, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ clientName, clientEmail, notes, lines });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <Card className="rounded-2xl border-slate-200/80 shadow-soft">
        <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Nouveau devis</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="mb-1.5 block text-slate-700" htmlFor="q-clientName">Client</Label>
              <Input id="q-clientName" value={clientName} onChange={(e) => setClientName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="mb-1.5 block text-slate-700" htmlFor="q-clientEmail">Email</Label>
              <Input id="q-clientEmail" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-sm" role="table" aria-label="Lignes du devis">
              <thead className="bg-slate-50"><tr>
                <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Description</th>
                <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Qté</th>
                <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">P.U.</th>
                <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">TTC</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr></thead>
              <tbody className="divide-y divide-slate-200/80 bg-white">
                {lines.map((line, i) => (
                  <tr key={line.id} className="transition-colors hover:bg-indigo-50/40">
                    <td className="px-3 py-2"><Input value={line.description} onChange={(e) => updateLine(line.id, { description: e.target.value })} placeholder={`Ligne ${i+1}`} aria-label={`Description ligne ${i+1}`} /></td>
                    <td className="px-3 py-2"><Input type="number" value={line.quantity} onChange={(e) => updateLine(line.id, { quantity: parseInt(e.target.value) || 0 })} className="w-16 text-center tabular-nums" aria-label={`Quantité ligne ${i+1}`} /></td>
                    <td className="px-3 py-2"><Input type="number" value={line.unitPrice} onChange={(e) => updateLine(line.id, { unitPrice: parseFloat(e.target.value) || 0 })} className="w-24 text-right tabular-nums" aria-label={`Prix unitaire ligne ${i+1}`} /></td>
                    <td className="px-3 py-2 text-right font-medium tabular-nums text-slate-900">{formatFrenchCurrency(line.totalTTC)}</td>
                    <td className="px-3 py-2"><Button type="button" variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700" aria-label={`Supprimer ligne ${i+1}`}><X className="h-4 w-4" aria-hidden="true" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button type="button" variant="outline" onClick={addLine}>
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Ajouter
          </Button>

          <div className="flex justify-end gap-6 border-t border-slate-200/80 pt-4">
            <div className="text-right"><p className="text-xs font-medium uppercase tracking-wider text-slate-500">Total HT:</p><p className="font-bold tabular-nums text-slate-900">{formatFrenchCurrency(totalHT)}</p></div>
            <div className="text-right"><p className="text-xs font-medium uppercase tracking-wider text-slate-500">TVA:</p><p className="font-bold tabular-nums text-slate-900">{formatFrenchCurrency(totalTVA)}</p></div>
            <div className="text-right"><p className="text-xs font-medium uppercase tracking-wider text-slate-500">Total TTC:</p><p className="text-xl font-bold tabular-nums text-indigo-600">{formatFrenchCurrency(totalTTC)}</p></div>
          </div>

          <div className="space-y-2">
            <Label className="mb-1.5 block text-slate-700" htmlFor="q-notes">Notes</Label>
            <textarea id="q-notes" className="flex h-20 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Annuler</Button>
        <Button type="submit">Créer</Button>
      </div>
    </form>
  );
}
