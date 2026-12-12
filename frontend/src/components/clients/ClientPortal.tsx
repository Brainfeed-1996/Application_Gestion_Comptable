'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import { FileText } from 'lucide-react';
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
      <Card className="rounded-2xl border-slate-200/80 shadow-soft">
        <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Mes factures</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft transition-colors hover:bg-indigo-50/40">
                <div>
                  <p className="font-medium text-slate-900">Facture {inv.number}</p>
                  <p className="text-sm text-slate-500">{formatFrenchDate(inv.issueDate)}</p>
                  <Badge variant={inv.status === 'paid' ? 'success' : inv.status === 'overdue' ? 'warning' : 'info'} className="mt-1.5 gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    {inv.status}
                  </Badge>
                </div>
                <div className="text-right">
                  <p className="font-bold tabular-nums text-slate-900">{formatFrenchCurrency(inv.totalTTC)}</p>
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
              <div className="flex flex-col items-center gap-3 py-10 text-center text-slate-500">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <p>Aucune facture</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {unpaidInvoices.length > 0 && (
        <Card className="rounded-2xl border-slate-200/80 shadow-soft">
          <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Paiement</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handlePayment} className="space-y-5" noValidate>
              <div className="space-y-2">
                <Label className="mb-1.5 block text-slate-700" htmlFor="p-invoice">Facture à payer</Label>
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
                <Label className="mb-1.5 block text-slate-700" htmlFor="p-amount">Montant</Label>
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
                <Label className="mb-1.5 block text-slate-700" htmlFor="p-method">Méthode</Label>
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
        <Card className="rounded-2xl border-slate-200/80 shadow-soft">
          <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Historique des paiements</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-slate-200/80" aria-label="Paiements effectués">
              {paidInvoices.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between py-2.5">
                  <span className="text-slate-900">Facture {inv.number}</span>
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
