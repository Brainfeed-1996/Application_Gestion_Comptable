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
import type { InvoiceLine } from '@/types/invoice';

interface InvoiceEditorProps {
  onSubmit: (data: {
    clientId: string;
    clientName: string;
    clientEmail: string;
    clientAddress: string;
    lines: Omit<InvoiceLine, 'id' | 'totalHT' | 'totalTVA' | 'totalTTC'>[];
    notes?: string;
    terms?: string;
  }) => void;
  onCancel: () => void;
  initialData?: Partial<{
    clientId: string;
    clientName: string;
    clientEmail: string;
    clientAddress: string;
    lines: Array<Omit<InvoiceLine, 'id' | 'totalHT' | 'totalTVA' | 'totalTTC'>>;
    notes?: string;
    terms?: string;
  }>;
  isEdit?: boolean;
}

export function InvoiceEditor({
  onSubmit,
  onCancel,
  initialData,
  isEdit = false,
}: InvoiceEditorProps) {
  const [clientId, setClientId] = useState(initialData?.clientId || '');
  const [clientName, setClientName] = useState(initialData?.clientName || '');
  const [clientEmail, setClientEmail] = useState(initialData?.clientEmail || '');
  const [clientAddress, setClientAddress] = useState(initialData?.clientAddress || '');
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
  const [terms, setTerms] = useState(initialData?.terms || '');
  const [lines, setLines] = useState<InvoiceLine[]>(
    initialData?.lines?.map((l, i) => {
      const totalHT = l.quantity * l.unitPrice;
      const totalTVA = totalHT * (l.tvaRate / 100);
      return { ...l, id: `line_${i}`, totalHT, totalTVA, totalTTC: totalHT + totalTVA };
    }) || [
      { id: 'line_0', description: '', quantity: 1, unitPrice: 0, tvaRate: 20, totalHT: 0, totalTVA: 0, totalTTC: 0 },
    ]
  );

  const addLine = () => {
    setLines((prev) => [
      ...prev,
      { id: `line_${Date.now()}`, description: '', quantity: 1, unitPrice: 0, tvaRate: 20, totalHT: 0, totalTVA: 0, totalTTC: 0 },
    ]);
  };

  const removeLine = (id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const updateLine = (id: string, updates: Partial<InvoiceLine>) => {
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

  const totalHT = lines.reduce((s, l) => s + l.totalHT, 0);
  const totalTVA = lines.reduce((s, l) => s + l.totalTVA, 0);
  const totalTTC = lines.reduce((s, l) => s + l.totalTTC, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      clientId,
      clientName,
      clientEmail,
      clientAddress,
      lines: lines.map(({ id, ...rest }) => { void id; return rest; }),
      notes: notes || undefined,
      terms: terms || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-foreground/80">
          Composez la facture ligne par ligne : le client, puis chaque prestation avec quantité, prix et TVA. Les totaux HT, TVA et TTC se calculent automatiquement — vérifiez-les avant de créer.
        </p>
      </div>
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader>
          <CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">{isEdit ? 'Modifier' : 'Nouvelle'} facture</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <fieldset className="space-y-4">
            <legend className="font-display text-sm font-semibold tracking-tight text-foreground">Informations client</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="mb-1.5 block text-foreground" htmlFor="clientName">Nom du client *</Label>
                <Input
                  id="clientName"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="mb-1.5 block text-foreground" htmlFor="clientEmail">Email client *</Label>
                <Input
                  id="clientEmail"
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  required
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label className="mb-1.5 block text-foreground" htmlFor="clientAddress">Adresse</Label>
                <Input
                  id="clientAddress"
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="mb-1.5 block text-foreground" htmlFor="clientId">
                  Client
                </Label>
                <Select
                  id="clientId"
                  value={clientId}
                  onValueChange={(v) => {
                    setClientId(v);
                    const client = clients.find((c) => c.id === v);
                    if (client) {
                      setClientName(client.name);
                      setClientEmail(client.email || "");
                      setClientAddress(client.address || "");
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
            </div>
          </fieldset>

          <fieldset className="space-y-4 border-t border-border pt-6">
            <legend className="font-display text-sm font-semibold tracking-tight text-foreground">Lignes de facture</legend>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm" role="table" aria-label="Lignes de facture">
                <thead className="bg-muted/70">
                  <tr>
                    <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Description</th>
                    <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Qté</th>
                    <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">P.U.</th>
                    <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">TVA %</th>
                    <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Total</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {lines.map((line, index) => (
                    <tr key={line.id} className="transition-colors hover:bg-secondary/40">
                      <td className="px-3 py-2">
                        <Input
                          value={line.description}
                          onChange={(e) => updateLine(line.id, { description: e.target.value })}
                          placeholder={`Ligne ${index + 1}`}
                          aria-label={`Description ligne ${index + 1}`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          type="number"
                          min="1"
                          value={line.quantity}
                          onChange={(e) => updateLine(line.id, { quantity: parseInt(e.target.value) || 0 })}
                          className="w-16 text-center"
                          aria-label={`Quantité ligne ${index + 1}`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={line.unitPrice}
                          onChange={(e) => updateLine(line.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                          className="w-24 text-right"
                          aria-label={`Prix unitaire ligne ${index + 1}`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={line.tvaRate}
                          onChange={(e) => updateLine(line.id, { tvaRate: parseFloat(e.target.value) || 0 })}
                          className="w-16 text-center"
                          aria-label={`Taux TVA ligne ${index + 1}`}
                        />
                      </td>
                      <td className="px-3 py-2 text-right font-medium tabular-nums text-foreground">
                        {formatFrenchCurrency(line.totalTTC)}
                      </td>
                      <td className="px-3 py-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLine(line.id)}
                          aria-label={`Supprimer ligne ${index + 1}`}
                          className="text-destructive hover:text-destructive"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button type="button" variant="outline" onClick={addLine} aria-label="Ajouter une ligne">
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Ajouter une ligne
            </Button>
          </fieldset>

          <div className="flex justify-end gap-6 border-t border-border pt-4">
            <div className="space-y-1 text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total HT :</p>
              <p className="text-lg font-bold tabular-nums text-foreground">{formatFrenchCurrency(totalHT)}</p>
            </div>
            <div className="space-y-1 text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">TVA :</p>
              <p className="text-lg font-bold tabular-nums text-foreground">{formatFrenchCurrency(totalTVA)}</p>
            </div>
            <div className="space-y-1 text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total TTC :</p>
              <p className="text-2xl font-bold tabular-nums text-primary">{formatFrenchCurrency(totalTTC)}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="mb-1.5 block text-foreground" htmlFor="notes">Notes</Label>
            <textarea
              id="notes"
              className="flex h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes additionnelles..."
            />
          </div>
          <div className="space-y-2">
            <Label className="mb-1.5 block text-foreground" htmlFor="terms">Conditions</Label>
            <textarea
              id="terms"
              className="flex h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              placeholder="Conditions de vente..."
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit">{isEdit ? 'Mettre à jour' : 'Créer'}</Button>
      </div>
    </form>
  );
}
