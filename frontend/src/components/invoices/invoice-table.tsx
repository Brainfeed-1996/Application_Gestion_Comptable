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
  draft: 'bg-muted text-foreground',
  sent: 'bg-secondary text-secondary-foreground',
  viewed: 'bg-secondary text-secondary-foreground',
  partial: 'bg-warning/15 text-warning',
  partially_paid: 'bg-warning/15 text-warning',
  paid: 'bg-success/15 text-success',
  cancelled: 'bg-destructive/10 text-destructive',
  overdue: 'bg-destructive/10 text-destructive',
  void: 'bg-muted text-foreground',
  refunded: 'bg-muted text-foreground',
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
    <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
      <table className="w-full text-sm" role="table" aria-label="Factures">
        <thead className="bg-muted/70">
          <tr>
            <th className="px-4 py-3 w-10" scope="col">
              <input
                type="checkbox"
                role="checkbox"
                aria-label="Tout sélectionner"
                className="h-4 w-4 cursor-pointer accent-primary"
                checked={allSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someSelected;
                }}
                onChange={toggleAll}
              />
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">
              Numéro
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">
              Client
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">
              Date
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">
              Échéance
            </th>
            <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">
              Total
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">
              Statut
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-card">
          {isLoading ? (
            <tr>
              <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                Chargement...
              </td>
            </tr>
          ) : invoices.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                <div className="flex flex-col items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="font-medium text-foreground">Aucune facture trouvée</p>
                  <p className="max-w-sm text-sm text-muted-foreground">Créez-en une depuis la page Factures, ou modifiez vos filtres, pour la retrouver ici.</p>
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
                    isSelected ? 'bg-secondary/60' : 'hover:bg-secondary/40'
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
                      className="h-4 w-4 cursor-pointer accent-primary"
                      checked={isSelected}
                      onChange={() => toggleRow(invoice.id)}
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">{invoice.number}</td>
                  <td className="px-4 py-3 text-foreground">{invoice.clientName}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <time dateTime={invoice.date}>
                      {formatFrenchDate(invoice.date)}
                    </time>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    <time dateTime={invoice.dueDate}>
                      {formatFrenchDate(invoice.dueDate)}
                    </time>
                  </td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-foreground">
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