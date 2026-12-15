"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTransaction, useUpdateTransaction } from "@/hooks/use-transaction";
import { useAccounts } from "@/hooks/use-accounts";
import { listTransactionCategories } from "@/services/transactions.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { TransactionCreate } from "@/types/transaction";
import type { Category } from "@/types/transaction";
import { formatFrenchCurrency } from "@/lib/formatters";
import { Lightbulb } from "lucide-react";

interface FormErrors {
  label?: string;
  amount?: string;
  transactionDate?: string;
  valueDate?: string;
  accountId?: string;
  categoryId?: string;
  direction?: string;
  currency?: string;
}

export default function EditTransactionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: transaction, isLoading, error } = useTransaction(id);
  const { update, isLoading: isSubmitting, error: updateError } = useUpdateTransaction(id);
  const [formData, setFormData] = useState<TransactionCreate | null>(null);
  const { data: accounts = [] } = useAccounts();
  const [categories, setCategories] = useState<Category[]>([]);
  const [refsLoading, setRefsLoading] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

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

  useEffect(() => {
    if (!transaction) return;

    setFormData({
      accountId: transaction.accountId,
      label: transaction.label,
      amount: transaction.amount,
      direction: transaction.direction,
      transactionDate: transaction.transactionDate,
      valueDate: transaction.valueDate || "",
      categoryId: transaction.categoryId || "",
      counterparty: transaction.counterparty || "",
      reference: transaction.reference || "",
      description: transaction.description || "",
      currency: transaction.currency || "EUR",
    });
  }, [transaction]);

  const clearError = (field: keyof FormErrors) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleChange = (
    field: keyof TransactionCreate,
    value: string | number,
  ) => {
    setFormData((current) => (current ? { ...current, [field]: value } : current));
    clearError(field as keyof FormErrors);
  };

  const validate = (): boolean => {
    if (!formData) return false;

    const nextErrors: FormErrors = {};
    const amount = Number(formData.amount);

    if (!formData.label.trim()) {
      nextErrors.label = "Le libellé est requis";
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount = "Le montant doit être supérieur à 0";
    }

    if (!formData.transactionDate) {
      nextErrors.transactionDate = "La date est requise";
    } else if (Number.isNaN(Date.parse(formData.transactionDate))) {
      nextErrors.transactionDate = "La date n'est pas valide";
    }

    if (
      formData.valueDate &&
      formData.transactionDate &&
      formData.valueDate < formData.transactionDate
    ) {
      nextErrors.valueDate = "La date de valeur ne peut pas précéder la date de transaction";
    }

    if (!(formData.accountId ?? "").trim()) {
      nextErrors.accountId = "Le compte est requis";
    }

    if (formData.categoryId && !formData.categoryId.trim()) {
      nextErrors.categoryId = "La catégorie n'est pas valide";
    }

    if (formData.direction !== "debit" && formData.direction !== "credit") {
      nextErrors.direction = "Le type est requis";
    }

    if (formData.currency && !/^[A-Za-z]{3}$/.test(formData.currency)) {
      nextErrors.currency = "La devise doit contenir 3 lettres";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setGeneralError(null);

    if (!formData || !validate()) return;

    const result = await update(formData);
    if (result) {
      router.push(`/transactions/${id}`);
      return;
    }

    setGeneralError(updateError?.message || "Erreur lors de la mise à jour de la transaction");
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Chargement...
        </div>
      </main>
    );
  }

  if (error || !transaction || !formData) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-2xl border border-destructive/30 bg-card p-6 text-center shadow-soft">
          <h1 className="text-xl font-semibold text-destructive">Transaction indisponible</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error?.message || "La transaction demandée est introuvable."}
          </p>
          <Button onClick={() => router.push("/transactions")} className="mt-5">
            Retour aux transactions
          </Button>
        </div>
      </main>
    );
  }

  const errorMessage = updateError?.message || generalError;

  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Modifier la transaction</h1>
            <p className="mt-1 text-sm text-muted-foreground">Transaction {transaction.id}</p>
          </div>
          <Button variant="ghost" onClick={() => router.push(`/transactions/${id}`)}>
            Annuler
          </Button>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Corrigez le libellé, le montant ou la catégorie sans recréer l’écriture. Vérifiez la date de valeur : elle ne peut pas précéder la date de transaction.
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">Informations de la transaction</h2>

            <div className="mt-6 space-y-6">
              <div>
                <label htmlFor="label" className="mb-1.5 block text-sm font-medium text-foreground">
                  Libellé <span className="text-destructive">*</span>
                </label>
                <Input
                  id="label"
                  type="text"
                  value={formData.label}
                  onChange={(event) => handleChange("label", event.target.value)}
                  required
                  placeholder="Ex: Facture fournisseur"
                  aria-invalid={!!errors.label}
                  aria-describedby={errors.label ? "label-error" : undefined}
                  className={`mt-1 ${errors.label ? "border-destructive" : ""}`}
                />
                {errors.label && <p id="label-error" className="mt-1.5 text-xs text-destructive">{errors.label}</p>}
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label htmlFor="amount" className="mb-1.5 block text-sm font-medium text-foreground">
                    Montant <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={formData.amount || ""}
                    onChange={(event) => handleChange("amount", event.target.value === "" ? 0 : Number(event.target.value))}
                    required
                    placeholder="0.00"
                    aria-invalid={!!errors.amount}
                    aria-describedby={errors.amount ? "amount-error" : undefined}
                    className={`mt-1 ${errors.amount ? "border-destructive" : ""}`}
                  />
                  {errors.amount && <p id="amount-error" className="mt-1.5 text-xs text-destructive">{errors.amount}</p>}
                </div>

                <div>
                  <label htmlFor="direction" className="mb-1.5 block text-sm font-medium text-foreground">
                    Type <span className="text-destructive">*</span>
                  </label>
                  <Select
                    id="direction"
                    value={formData.direction}
                    onChange={(event) => handleChange("direction", event.target.value)}
                    required
                    aria-invalid={!!errors.direction}
                    aria-describedby={errors.direction ? "direction-error" : undefined}
                    className={`mt-1 ${errors.direction ? "border-destructive" : ""}`}
                  >
                    <option value="debit">Dépense (débit)</option>
                    <option value="credit">Recette (crédit)</option>
                  </Select>
                  {errors.direction && <p id="direction-error" className="mt-1.5 text-xs text-destructive">{errors.direction}</p>}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label htmlFor="transactionDate" className="mb-1.5 block text-sm font-medium text-foreground">
                    Date <span className="text-destructive">*</span>
                  </label>
                  <Input
                    id="transactionDate"
                    type="date"
                    value={formData.transactionDate}
                    onChange={(event) => handleChange("transactionDate", event.target.value)}
                    required
                    aria-invalid={!!errors.transactionDate}
                    aria-describedby={errors.transactionDate ? "transaction-date-error" : undefined}
                    className={`mt-1 ${errors.transactionDate ? "border-destructive" : ""}`}
                  />
                  {errors.transactionDate && <p id="transaction-date-error" className="mt-1.5 text-xs text-destructive">{errors.transactionDate}</p>}
                </div>

                <div>
                  <label htmlFor="valueDate" className="mb-1.5 block text-sm font-medium text-foreground">
                    Date de valeur
                  </label>
                  <Input
                    id="valueDate"
                    type="date"
                    value={formData.valueDate || ""}
                    onChange={(event) => handleChange("valueDate", event.target.value)}
                    aria-invalid={!!errors.valueDate}
                    aria-describedby={errors.valueDate ? "value-date-error" : undefined}
                    className={`mt-1 ${errors.valueDate ? "border-destructive" : ""}`}
                  />
                  {errors.valueDate && <p id="value-date-error" className="mt-1.5 text-xs text-destructive">{errors.valueDate}</p>}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Label htmlFor="accountId" className="mb-1.5 block text-sm font-medium text-foreground">
                    Compte <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    id="accountId"
                    value={formData?.accountId || ""}
                    onValueChange={(v) =>
                      formData && handleChange("accountId", v)
                    }
                    required
                    disabled={refsLoading || isSubmitting}
                    aria-invalid={!!errors.accountId}
                    aria-describedby={errors.accountId ? "account-id-error" : undefined}
                    className={`mt-1 ${errors.accountId ? "border-destructive" : ""}`}
                  >
                    <option value="">Sélectionner un compte</option>
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} · solde {formatFrenchCurrency(a.balance)}
                      </option>
                    ))}
                  </Select>
                  {errors.accountId && (
                    <p id="account-id-error" className="mt-1.5 text-xs text-destructive">
                      {errors.accountId}
                    </p>
                  )}
                  {refsLoading && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Chargement des comptes…
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="categoryId" className="mb-1.5 block text-sm font-medium text-foreground">
                    Catégorie
                  </Label>
                  <Select
                    id="categoryId"
                    value={formData?.categoryId || ""}
                    onValueChange={(v) =>
                      formData && handleChange("categoryId", v)
                    }
                    disabled={refsLoading || isSubmitting}
                    aria-invalid={!!errors.categoryId}
                    aria-describedby={errors.categoryId ? "category-id-error" : undefined}
                    className={`mt-1 ${errors.categoryId ? "border-destructive" : ""}`}
                  >
                    <option value="">Aucune catégorie</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </Select>
                  {errors.categoryId && (
                    <p id="category-id-error" className="mt-1.5 text-xs text-destructive">
                      {errors.categoryId}
                    </p>
                  )}
                  {refsLoading && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Chargement des catégories…
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label htmlFor="currency" className="mb-1.5 block text-sm font-medium text-foreground">
                    Devise
                  </label>
                  <Select
                    id="currency"
                    value={formData.currency || "EUR"}
                    onChange={(event) => handleChange("currency", event.target.value)}
                    aria-invalid={!!errors.currency}
                    aria-describedby={errors.currency ? "currency-error" : undefined}
                    className={`mt-1 ${errors.currency ? "border-destructive" : ""}`}
                  >
                    <option value="EUR">EUR</option>
                    <option value="USD">USD</option>
                    <option value="GBP">GBP</option>
                  </Select>
                  {errors.currency && <p id="currency-error" className="mt-1.5 text-xs text-destructive">{errors.currency}</p>}
                </div>

                <div>
                  <label htmlFor="counterparty" className="mb-1.5 block text-sm font-medium text-foreground">
                    Contrepartie
                  </label>
                  <Input
                    id="counterparty"
                    type="text"
                    value={formData.counterparty || ""}
                    onChange={(event) => handleChange("counterparty", event.target.value)}
                    placeholder="Nom du tiers"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-foreground">
                  Description
                </label>
                <textarea
                  id="description"
                  value={formData.description || ""}
                  onChange={(event) => handleChange("description", event.target.value)}
                  rows={5}
                  placeholder="Description détaillée"
                  className="block w-full rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>

              <div>
                <label htmlFor="reference" className="mb-1.5 block text-sm font-medium text-foreground">
                  Référence
                </label>
                <Input
                  id="reference"
                  type="text"
                  value={formData.reference || ""}
                  onChange={(event) => handleChange("reference", event.target.value)}
                  placeholder="Référence"
                  className="mt-1"
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => router.push(`/transactions/${id}`)}>
              Annuler
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isSubmitting ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
