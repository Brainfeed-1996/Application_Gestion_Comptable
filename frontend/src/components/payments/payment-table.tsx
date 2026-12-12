'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import { CreditCard } from 'lucide-react';
import type { Payment, PaymentMethod, PaymentStatus } from '@/types/payment';
import type { Invoice } from '@/types/invoice';

interface PaymentTableProps {
  payments: Payment[];
  invoices?: Invoice[];
  isLoading?: boolean;
  onEdit?: (payment: Payment) => void;
  onDelete?: (id: string) => void;
}

const METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Espèces',
  card: 'Carte bancaire',
  transfer: 'Virement',
  cheque: 'Chèque',
  check: 'Chèque',
};

const STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'En attente',
  completed: 'Complété',
  failed: 'Échoué',
  refunded: 'Remboursé',
};

const STATUS_COLORS: Record<PaymentStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  completed: 'bg-emerald-100 text-emerald-800',
  failed: 'bg-rose-100 text-rose-800',
  refunded: 'bg-indigo-100 text-indigo-800',
};

export function PaymentTable({
  payments,
  invoices = [],
  isLoading,
  onEdit,
  onDelete,
}: PaymentTableProps) {
  const getInvoiceNumber = (invoiceId: string): string => {
    const inv = invoices.find((i) => i.id === invoiceId);
    return inv?.invoice_number || invoiceId.slice(0, 8);
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-soft">
      <table className="w-full text-sm" role="table" aria-label="Paiements">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Date</th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Facture</th>
            <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Montant</th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Mode</th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Statut</th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Référence</th>
            <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80 bg-white">
          {isLoading ? (
            <tr>
              <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                Chargement...
              </td>
            </tr>
          ) : payments.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                <div className="flex flex-col items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <CreditCard className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p>Aucun paiement trouvé</p>
                </div>
              </td>
            </tr>
          ) : (
            payments.map((payment) => (
              <tr key={payment.id} className="transition-colors hover:bg-indigo-50/40">
                <td className="px-4 py-3 text-slate-600">
                  <time dateTime={payment.payment_date}>
                    {formatFrenchDate(payment.payment_date)}
                  </time>
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {getInvoiceNumber(payment.invoice_id)}
                </td>
                <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                  {formatFrenchCurrency(payment.amount)}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {METHOD_LABELS[payment.method]}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                      STATUS_COLORS[payment.status]
                    )}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    {STATUS_LABELS[payment.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {payment.reference || '-'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(payment)}
                        aria-label={`Modifier ${payment.id}`}
                      >
                        Modifier
                      </Button>
                    )}
                    {onDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:text-rose-700"
                        onClick={() => onDelete(payment.id)}
                        aria-label={`Supprimer ${payment.id}`}
                      >
                        Supprimer
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}