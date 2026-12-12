'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import type { Invoice } from '@/types/invoice';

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
      <Card className="rounded-2xl border-slate-200/80 shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-semibold tracking-tight text-slate-900">Facture {invoice.number}</CardTitle>
          <Badge variant={STATUS_VARIANTS[invoice.status] || 'default'} className="gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            {invoice.status}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-medium text-slate-500">Client</h3>
              <p className="font-medium text-slate-900">{invoice.clientName}</p>
              <p className="text-sm text-slate-500">{invoice.clientEmail}</p>
              <p className="text-sm text-slate-500">{invoice.clientAddress}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-500">Dates</h3>
              <p><time dateTime={invoice.issueDate}>{formatFrenchDate(invoice.issueDate)}</time></p>
              <p className="text-sm text-slate-500">
                Échéance: <time dateTime={invoice.dueDate}>{formatFrenchDate(invoice.dueDate)}</time>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
            <table className="w-full text-sm" role="table" aria-label="Lignes de facture">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Description</th>
                  <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Qté</th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">P.U.</th>
                  <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">TVA %</th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">HT</th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">TVA</th>
                  <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">TTC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 bg-white">
                {invoice.lines.map((line) => (
                  <tr key={line.id} className="transition-colors hover:bg-indigo-50/40">
                    <td className="px-3 py-2 text-slate-900">{line.description}</td>
                    <td className="px-3 py-2 text-center tabular-nums text-slate-700">{line.quantity}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-slate-700">{formatFrenchCurrency(line.unitPrice)}</td>
                    <td className="px-3 py-2 text-center tabular-nums text-slate-700">{line.tvaRate}%</td>
                    <td className="px-3 py-2 text-right tabular-nums text-slate-700">{formatFrenchCurrency(line.totalHT)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-slate-700">{formatFrenchCurrency(line.totalTVA)}</td>
                    <td className="px-3 py-2 text-right font-medium tabular-nums text-slate-900">{formatFrenchCurrency(line.totalTTC)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200/80 bg-slate-50">
                <tr>
                  <td colSpan={4}></td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">{formatFrenchCurrency(invoice.totalHT)}</td>
                  <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">{formatFrenchCurrency(invoice.totalTVA)}</td>
                  <td className="px-3 py-3 text-right font-bold tabular-nums text-indigo-600">{formatFrenchCurrency(invoice.totalTTC)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {(invoice.notes || invoice.terms) && (
            <div className="space-y-2">
              {invoice.notes && (
                <div>
                  <h4 className="text-sm font-medium text-slate-900">Notes</h4>
                  <p className="text-sm text-slate-500">{invoice.notes}</p>
                </div>
              )}
              {invoice.terms && (
                <div>
                  <h4 className="text-sm font-medium text-slate-900">Conditions</h4>
                  <p className="text-sm text-slate-500">{invoice.terms}</p>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2 border-t border-slate-200/80 pt-4">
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
            <Button variant="ghost" onClick={onDelete} className="text-rose-600 hover:text-rose-700">Supprimer</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
