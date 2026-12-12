'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import { FileText, Lightbulb } from 'lucide-react';
import type { Invoice } from '@/types/invoice';

interface ClientPortalProps {
  invoices: Invoice[];
}

export function ClientPortal({ invoices }: ClientPortalProps) {
  const [paymentInvoiceId, setPaymentInvoiceId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paidIds, setPaidIds] = useState<Set<string>>(new Set());

  const unpaidInvoices = invoices.filter((i) => i.status === 'sent' || i.status === 'overdue');
  const paidInvoices = invoices.filter((i) => i.status === 'paid');

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentInvoiceId || !paymentAmount) return;
    setPaidIds((prev) => {
      const next = new Set(prev);
      next.add(paymentInvoiceId);
      return next;
    });
    setPaymentInvoiceId('');
    setPaymentAmount('');
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-foreground/80">
          Espace client : vos factures et l’historique de celles déjà payées. Pour régler une facture en attente, sélectionnez-la dans le formulaire de paiement ci-dessous.
        </p>
      </div>
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Mes factures</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-soft transition-colors hover:bg-secondary/40">
                <div>
                  <p className="font-medium text-foreground">Facture {inv.number}</p>
                  <p className="text-sm text-muted-foreground">{formatFrenchDate(inv.issueDate)}</p>
                  <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'overdue' ? 'warning' : 'info'} className="mt-1.5 gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    {inv.status}
                  </Badge>
                </div>
                <div className="text-right">
                  <p className="font-bold tabular-nums text-foreground">{formatFrenchCurrency(inv.totalTTC)}</p>
                  {paidIds.has(inv.id) && (
                    <Badge variant="success" className="mt-1.5 gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      Payée
                    </Badge>
                  )}
                </div>
              </div>
            ))}
            {invoices.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-10 text-center text-muted-foreground">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="font-medium text-foreground">Aucune facture</p>
                <p className="max-w-sm text-sm text-muted-foreground">Vous n’avez encore aucune facture : dès qu’une facture vous sera émise, elle apparaîtra ici avec son statut.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {unpaidInvoices.length > 0 && (
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Paiement</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handlePayment} className="space-y-5" noValidate>
              <div className="space-y-2">
                <Label className="mb-1.5 block text-foreground" htmlFor="p-invoice">Facture à payer</Label>
                <Select value={paymentInvoiceId} onValueChange={setPaymentInvoiceId} aria-label="Sélectionner une facture">
                  <option value="">Sélectionner</option>
                  {unpaidInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.number} - {formatFrenchCurrency(inv.totalTTC)}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="mb-1.5 block text-foreground" htmlFor="p-amount">Montant</Label>
                <Input
                  id="p-amount"
                  type="number"
                  step="0.01"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label className="mb-1.5 block text-foreground" htmlFor="p-method">Méthode</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod} aria-label="Méthode de paiement">
                  <option value="card">Carte bancaire</option>
                  <option value="bank">Virement</option>
                  <option value="paypal">PayPal</option>
                </Select>
              </div>
              <Button type="submit" disabled={!paymentInvoiceId || !paymentAmount}>
                Payer
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {paidInvoices.length > 0 && (
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Historique des paiements</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-border" aria-label="Paiements effectués">
              {paidInvoices.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between py-2.5">
                  <span className="text-foreground">Facture {inv.number}</span>
                  <Badge variant="success" className="gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    Payée le {formatFrenchDate(inv.issueDate)}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
