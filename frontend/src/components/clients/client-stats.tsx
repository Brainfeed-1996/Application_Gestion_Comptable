"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { formatFrenchCurrency, formatFrenchDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface ClientStatsData {
  client_id?: string;
  client_name?: string;
  invoices_count: number | string;
  total_ht?: number | string;
  total_ttc: number | string;
  paid_amount: number | string;
  outstanding_amount: number | string;
  overdue_count: number | string;
  overdue_amount: number | string;
  average_payment_days: number | string | null;
  last_invoice_date: string | null;
}

interface ClientStatsProps {
  clientId: string;
}

function toSafeNumber(value: number | string | null | undefined): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function toNullableNumber(
  value: number | string | null | undefined,
): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

interface StatTile {
  label: string;
  value: string;
  detail?: string;
  valueClassName?: string;
}

export function ClientStats({ clientId }: ClientStatsProps) {
  const [stats, setStats] = useState<ClientStatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!clientId) {
      setHasError(true);
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setHasError(false);
    apiClient
      .get<ClientStatsData>(`/clients/${clientId}/stats`)
      .then((res) => {
        if (cancelled) return;
        if (res.data) {
          setStats(res.data);
        } else {
          setHasError(true);
        }
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (isLoading) {
    return (
      <section
        aria-label="Statistiques client"
        aria-busy="true"
        className="rounded-2xl border border-border bg-card p-6 shadow-soft"
      >
        <div className="mb-4 h-6 w-44 animate-pulse rounded bg-muted" aria-hidden="true" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 7 }).map((_, index) => (
            <div key={index} aria-hidden="true">
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-6 w-28 animate-pulse rounded bg-muted" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (hasError || !stats) {
    return (
      <div className="rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-soft">
        Statistiques client indisponibles pour le moment.
      </div>
    );
  }

  const totalTtc = toSafeNumber(stats.total_ttc);
  const paidAmount = toSafeNumber(stats.paid_amount);
  const outstandingAmount = toSafeNumber(stats.outstanding_amount);
  const overdueAmount = toSafeNumber(stats.overdue_amount);
  const overdueCount = Math.round(toSafeNumber(stats.overdue_count));
  const invoicesCount = Math.round(toSafeNumber(stats.invoices_count));
  const averagePaymentDays = toNullableNumber(stats.average_payment_days);

  const tiles: StatTile[] = [
    {
      label: "CA total TTC",
      value: formatFrenchCurrency(totalTtc),
    },
    {
      label: "Encaissé",
      value: formatFrenchCurrency(paidAmount),
    },
    {
      label: "Encours ouvert",
      value: formatFrenchCurrency(outstandingAmount),
      valueClassName:
        outstandingAmount > 0 ? "text-amber-600 dark:text-amber-400" : undefined,
    },
    {
      label: "Impayés échus",
      value: formatFrenchCurrency(overdueAmount),
      detail: `${overdueCount} facture${overdueCount !== 1 ? "s" : ""}`,
      valueClassName:
        overdueAmount > 0 || overdueCount > 0 ? "text-destructive" : undefined,
    },
    {
      label: "Factures",
      value: String(invoicesCount),
    },
    {
      label: "Délai moyen de paiement",
      value:
        averagePaymentDays === null
          ? "—"
          : `${Math.round(averagePaymentDays)} j`,
    },
    {
      label: "Dernière facture",
      value: stats.last_invoice_date
        ? formatFrenchDate(stats.last_invoice_date)
        : "—",
    },
  ];

  return (
    <section
      aria-label="Statistiques client"
      className="rounded-2xl border border-border bg-card p-6 shadow-soft"
    >
      <h2 className="font-display text-lg font-semibold tracking-tight text-foreground mb-4">
        Statistiques client
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label}>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {tile.label}
            </p>
            <p
              className={cn(
                "mt-1 text-lg font-semibold tabular-nums text-foreground",
                tile.valueClassName,
              )}
            >
              {tile.value}
            </p>
            {tile.detail && (
              <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                {tile.detail}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
