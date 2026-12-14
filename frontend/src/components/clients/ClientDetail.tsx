'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import type { ClientFull } from '@/services/clients.service';
import type { Invoice } from '@/types/invoice';
import type { Transaction } from '@/types/transaction';
import { Lightbulb } from 'lucide-react';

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
    .reduce((s, i) => s + Number(i.totalTTC ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-foreground/80">
          Coordonnées, solde et historique du client : les factures payées et les transactions récentes se résument ci-dessous.
        </p>
      </div>
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">{client.name}</CardTitle>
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
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium text-foreground">{client.email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Téléphone</p>
              <p className="font-medium text-foreground">{client.phone || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">N° TVA</p>
              <p className="font-medium text-foreground">{client.vatNumber || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">SIRET</p>
              <p className="font-medium text-foreground">{client.siret || '-'}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-muted-foreground">Adresse</p>
            <p className="text-foreground">{client.address}{client.city ? `, ${client.city}` : ''}{client.postalCode ? ` ${client.postalCode}` : ''}{client.country ? `, ${client.country}` : ''}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Solde</CardTitle></CardHeader>
          <CardContent>
            <p className={cn('text-3xl font-bold tabular-nums', Number(client.balance ?? 0) >= 0 ? 'text-success' : 'text-destructive')}>
              {formatFrenchCurrency(Number(client.balance ?? 0))}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Factures</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tabular-nums text-foreground">{safeInvoices.length}</p>
            {safeInvoices.length === 0 && (
              <p className="mt-1 text-sm text-muted-foreground">Aucune facture pour ce client pour le moment : elles apparaîtront ici dès qu’une facture lui sera émise.</p>
            )}
            <p className="text-sm tabular-nums text-muted-foreground">{formatFrenchCurrency(totalPaid)} payés</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Transactions</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tabular-nums text-foreground">{safeTransactions.length}</p>
            {safeTransactions.length === 0 && (
              <p className="mt-1 text-sm text-muted-foreground">Aucune transaction liée à ce client pour le moment.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {safeInvoices.length > 0 && (
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Factures</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm" role="table" aria-label="Factures du client">
                <thead className="bg-muted/70">
                  <tr>
                    <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">N°</th>
                    <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Statut</th>
                    <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Montant</th>
                    <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {safeInvoices.map((inv) => (
                    <tr key={inv.id} className="transition-colors hover:bg-secondary/40">
                      <td className="px-3 py-2 font-medium text-foreground">{inv.number}</td>
                      <td className="px-3 py-2">
                        <Badge className="gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-foreground">{formatFrenchCurrency(inv.totalTTC)}</td>
                      <td className="px-3 py-2 text-muted-foreground">{formatFrenchDate(inv.issueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {safeTransactions.length > 0 && (
        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader><CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Transactions récentes</CardTitle></CardHeader>
          <CardContent>
            <ul className="divide-y divide-border" aria-label="Transactions">
              {safeTransactions.slice(0, 10).map((t) => (
                <li key={t.id} className="flex items-center justify-between py-2.5">
                  <span className="text-foreground">{t.label}</span>
                  <span className={cn('font-medium tabular-nums', t.type === 'credit' ? 'text-success' : 'text-destructive')}>
                    {t.type === 'credit' ? '+' : '-'}{formatFrenchCurrency(Number(t.amount ?? 0))}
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
