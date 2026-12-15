"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";
import { useTransactions } from "@/hooks/use-transactions";
import type { Transaction } from "@/types/transaction";
import { exportToCSV } from "@/lib/utils/export";
import type { ExportRow } from "@/lib/utils/export";
import { TransactionForm, type TransactionFormData } from "@/components/transactions/transaction-form";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Select as UISelect } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, Receipt } from "lucide-react";
import TransactionsKpiStrip from "@/components/analytics/transactions-kpi-strip";
import CategoryDonuts from "@/components/analytics/category-donuts";
import CashflowChart from "@/components/analytics/cashflow-chart";
import {
  aggregateByCategory,
  aggregateByMonth,
  getStatsByCategory,
  getStatsByMonth,
  getStatsOverview,
  type CategoryStat,
  type MonthStat,
  type StatsOverview,
} from "@/components/analytics/stats-api";
import { formatCurrency, formatDateFr, safeNumber } from "@/lib/utils/charts";

export default function TransactionsPage() {
  const { fetchAll, create, isLoading, error } = useTransactions();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterAccount, setFilterAccount] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [statsOverview, setStatsOverview] = useState<StatsOverview | null>(null);
  const [statsByCategory, setStatsByCategory] = useState<CategoryStat[] | null>(null);
  const [statsByMonth, setStatsByMonth] = useState<MonthStat[] | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const refreshStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const [overview, byCategory, byMonth] = await Promise.all([
        getStatsOverview(),
        getStatsByCategory(),
        getStatsByMonth(12),
      ]);
      setStatsOverview(overview);
      setStatsByCategory(byCategory);
      setStatsByMonth(byMonth);
    } catch {
      setStatsOverview(null);
      setStatsByCategory(null);
      setStatsByMonth(null);
      toast.error("Erreur lors du chargement des statistiques");
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStats();
  }, [refreshStats]);

  const categoriesData = useMemo<CategoryStat[]>(
    () => statsByCategory ?? aggregateByCategory(transactions),
    [statsByCategory, transactions],
  );
  const monthsData = useMemo<MonthStat[]>(
    () => statsByMonth ?? aggregateByMonth(transactions, 12),
    [statsByMonth, transactions],
  );

  const footerTotals = useMemo(() => {
    let credit = 0;
    let debit = 0;
    for (const t of transactions) {
      const amount = Math.abs(safeNumber(t.amount));
      if ((t.direction ?? t.type) === "credit") credit += amount;
      else debit += amount;
    }
    return { credit, debit, net: credit - debit };
  }, [transactions]);

  const categoryOptions = useMemo<{ value: string; label: string }[]>(() => {
    const seen = new Set<string>();
    const pairs: { value: string; label: string }[] = [];
    transactions.forEach((t) => {
      const id = t.categoryId || "";
      if (!id || seen.has(id)) return;
      seen.add(id);
      pairs.push({
        value: id,
        label: t.categoryName || (id ? `…${id.slice(-4)}` : "Sans catégorie"),
      });
    });
    return pairs.sort((a, b) => a.label.localeCompare(b.label));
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

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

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
        void refreshStats();
        toast.success("Transaction créée");
      } else {
        toast.error("Échec de la création de la transaction");
      }
    },
    [create, handleSearch, refreshStats]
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
    return `${sign} ${formatCurrency(Math.abs(safeNumber(amount)))}`;
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Transactions</h1>
            <p className="text-sm text-muted-foreground mt-1">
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
              className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              Ajouter une transaction
            </Link>
          </div>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Toutes vos recettes et dépenses au même endroit, filtrables par type, catégorie ou compte. Premier geste : cliquez sur « Filtrer » pour charger vos transactions, puis exportez-les en CSV si besoin.
          </p>
        </div>

        {error && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Erreur lors du chargement des transactions
          </div>
        )}

        <TransactionsKpiStrip overview={statsOverview} transactions={transactions} loading={statsLoading} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <CategoryDonuts data={categoriesData} isFallback={!statsByCategory && transactions.length > 0} />
          </div>
          <div className="lg:col-span-3">
            <CashflowChart data={monthsData} isFallback={!statsByMonth && transactions.length > 0} />
          </div>
        </div>

        {showQuickAdd && (
          <Card className="rounded-2xl border-border shadow-soft">
            <CardContent className="pt-6">
              <TransactionForm
                onSubmit={handleQuickAddSubmit}
                onCancel={() => setShowQuickAdd(false)}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>
        )}

        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Recherche
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par libellé..."
                className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Type
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
              >
                <option value="">Tous</option>
                <option value="debit">Débit</option>
                <option value="credit">Crédit</option>
              </select>
            </div>
            <div>
              <Label className="mb-1.5 block text-sm font-medium text-foreground">
                Catégorie
              </Label>
              <UISelect
                value={filterCategory}
                onValueChange={setFilterCategory}
                className="min-w-[160px]"
              >
                <option value="">Toutes</option>
                {categoryOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </UISelect>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground">
                Compte
              </label>
              <input
                type="text"
                value={filterAccount}
                onChange={(e) => setFilterAccount(e.target.value)}
                placeholder="ID compte"
                className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={handleSearch}
                disabled={isLoading}
                className="inline-flex items-center rounded-lg bg-muted px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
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

        <div className="max-h-[560px] overflow-auto rounded-2xl border border-border bg-card shadow-soft">
          <table className="table-dense min-w-full divide-y divide-border">
            <thead className="bg-muted/70">
              <tr>
                <th className="sticky top-0 z-10 bg-muted px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Date
                </th>
                <th className="sticky top-0 z-10 bg-muted px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Libellé
                </th>
                <th className="sticky top-0 z-10 bg-muted px-6 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Montant
                </th>
                <th className="sticky top-0 z-10 bg-muted px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Catégorie
                </th>
                <th className="sticky top-0 z-10 bg-muted px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Compte
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-muted-foreground">
                    Chargement...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-3 py-8">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                        <Receipt className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="font-medium text-foreground">Aucune transaction trouvée</p>
                      <p className="max-w-sm text-sm text-muted-foreground">Rien ne s’affiche encore : cliquez sur « Filtrer » pour charger vos écritures, ou créez votre première transaction avec le bouton ci-dessous.</p>
                      <Link
                        href="/transactions/new"
                        className="text-sm font-medium text-primary transition-colors hover:text-secondary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                      >
                        Ajouter une transaction
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((transaction, rowIndex) => (
                  <tr
                    key={transaction.id}
                    className={`transition-colors hover:bg-secondary/40 ${rowIndex % 2 === 1 ? "bg-muted/40" : ""}`}
                  >
                    <td className="px-6 py-3 whitespace-nowrap text-sm tabular-nums text-foreground">
                      {formatDateFr(transaction.date ?? transaction.transactionDate ?? transaction.transaction_date)}
                    </td>
                    <td className="max-w-[320px] truncate px-6 py-3 text-sm text-foreground" title={transaction.label}>
                      {transaction.label}
                    </td>
                    <td
                      className={`px-6 py-3 whitespace-nowrap text-right text-sm font-medium tabular-nums ${
                        (transaction.direction ?? transaction.type) === "credit" ? "text-success" : "text-destructive"
                      }`}
                    >
                      {formatAmount(transaction.amount, (transaction.direction ?? transaction.type ?? "debit") as "debit" | "credit")}
                    </td>
                    <td className="px-6 py-3 whitespace-nowrap text-sm text-muted-foreground">
                      {String(transaction.categoryName ?? transaction.category ?? "") ? (
                        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                          {String(transaction.categoryName ?? transaction.category ?? "")}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-6 py-3 whitespace-nowrap text-sm text-muted-foreground">
                      {transaction.accountName || "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {transactions.length > 0 && (
              <tfoot className="border-t border-border bg-muted/70">
                <tr className="text-sm font-semibold text-foreground">
                  <td colSpan={2} className="px-6 py-3 text-right">
                    Totaux de la liste affichée
                  </td>
                  <td
                    className={`whitespace-nowrap px-6 py-3 text-right tabular-nums ${
                      footerTotals.net < 0 ? "text-destructive" : footerTotals.net > 0 ? "text-success" : "text-foreground"
                    }`}
                  >
                    {footerTotals.net >= 0 ? "+" : "-"} {formatCurrency(Math.abs(footerTotals.net))}
                  </td>
                  <td className="whitespace-nowrap px-6 py-3 tabular-nums text-emerald-700">
                    Crédits : +{formatCurrency(footerTotals.credit)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-3 tabular-nums text-rose-700">
                    Débits : -{formatCurrency(footerTotals.debit)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
