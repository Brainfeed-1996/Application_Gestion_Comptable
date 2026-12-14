"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getTransactions } from "@/services/transactions.service";
import { useOrganization } from "@/hooks/use-organization";
import { Button } from "@/components/ui/button";

interface TxPrintRow {
  amount?: number | string;
  date?: string;
  transaction_date?: string;
  label?: string;
  description?: string;
  accountName?: string;
  account_name?: string;
  accountId?: string;
  account_id?: string;
  type?: string;
}

function toNumber(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatMoney(v: unknown): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(toNumber(v));
}

function formatDateFr(v?: string): string {
  if (!v) return "—";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return v;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export default function TransactionsPrintPage() {
  const { data: organization } = useOrganization();
  const orgName =
    organization &&
    typeof organization.name === "string" &&
    organization.name.trim() !== ""
      ? organization.name
      : "Application Comptable";
  const [items, setItems] = useState<TxPrintRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getTransactions({ page: 1, limit: 100 })
      .then((r) => {
        if (cancelled) return;
        const rows: TxPrintRow[] = Array.isArray(r?.items)
          ? (r.items as unknown as TxPrintRow[])
          : [];
        setItems(rows);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-neutral-600">
        Chargement des transactions…
      </div>
    );
  }

  const total = items.reduce((s, t) => s + toNumber(t.amount), 0);
  const generatedAt = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen bg-neutral-200 py-6 print:bg-white print:py-0">
      <style>{`@page{size:A4;margin:12mm}@media print{body{background:#fff!important}.no-print{display:none!important}.tx-print-sheet{box-shadow:none!important;max-width:none!important;width:100%!important;padding:0!important;margin:0!important}}`}</style>

      <div className="no-print mx-auto mb-4 flex w-full max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <Link
          href="/transactions"
          className="text-sm font-medium text-neutral-700 underline-offset-4 hover:underline"
        >
          ← Retour aux transactions
        </Link>
        <Button type="button" size="sm" onClick={() => window.print()}>
          Imprimer / Enregistrer en PDF
        </Button>
      </div>

      <div className="px-4 print:px-0">
        <article
          className="tx-print-sheet mx-auto w-full max-w-[210mm] bg-white p-6 text-neutral-900 shadow-lg sm:p-10 print:shadow-none"
          style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
        >
          <div className="border-t-4 border-neutral-900 pt-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  {orgName}
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
                  Transactions
                </h1>
              </div>
              <p className="text-sm text-neutral-600">
                Généré le {generatedAt}
              </p>
            </div>

            {error ? (
              <p className="mt-6 text-sm text-neutral-700" role="alert">
                Transactions introuvables ou impossibles à charger.
              </p>
            ) : items.length === 0 ? (
              <p className="mt-6 text-sm text-neutral-700">
                Aucune transaction à afficher.
              </p>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-neutral-900 text-left text-white">
                      <th scope="col" className="px-3 py-2.5 font-semibold">
                        Date
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">
                        Libellé
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">
                        Compte
                      </th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                        Montant
                      </th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">
                        Sens
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((t, i) => (
                      <tr
                        key={`${t.label ?? t.description ?? "tx"}-${i}`}
                        className="border-b border-neutral-200"
                      >
                        <td className="whitespace-nowrap px-3 py-2.5">
                          {formatDateFr(t.date ?? t.transaction_date)}
                        </td>
                        <td className="px-3 py-2.5">
                          {t.label ?? t.description ?? "—"}
                        </td>
                        <td className="px-3 py-2.5">
                          {t.accountName ??
                            t.account_name ??
                            t.accountId ??
                            t.account_id ??
                            "—"}
                        </td>
                        <td className="px-3 py-2.5 text-right font-medium">
                          {formatMoney(t.amount)}
                        </td>
                        <td className="px-3 py-2.5">{t.type ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <div className="w-full max-w-sm border border-neutral-300 text-sm">
                <div className="flex items-baseline justify-between gap-4 px-4 py-2.5">
                  <span className="text-neutral-600">Lignes affichées</span>
                  <span className="font-medium">{items.length}</span>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-neutral-300 bg-neutral-100 px-4 py-3">
                  <span className="font-bold">Total de la page</span>
                  <span className="text-lg font-extrabold">{formatMoney(total)}</span>
                </div>
              </div>
            </div>

            <footer className="mt-10 border-t border-neutral-200 pt-3 text-xs text-neutral-500">
              <p>Liste générée par Application Comptable — montants en EUR.</p>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}
