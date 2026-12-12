"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useTransactions } from "@/hooks/use-transactions";
import type { Transaction } from "@/types/transaction";
import { exportToCSV } from "@/lib/utils/export";
import type { ExportRow } from "@/lib/utils/export";
import { TransactionForm, type TransactionFormData } from "@/components/transactions/transaction-form";
import { Button } from "@/components/ui/button";
import { Select as UISelect } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Receipt } from "lucide-react";

export default function TransactionsPage() {
  const { fetchAll, create, isLoading, error } = useTransactions();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterAccount, setFilterAccount] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  const categoryOptions = useMemo(() => {
    const cats = new Set<string>();
    transactions.forEach((t) => {
      if (t.categoryName) cats.add(t.categoryName);
    });
    return Array.from(cats).sort();
  }, [transactions]);

  const handleSearch = useCallback(async () => {
    const result = await fetchAll({
      search: search || undefined,
      type: filterType || undefined,
      categoryId: filterCategory || undefined,
      accountId: filterAccount || undefined,
      page: 1,
      limit: 50,
    });
    if (result) {
      setTransactions(result.items);
    }
  }, [fetchAll, search, filterType, filterCategory, filterAccount]);

  const handleQuickAddSubmit = useCallback(
    async (data: TransactionFormData) => {
      const result = await create({
        date: data.date,
        transactionDate: data.date,
        label: data.label,
        amount: data.amount,
        direction: data.type,
        categoryId: data.category || "",
        accountId: data.account,
        counterparty: data.counterparty || "",
        reference: data.reference || "",
        description: data.description || "",
        currency: "EUR",
      });
      if (result) {
        setShowQuickAdd(false);
        handleSearch();
      }
    },
    [create, handleSearch]
  );

  const handleExportCSV = useCallback(() => {
    const rows: ExportRow[] = transactions.map((t) => ({
      Date: t.date,
      Libellé: t.label,
      Montant: t.amount,
      Type: t.direction,
      Catégorie: t.categoryName || "",
      Compte: t.accountName || "",
      Référence: t.reference || "",
    }));
    exportToCSV(rows, `transactions_${new Date().toISOString().split("T")[0]}`);
  }, [transactions]);

  const formatAmount = (amount: number, direction: "debit" | "credit") => {
    const sign = direction === "debit" ? "-" : "+";
    return `${sign} ${amount.toLocaleString("fr-FR", {
      style: "currency",
      currency: "EUR",
    })}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-slate-900">Transactions</h1>
            <p className="text-sm text-slate-500 mt-1">
              Gérez vos transactions comptables
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setShowQuickAdd((v) => !v)}
            >
              {showQuickAdd ? "Masquer l'ajout rapide" : "Ajout rapide"}
            </Button>
            <Link
              href="/transactions/new"
              className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Ajouter une transaction
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm text-rose-600">
            Erreur lors du chargement des transactions
          </div>
        )}

        {showQuickAdd && (
          <Card className="rounded-2xl border-slate-200/80 shadow-soft">
            <CardContent className="pt-6">
              <TransactionForm
                onSubmit={handleQuickAddSubmit}
                onCancel={() => setShowQuickAdd(false)}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>
        )}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Recherche
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par libellé..."
                className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Type
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
              >
                <option value="">Tous</option>
                <option value="debit">Débit</option>
                <option value="credit">Crédit</option>
              </select>
            </div>
            <div>
              <Label className="mb-1.5 block text-sm font-medium text-slate-700">
                Catégorie
              </Label>
              <UISelect
                value={filterCategory}
                onValueChange={setFilterCategory}
                className="min-w-[160px]"
              >
                <option value="">Toutes</option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </UISelect>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Compte
              </label>
              <input
                type="text"
                value={filterAccount}
                onChange={(e) => setFilterAccount(e.target.value)}
                placeholder="ID compte"
                className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={handleSearch}
                disabled={isLoading}
                className="inline-flex items-center rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                {isLoading ? "Chargement..." : "Filtrer"}
              </button>
              <Button
                variant="outline"
                onClick={handleExportCSV}
                disabled={transactions.length === 0}
              >
                Export CSV
              </Button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-soft">
          <table className="min-w-full divide-y divide-slate-200/80">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Libellé
                </th>
                <th className="px-6 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Catégorie
                </th>
                <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                  Compte
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200/80">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-slate-500">
                    Chargement...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-3 py-8">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                        <Receipt className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p>Aucune transaction trouvée</p>
                      <Link
                        href="/transactions/new"
                        className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                      >
                        Ajouter une transaction
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id} className="transition-colors hover:bg-indigo-50/40">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                      {new Date(transaction.date ?? transaction.transactionDate ?? "").toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                      {transaction.label}
                    </td>
                    <td
                      className={`px-6 py-4 whitespace-nowrap text-right text-sm font-medium tabular-nums ${
                        transaction.direction === "credit" ? "text-emerald-600" : "text-rose-600"
                      }`}
                    >
                      {formatAmount(transaction.amount, transaction.direction)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {transaction.categoryName || "-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                      {transaction.accountName || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
