'use client';

import { useState } from 'react';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import { CreditCard, Download, Eye, FileText, Plus, Send, X } from 'lucide-react';
import type { Invoice, InvoiceStatus } from '@/types/invoice';

interface InvoicesTableProps {
  invoices: Invoice[];
  isLoading?: boolean;
  onCreate?: () => void;
  onView?: (inv: Invoice) => void;
  onSend?: (id: string) => void;
  onPay?: (id: string) => void;
  onDownload?: (id: string) => void;
  onCancel?: (id: string) => void;
}

const STATUS_VARIANTS: Record<InvoiceStatus, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info'> = {
  draft: 'default',
  sent: 'info',
  viewed: 'info',
  partial: 'warning',
  partially_paid: 'warning',
  paid: 'success',
  cancelled: 'destructive',
  overdue: 'warning',
  void: 'secondary',
  refunded: 'secondary',
};

export function InvoicesTable({
  invoices,
  isLoading,
  onCreate,
  onView,
  onSend,
  onPay,
  onDownload,
  onCancel,
}: InvoicesTableProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered =
    statusFilter === 'all'
      ? invoices
      : invoices.filter((i) => i.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
        <Select value={statusFilter} onValueChange={setStatusFilter} aria-label="Filtrer par statut">
          <option value="all">Tous statuts</option>
          <option value="draft">Brouillon</option>
          <option value="sent">Envoyée</option>
          <option value="paid">Payée</option>
          <option value="cancelled">Annulée</option>
          <option value="overdue">En retard</option>
        </Select>
        <Button onClick={onCreate}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Nouvelle facture
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
        <table className="w-full text-sm" role="table" aria-label="Factures">
          <thead className="bg-muted/70">
            <tr>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Numéro</th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Client</th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Statut</th>
              <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Montant</th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Date</th>
              <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-card">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Chargement...</td></tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  <div className="flex flex-col items-center gap-3 py-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="font-medium text-foreground">Aucune facture</p>
                    <p className="max-w-sm text-sm text-muted-foreground">Créez votre première facture pour suivre son statut, du brouillon au paiement.</p>
                    {onCreate && (
                      <Button onClick={onCreate}>
                        <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                        Nouvelle facture
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((inv) => (
                <tr key={inv.id} className="transition-colors hover:bg-secondary/40">
                  <td className="px-4 py-3 font-medium text-foreground">{inv.number}</td>
                  <td className="px-4 py-3 text-foreground">{inv.clientName}</td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANTS[inv.status]} className="gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      {inv.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-foreground">{formatFrenchCurrency(inv.totalTTC)}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <time dateTime={inv.issueDate}>{formatFrenchDate(inv.issueDate)}</time>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <Button variant="ghost" size="sm" onClick={() => onView?.(inv)} aria-label={`Voir ${inv.number}`}><Eye className="h-4 w-4" aria-hidden="true" /></Button>
                      {inv.status === 'draft' && (
                        <Button variant="ghost" size="sm" onClick={() => onSend?.(inv.id)} aria-label={`Envoyer ${inv.number}`}><Send className="h-4 w-4" aria-hidden="true" /></Button>
                      )}
                      {inv.status === 'sent' && (
                        <Button variant="ghost" size="sm" onClick={() => onPay?.(inv.id)} aria-label={`Payer ${inv.number}`}><CreditCard className="h-4 w-4" aria-hidden="true" /></Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => onDownload?.(inv.id)} aria-label={`Télécharger ${inv.number}`}><Download className="h-4 w-4" aria-hidden="true" /></Button>
                      {inv.status !== 'paid' && inv.status !== 'cancelled' && (
                        <Button variant="ghost" size="sm" onClick={() => onCancel?.(inv.id)} aria-label={`Annuler ${inv.number}`} className="text-destructive hover:text-destructive"><X className="h-4 w-4" aria-hidden="true" /></Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
