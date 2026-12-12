'use client';

import { useState, useMemo, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import { FileText } from 'lucide-react';
import type { Invoice } from '@/types/invoice';

interface InvoiceTableProps {
  invoices: Invoice[];
  isLoading?: boolean;
  onView: (invoice: Invoice) => void;
  onSelectionChange?: (selectedIds: string[]) => void;
}

const STATUS_COLORS: Record<Invoice['status'], string> = {
  draft: 'bg-slate-100 text-slate-700',
  sent: 'bg-indigo-100 text-indigo-800',
  viewed: 'bg-violet-100 text-violet-800',
  partial: 'bg-amber-100 text-amber-800',
  partially_paid: 'bg-amber-100 text-amber-800',
  paid: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-rose-100 text-rose-800',
  overdue: 'bg-rose-100 text-rose-800',
  void: 'bg-slate-100 text-slate-700',
  refunded: 'bg-slate-100 text-slate-700',
};

const STATUS_LABELS: Record<Invoice['status'], string> = {
  draft: 'Brouillon',
  sent: 'Envoyée',
  viewed: 'Consultée',
  partial: 'Partiellement payée',
  partially_paid: 'Partiellement payée',
  paid: 'Payée',
  cancelled: 'Annulée',
  overdue: 'En retard',
  void: 'Annulée',
  refunded: 'Remboursée',
};

export function InvoiceTable({
  invoices,
  isLoading,
  onView,
  onSelectionChange,
}: InvoiceTableProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const allSelected = useMemo(() => {
    return invoices.length > 0 && invoices.every((inv) => selectedIds.has(inv.id));
  }, [invoices, selectedIds]);

  const someSelected = useMemo(() => {
    return invoices.some((inv) => selectedIds.has(inv.id)) && !allSelected;
  }, [invoices, selectedIds, allSelected]);

  const toggleAll = useCallback(() => {
    if (allSelected) {
      setSelectedIds(new Set());
      onSelectionChange?.([]);
    } else {
      const ids = new Set(invoices.map((inv) => inv.id));
      setSelectedIds(ids);
      onSelectionChange?.(Array.from(ids));
    }
  }, [allSelected, invoices, onSelectionChange]);

  const toggleRow = useCallback(
    (id: string) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        onSelectionChange?.(Array.from(next));
        return next;
      });
    },
    [onSelectionChange]
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-soft">
      <table className="w-full text-sm" role="table" aria-label="Factures">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 w-10" scope="col">
              <input
                type="checkbox"
                role="checkbox"
                aria-label="Tout sélectionner"
                className="h-4 w-4 cursor-pointer accent-indigo-600"
                checked={allSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someSelected;
                }}
                onChange={toggleAll}
              />
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">
              Numéro
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">
              Client
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">
              Date
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">
              Échéance
            </th>
            <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">
              Total
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">
              Statut
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80 bg-white">
          {isLoading ? (
            <tr>
              <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                Chargement...
              </td>
            </tr>
          ) : invoices.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                <div className="flex flex-col items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p>Aucune facture trouvée</p>
                </div>
              </td>
            </tr>
          ) : (
            invoices.map((invoice) => {
              const isSelected = selectedIds.has(invoice.id);
              return (
                <tr
                  key={invoice.id}
                  className={cn(
                    'cursor-pointer transition-colors',
                    isSelected ? 'bg-indigo-50/60' : 'hover:bg-indigo-50/40'
                  )}
                  onClick={() => onView(invoice)}
                  tabIndex={0}
                  role="button"
                  aria-selected={isSelected}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onView(invoice);
                  }}
                >
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      role="checkbox"
                      aria-label={`Sélectionner ${invoice.number}`}
                      className="h-4 w-4 cursor-pointer accent-indigo-600"
                      checked={isSelected}
                      onChange={() => toggleRow(invoice.id)}
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{invoice.number}</td>
                  <td className="px-4 py-3 text-slate-700">{invoice.clientName}</td>
                  <td className="px-4 py-3 text-slate-600">
                    <time dateTime={invoice.date}>
                      {formatFrenchDate(invoice.date)}
                    </time>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <time dateTime={invoice.dueDate}>
                      {formatFrenchDate(invoice.dueDate)}
                    </time>
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                    {formatFrenchCurrency(invoice.total)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="default"
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                        STATUS_COLORS[invoice.status]
                      )}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      {STATUS_LABELS[invoice.status]}
                    </Badge>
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