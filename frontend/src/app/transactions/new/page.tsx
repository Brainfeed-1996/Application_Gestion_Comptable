"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTransactions } from "@/hooks/use-transactions";
import { useAccounts } from "@/hooks/use-accounts";
import { listTransactionCategories } from "@/services/transactions.service";
import type { TransactionCreate } from "@/types/transaction";
import type { Category } from "@/types/transaction";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { formatFrenchCurrency } from "@/lib/formatters";
import { Lightbulb } from "lucide-react";

interface FormErrors {
  label?: string;
  amount?: string;
  transactionDate?: string;
  accountId?: string;
  direction?: string;
}

export default function NewTransactionPage() {
  const router = useRouter();
  const { create } = useTransactions();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [formData, setFormData] = useState<TransactionCreate>({
    accountId: "",
    label: "",
    amount: 0,
    direction: "debit",
    transactionDate: new Date().toISOString().split("T")[0],
    categoryId: "",
    counterparty: "",
    reference: "",
    description: "",
    currency: "EUR",
  });
  const { data: accounts = [] } = useAccounts();
  const [categories, setCategories] = useState<Category[]>([]);
  const [refsLoading, setRefsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setRefsLoading(true);
    listTransactionCategories()
      .then((cats) => {
        if (mounted) setCategories(cats);
      })
      .catch(() => {
        if (mounted) setCategories([]);
      })
      .finally(() => {
        if (mounted) setRefsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.label.trim()) {
      newErrors.label = "Le libellé est requis";
    }

    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = "Le montant doit être supérieur à 0";
    }

    if (!formData.transactionDate) {
      newErrors.transactionDate = "La date est requise";
    }

    if (!formData.accountId) {
      newErrors.accountId = "Le compte est requis";
    }

    if (!formData.direction) {
      newErrors.direction = "Le type (débit/crédit) est requis";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    field: keyof TransactionCreate,
    value: string | number,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const result = await create(formData);
      if (result) {
        router.push("/transactions");
      } else {
        setGeneralError("Erreur lors de la création de la transaction");
      }
    } catch (err) {
      const apiError = err as { response?: { data?: { detail?: string } } } | null;
      setGeneralError(
        apiError?.response?.data?.detail || "Erreur lors de la création",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">
              Nouvelle transaction
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Créer une nouvelle transaction
            </p>
          </div>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3 mb-6">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Saisissez une recette ou une dépense : libellé, montant, sens et compte sont requis — Débit pour une dépense, Crédit pour une recette. La catégorie, la contrepartie et la référence restent optionnelles.
          </p>
        </div>

        {generalError && (
          <div className="mb-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft space-y-6">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
              Informations de la transaction
            </h2>

            <div>
              <label
                htmlFor="label"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Libellé <span className="text-destructive">*</span>
              </label>
              <input
                id="label"
                type="text"
                value={formData.label}
                onChange={(e) => handleChange("label", e.target.value)}
                required
                className={`mt-1 block w-full rounded-lg shadow-sm focus:border-primary focus:ring-ring text-sm ${
                  errors.label ? "border-destructive" : "border-input"
                }`}
                placeholder="Ex: Facture fournisseur"
              />
              {errors.label && (
                <p className="mt-1.5 text-xs text-destructive">{errors.label}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="amount"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Montant <span className="text-destructive">*</span>
                </label>
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.amount || ""}
                  onChange={(e) =>
                    handleChange("amount", parseFloat(e.target.value))
                  }
                  required
                  className={`mt-1 block w-full rounded-lg shadow-sm focus:border-primary focus:ring-ring text-sm ${
                    errors.amount ? "border-destructive" : "border-input"
                  }`}
                  placeholder="0.00"
                />
                {errors.amount && (
                  <p className="mt-1.5 text-xs text-destructive">{errors.amount}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="direction"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Type <span className="text-destructive">*</span>
                </label>
                <select
                  id="direction"
                  value={formData.direction}
                  onChange={(e) => handleChange("direction", e.target.value)}
                  required
                  className={`mt-1 block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm ${
                    errors.direction ? "border-destructive" : ""
                  }`}
                >
                  <option value="debit">Débit</option>
                  <option value="credit">Crédit</option>
                </select>
                {errors.direction && (
                  <p className="mt-1.5 text-xs text-destructive">{errors.direction}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="transactionDate"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Date <span className="text-destructive">*</span>
                </label>
                <input
                  id="transactionDate"
                  type="date"
                  value={formData.transactionDate}
                  onChange={(e) => handleChange("transactionDate", e.target.value)}
                  required
                  className={`mt-1 block w-full rounded-lg shadow-sm focus:border-primary focus:ring-ring text-sm ${
                    errors.transactionDate ? "border-destructive" : "border-input"
                  }`}
                />
                {errors.transactionDate && (
                  <p className="mt-1.5 text-xs text-destructive">
                    {errors.transactionDate}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="accountId" className="mb-1.5 block text-sm font-medium text-foreground">
                  Compte <span className="text-destructive">*</span>
                </Label>
                <Select
                  id="accountId"
                  value={formData.accountId}
                  onValueChange={(v) => handleChange("accountId", v)}
                  required
                  disabled={refsLoading || isSubmitting}
                  className={`mt-1 block w-full rounded-lg shadow-sm focus:border-primary focus:ring-ring text-sm ${
                    errors.accountId ? "border-destructive" : ""
                  }`}
                >
                  <option value="">Sélectionner un compte</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} · solde {formatFrenchCurrency(a.balance)}
                    </option>
                  ))}
                </Select>
                {errors.accountId && (
                  <p className="mt-1.5 text-xs text-destructive">{errors.accountId}</p>
                )}
                {refsLoading && (
                  <p className="mt-1 text-xs text-muted-foreground">Chargement des comptes…</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="categoryId" className="mb-1.5 block text-sm font-medium text-foreground">
                  Catégorie
                </Label>
                <Select
                  id="categoryId"
                  value={formData.categoryId || ""}
                  onValueChange={(v) => handleChange("categoryId", v)}
                  disabled={refsLoading || isSubmitting}
                  className="mt-1 block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                >
                  <option value="">Aucune catégorie</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
                {refsLoading && (
                  <p className="mt-1 text-xs text-muted-foreground">Chargement des catégories…</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="currency"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Devise
                </label>
                <select
                  id="currency"
                  value={formData.currency || "EUR"}
                  onChange={(e) => handleChange("currency", e.target.value)}
                  className="mt-1 block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                >
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="counterparty"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Contrepartie
              </label>
              <input
                id="counterparty"
                type="text"
                value={formData.counterparty || ""}
                onChange={(e) => handleChange("counterparty", e.target.value)}
                className="mt-1 block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                placeholder="Nom du tiers"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Description
              </label>
              <textarea
                id="description"
                value={formData.description || ""}
                onChange={(e) => handleChange("description", e.target.value)}
                rows={3}
                className="mt-1 block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                placeholder="Description détaillée (optionnel)"
              />
            </div>

            <div>
              <label
                htmlFor="reference"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Référence
              </label>
              <input
                id="reference"
                type="text"
                value={formData.reference || ""}
                onChange={(e) => handleChange("reference", e.target.value)}
                className="mt-1 block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                placeholder="Référence (optionnel)"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/transactions")}
            >
              Annuler
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isSubmitting ? "Création..." : "Créer la transaction"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
