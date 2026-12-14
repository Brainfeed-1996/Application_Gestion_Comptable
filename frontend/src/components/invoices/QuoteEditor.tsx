'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { formatFrenchCurrency } from '@/lib/formatters';
import { Lightbulb, Plus, X } from 'lucide-react';
import { getClients } from '@/services/clients.service';
import type { ClientFull } from '@/services/clients.service';
import type { Invoice } from '@/types/invoice';

interface QuoteEditorProps {
  onSubmit: (data: Partial<Invoice>) => void;
  onCancel: () => void;
  initialData?: Partial<Invoice>;
}

export function QuoteEditor({ onSubmit, onCancel, initialData }: QuoteEditorProps) {
  const [clientId, setClientId] = useState(initialData?.clientId || '');
  const [clientName, setClientName] = useState(initialData?.clientName || '');
  const [clientEmail, setClientEmail] = useState(initialData?.clientEmail || '');
  const [clients, setClients] = useState<ClientFull[]>([]);
  const [clientsLoading, setClientsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setClientsLoading(true);
    getClients({ page: 1, limit: 200 })
      .then((r) => {
        if (mounted) setClients(r.items ?? []);
      })
      .catch(() => {
        if (mounted) setClients([]);
      })
      .finally(() => {
        if (mounted) setClientsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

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
      <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-foreground/80">
          Préparez votre proposition ligne par ligne : client, prestations, quantités et prix — les totaux HT, TVA et TTC se calculent au fur et à mesure.
        </p>
      </div>
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Nouveau devis</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="mb-1.5 block text-foreground" htmlFor="q-clientName">
                Client
              </Label>
              <Select
                id="q-clientName"
                value={clientId}
                onValueChange={(v) => {
                  setClientId(v);
                  const client = clients.find((c) => c.id === v);
                  if (client) {
                    setClientName(client.name);
                    setClientEmail(client.email || "");
                  }
                }}
                disabled={clientsLoading}
              >
                <option value="">Sélectionner un client</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              {clientsLoading && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Chargement des clients…
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label className="mb-1.5 block text-foreground" htmlFor="q-clientEmail">Email</Label>
              <Input id="q-clientEmail" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm" role="table" aria-label="Lignes du devis">
              <thead className="bg-muted/70"><tr>
                <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Description</th>
                <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Qté</th>
                <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">P.U.</th>
                <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">TTC</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr></thead>
              <tbody className="divide-y divide-border bg-card">
                {lines.map((line, i) => (
                  <tr key={line.id} className="transition-colors hover:bg-secondary/40">
                    <td className="px-3 py-2"><Input value={line.description} onChange={(e) => updateLine(line.id, { description: e.target.value })} placeholder={`Ligne ${i+1}`} aria-label={`Description ligne ${i+1}`} /></td>
                    <td className="px-3 py-2"><Input type="number" value={line.quantity} onChange={(e) => updateLine(line.id, { quantity: parseInt(e.target.value) || 0 })} className="w-16 text-center tabular-nums" aria-label={`Quantité ligne ${i+1}`} /></td>
                    <td className="px-3 py-2"><Input type="number" value={line.unitPrice} onChange={(e) => updateLine(line.id, { unitPrice: parseFloat(e.target.value) || 0 })} className="w-24 text-right tabular-nums" aria-label={`Prix unitaire ligne ${i+1}`} /></td>
                    <td className="px-3 py-2 text-right font-medium tabular-nums text-foreground">{formatFrenchCurrency(line.totalTTC)}</td>
                    <td className="px-3 py-2"><Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" aria-label={`Supprimer ligne ${i+1}`}><X className="h-4 w-4" aria-hidden="true" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button type="button" variant="outline" onClick={addLine}>
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Ajouter
          </Button>

          <div className="flex justify-end gap-6 border-t border-border pt-4">
            <div className="text-right"><p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total HT:</p><p className="font-bold tabular-nums text-foreground">{formatFrenchCurrency(totalHT)}</p></div>
            <div className="text-right"><p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">TVA:</p><p className="font-bold tabular-nums text-foreground">{formatFrenchCurrency(totalTVA)}</p></div>
            <div className="text-right"><p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total TTC:</p><p className="text-xl font-bold tabular-nums text-primary">{formatFrenchCurrency(totalTTC)}</p></div>
          </div>

          <div className="space-y-2">
            <Label className="mb-1.5 block text-foreground" htmlFor="q-notes">Notes</Label>
            <textarea id="q-notes" className="flex h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30" value={notes} onChange={(e) => setNotes(e.target.value)} />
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
