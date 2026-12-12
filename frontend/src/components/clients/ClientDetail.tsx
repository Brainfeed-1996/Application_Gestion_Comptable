'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import type { ClientFull } from '@/services/clients.service';
import type { Invoice } from '@/types/invoice';
import type { Transaction } from '@/types/transaction';

interface ClientDetailProps {
  client: ClientFull;
  invoices?: Invoice[];
  transactions?: Transaction[];
  onEdit?: () => void;
}

export function ClientDetail({ client, invoices = [], transactions = [], onEdit }: ClientDetailProps) {
  // Garde présentationnelle : les props typées sont optionnelles avec défaut [],
  // mais un appelant JS (ou un cast) peut passer null/non-tableau et casser
  // .filter/.length/.slice ci-dessous. Normalisation sans effet si déjà tableau.
  const safeInvoices = Array.isArray(invoices) ? invoices : [];
  const safeTransactions = Array.isArray(transactions) ? transactions : [];

  const totalPaid = safeInvoices
    .filter((i) => i.status === 'paid')
    .reduce((s, i) => s + i.totalTTC, 0);

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border-slate-200/80 shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">{client.name}</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onEdit}>Modifier</Button>
            <Badge variant={client.status === 'active' ? 'success' : 'secondary'} className="gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
              {client.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm text-slate-500">Email</p>
              <p className="font-medium text-slate-900">{client.email}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Téléphone</p>
              <p className="font-medium text-slate-900">{client.phone || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">N° TVA</p>
              <p className="font-medium text-slate-900">{client.vatNumber || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">SIRET</p>
              <p className="font-medium text-slate-900">{client.siret || '-'}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-slate-500">Adresse</p>
            <p className="text-slate-900">{client.address}{client.city ? `, ${client.city}` : ''}{client.postalCode ? ` ${client.postalCode}` : ''}{client.country ? `, ${client.country}` : ''}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="rounded-2xl border-slate-200/80 shadow-soft">
          <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Solde</CardTitle></CardHeader>
          <CardContent>
            <p className={cn('text-3xl font-bold tabular-nums', client.balance >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
              {formatFrenchCurrency(client.balance)}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-slate-200/80 shadow-soft">
          <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Factures</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tabular-nums text-slate-900">{safeInvoices.length}</p>
            <p className="text-sm tabular-nums text-slate-500">{formatFrenchCurrency(totalPaid)} payés</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-slate-200/80 shadow-soft">
          <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Transactions</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tabular-nums text-slate-900">{safeTransactions.length}</p>
          </CardContent>
        </Card>
      </div>

      {safeInvoices.length > 0 && (
        <Card className="rounded-2xl border-slate-200/80 shadow-soft">
          <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Factures</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full text-sm" role="table" aria-label="Factures du client">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">N°</th>
                    <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Statut</th>
                    <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Montant</th>
                    <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 bg-white">
                  {safeInvoices.map((inv) => (
                    <tr key={inv.id} className="transition-colors hover:bg-indigo-50/40">
                      <td className="px-3 py-2 font-medium text-slate-900">{inv.number}</td>
                      <td className="px-3 py-2">
                        <Badge className="gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-slate-900">{formatFrenchCurrency(inv.totalTTC)}</td>
                      <td className="px-3 py-2 text-slate-600">{formatFrenchDate(inv.issueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {safeTransactions.length > 0 && (
        <Card className="rounded-2xl border-slate-200/80 shadow-soft">
          <CardHeader><CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Transactions récentes</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-slate-200/80" aria-label="Transactions">
              {safeTransactions.slice(0, 10).map((t) => (
                <li key={t.id} className="flex items-center justify-between py-2.5">
                  <span className="text-slate-900">{t.label}</span>
                  <span className={cn('font-medium tabular-nums', t.type === 'credit' ? 'text-emerald-600' : 'text-rose-600')}>
                    {t.type === 'credit' ? '+' : '-'}{formatFrenchCurrency(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
