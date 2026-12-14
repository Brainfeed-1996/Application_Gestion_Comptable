"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getTransactions } from "@/services/transactions.service";
import { Button } from "@/components/ui/button";

interface TxPrintRow {
  amount?: number;
  date?: string;
  transaction_date?: string;
  label?: string;
  description?: string;
  accountName?: string;
  account_name?: string;
  accountId?: string;
  type?: string;
}

export default function TransactionsPrintPage() {
  const router = useRouter();
  const [items, setItems] = useState<TxPrintRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTransactions({ page: 1, limit: 100 }).then((r) => { setItems(Array.isArray(r.items) ? (r.items as unknown as TxPrintRow[]) : []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;

  const total = items.reduce((s, t) => s + (Number(t.amount) || 0), 0);

  return (
    <>
      <style>{`@page{size:A4;margin:15mm}@media print{.no-print{display:none!important}}`}</style>
      <div className="min-h-screen bg-gray-100">
        <div className="no-print p-4 flex gap-3 justify-end">
          <Button variant="outline" size="sm" onClick={() => router.push('/transactions')}>Retour</Button>
          <Button size="sm" onClick={() => window.print()}>Imprimer / PDF</Button>
        </div>
        <div className="mx-auto max-w-4xl bg-white p-8 shadow print:shadow-none">
          <h1 className="text-2xl font-bold">TRANSACTIONS</h1>
          <table className="w-full mt-4 border text-sm">
            <thead><tr><th>Date</th><th>Libellé</th><th>Compte</th><th>Montant</th><th>Sens</th></tr></thead>
            <tbody>
              {items.map((t, i) => (
                <tr key={i}>
                  <td>{t.date ?? t.transaction_date ?? "-"}</td>
                  <td>{t.label ?? t.description ?? "-"}</td>
                  <td>{t.accountName ?? t.account_name ?? t.accountId ?? "-"}</td>
                  <td>{t.amount}</td>
                  <td>{t.type ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 font-bold">Total page : {total}</p>
        </div>
      </div>
    </>
  );
}
