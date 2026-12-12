'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import type { Invoice } from '@/types/invoice';
import { Lightbulb } from 'lucide-react';

interface InvoiceDetailProps {
  invoice: Invoice;
  onSend?: () => void;
  onPay?: () => void;
  onCancel?: () => void;
  onDownload?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info'> = {
  draft: 'default', sent: 'info', paid: 'success', cancelled: 'destructive', overdue: 'warning',
};

export function InvoiceDetail({
  invoice,
  onSend,
  onPay,
  onCancel,
  onDownload,
  onEdit,
  onDelete,
}: InvoiceDetailProps) {
  return (
    <div className="space-y-6">
      <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-foreground/80">
          Le statut guide la suite : un brouillon se modifie puis s’envoie, une facture envoyée se paie, une facture payée se télécharge.
        </p>
      </div>
      <Card className="rounded-2xl border-border shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">Facture {invoice.number}</CardTitle>
          <Badge variant={STATUS_VARIANTS[invoice.status] || 'default'} className="gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            {invoice.status}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Client</h3>
              <p className="font-medium text-foreground">{invoice.clientName}</p>
              <p className="text-sm text-muted-foreground">{invoice.clientEmail}</p>
              <p className="text-sm text-muted-foreground">{invoice.clientAddress}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Dates</h3>
              <p><time dateTime={invoice.issueDate}>{formatFrenchDate(invoice.issueDate)}</time></p>
              <p className="text-sm text-muted-foreground">
                Échéance: <time dateTime={invoice.dueDate}>{formatFrenchDate(invoice.dueDate)}</time>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm" role="table" aria-label="Lignes de facture">
              <thead className="bg-muted/70">
                <tr>
                  <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Description</th>
                  <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Qté</th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">P.U.</th>
                  <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">TVA %</th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">HT</th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">TVA</th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">TTC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {invoice.lines.map((line) => (
                  <tr key={line.id} className="transition-colors hover:bg-secondary/40">
                    <td className="px-3 py-2 text-foreground">{line.description}</td>
                    <td className="px-3 py-2 text-center tabular-nums text-muted-foreground">{line.quantity}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{formatFrenchCurrency(line.unitPrice)}</td>
                    <td className="px-3 py-2 text-center tabular-nums text-muted-foreground">{line.tvaRate}%</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{formatFrenchCurrency(line.totalHT)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{formatFrenchCurrency(line.totalTVA)}</td>
                    <td className="px-3 py-2 text-right font-medium tabular-nums text-foreground">{formatFrenchCurrency(line.totalTTC)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-border bg-muted/70">
                <tr>
                  <td colSpan={4}></td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-foreground">{formatFrenchCurrency(invoice.totalHT)}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-foreground">{formatFrenchCurrency(invoice.totalTVA)}</td>
                  <td className="px-3 py-3 text-right font-bold tabular-nums text-primary">{formatFrenchCurrency(invoice.totalTTC)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {(invoice.notes || invoice.terms) && (
            <div className="space-y-2">
              {invoice.notes && (
                <div>
                  <h4 className="text-sm font-medium text-foreground">Notes</h4>
                  <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <h4 className="text-sm font-medium text-foreground">Conditions</h4>
                  <p className="text-sm text-muted-foreground">{invoice.terms}</p>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            {invoice.status === 'draft' && (
              <>
                <Button onClick={onEdit}>Modifier</Button>
                <Button onClick={onSend}>Envoyer</Button>
              </>
            )}
            {invoice.status === 'sent' && (
              <>
                <Button onClick={onPay}>Payer</Button>
                <Button variant="outline" onClick={onDownload}>Télécharger PDF</Button>
              </>
            )}
            {invoice.status === 'paid' && (
              <Button variant="outline" onClick={onDownload}>Télécharger PDF</Button>
            )}
            {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
              <Button variant="destructive" onClick={onCancel}>Annuler</Button>
            )}
            <Button variant="ghost" onClick={onDelete} className="text-destructive hover:text-destructive">Supprimer</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
