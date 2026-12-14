"use client";

import Link from "next/link";
import { FileText, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatFrenchCurrency } from "@/lib/formatters";

interface InvoicesStatusListProps {
  data: { status: string; count: number; amount: number }[];
  isLoading?: boolean;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; dotColor: string; icon: typeof FileText }
> = {
  draft: {
    label: "Brouillon",
    color: "bg-muted text-muted-foreground",
    dotColor: "bg-[#C9973F]",
    icon: FileText,
  },
  sent: {
    label: "Envoyée",
    color: "bg-primary/10 text-primary",
    dotColor: "bg-primary",
    icon: FileText,
  },
  paid: {
    label: "Payée",
    color: "bg-emerald-50 text-emerald-700",
    dotColor: "bg-emerald-500",
    icon: FileText,
  },
  overdue: {
    label: "En retard",
    color: "bg-rose-50 text-rose-700",
    dotColor: "bg-rose-500",
    icon: FileText,
  },
  cancelled: {
    label: "Annulée",
    color: "bg-muted text-muted-foreground",
    dotColor: "bg-muted-foreground",
    icon: FileText,
  },
  partial: {
    label: "Partiellement payée",
    color: "bg-amber-50 text-amber-700",
    dotColor: "bg-amber-500",
    icon: FileText,
  },
};

function getStatusConfig(status: string) {
  const key = status.toLowerCase();
  return STATUS_CONFIG[key] || {
    label: status,
    color: "bg-muted text-muted-foreground",
    dotColor: "bg-muted-foreground",
    icon: FileText,
  };
}

export function InvoicesStatusList({ data, isLoading }: InvoicesStatusListProps) {
  const items = data ?? [];

  if (isLoading) {
    return (
      <Card className="rounded-2xl border-border shadow-sm animate-pulse">
        <CardHeader>
          <CardTitle className="text-foreground">Factures par statut</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-12 rounded bg-muted" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card className="rounded-2xl border-dashed border-border bg-muted/50 shadow-none">
        <CardHeader>
          <CardTitle className="text-foreground">Factures par statut</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3 px-6 py-10 text-center pt-0">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FileText className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">Aucune facture pour le moment.</p>
          <Link
            href="/invoices/new"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            Créer une facture
          </Link>
        </CardContent>
      </Card>
    );
  }

  const totalCount = items.reduce((sum, item) => sum + item.count, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-foreground">Factures par statut</CardTitle>
        <Link
          href="/invoices"
          className="text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
          aria-label="Voir toutes les factures"
        >
          Voir tout
          <ChevronRight className="h-3.5 w-3.5 inline" aria-hidden="true" />
        </Link>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <ul className="space-y-2" role="list" aria-label="Liste des statuts de factures">
          {items.map((item) => {
            const config = getStatusConfig(item.status);
            const StatusIcon = config.icon;
            return (
              <li key={item.status}>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-3 transition hover:bg-muted/50 hover:shadow-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                        config.color
                      )}
                    >
                      <StatusIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{config.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.count} facture{item.count > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-right">
                    <span
                      className="inline-flex h-2 w-2 rounded-full"
                      style={{ backgroundColor: config.dotColor.replace("bg-", "") }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-bold tabular-nums text-foreground">
                      {formatFrenchCurrency(item.amount)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="pt-2 border-t border-border flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">Total</span>
          <div className="flex items-center gap-4 text-right">
            <span className="text-sm font-bold tabular-nums text-foreground">
              {formatFrenchCurrency(totalAmount)}
            </span>
            <span className="text-xs text-muted-foreground">
              {totalCount} facture{totalCount > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default InvoicesStatusList;