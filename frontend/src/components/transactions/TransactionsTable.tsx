'use client';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import { Pencil, RefreshCw, Receipt, Trash2 } from 'lucide-react';
import type { Transaction, TransactionType } from '@/types/transaction';

interface TransactionsTableProps {
  transactions: Transaction[];
  isLoading?: boolean;
  onEdit?: (t: Transaction) => void;
  onDelete?: (id: string) => void;
  onReconcile?: (id: string) => void;
}

const TYPE_LABELS: Record<TransactionType, string> = {
  debit: 'Dépense',
  credit: 'Recette',
};

const STATUS_LABELS: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' }> = {
  pending: { label: 'En attente', variant: 'warning' },
  validated: { label: 'Validé', variant: 'success' },
  reconciled: { label: 'Réconcilié', variant: 'default' },
  cancelled: { label: 'Annulé', variant: 'destructive' },
};

export function TransactionsTable({
  transactions,
  isLoading,
  onEdit,
  onDelete,
  onReconcile,
}: TransactionsTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-soft">
      <table className="w-full text-sm" role="table" aria-label="Transactions">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Date</th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Libellé</th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Type</th>
            <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Montant</th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Statut</th>
            <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80 bg-white">
          {isLoading ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                Chargement...
              </td>
            </tr>
          ) : transactions.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                <div className="flex flex-col items-center gap-3 py-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <Receipt className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p>Aucune transaction</p>
                </div>
              </td>
            </tr>
          ) : (
            transactions.map((t) => {
              const status = STATUS_LABELS[t.status] || STATUS_LABELS.pending;
              return (
                <tr key={t.id} className="transition-colors hover:bg-indigo-50/40">
                  <td className="px-4 py-3 text-slate-600">
                    <time dateTime={t.date ?? t.transactionDate}>{formatFrenchDate(t.date ?? t.transactionDate)}</time>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{t.label}</td>
                  <td className="px-4 py-3">
                    <Badge variant={t.type === 'credit' ? 'success' : 'destructive'} className="gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      {TYPE_LABELS[t.type ?? t.direction]}
                    </Badge>
                  </td>
                  <td
                    className={cn('px-4 py-3 text-right font-medium tabular-nums', t.type === 'credit' ? 'text-emerald-600' : 'text-rose-600')}
                  >
                    {t.type === 'credit' ? '+' : '-'}{formatFrenchCurrency(t.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={status.variant} className="gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      {status.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex gap-1 justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit?.(t)}
                        aria-label={`Modifier ${t.label}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onReconcile?.(t.id)}
                        aria-label={`Réconcilier ${t.label}`}
                      >
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete?.(t.id)}
                        aria-label={`Supprimer ${t.label}`}
                        className="text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
