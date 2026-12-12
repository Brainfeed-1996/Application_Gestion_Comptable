"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useTransaction, useDeleteTransaction } from "@/hooks/use-transaction";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { formatFrenchCurrency, formatFrenchDate } from "@/lib/formatters";
import type { TransactionStatus } from "@/types/transaction";
import { Lightbulb } from "lucide-react";

const statusLabels: Record<TransactionStatus, { label: string; variant: "default" | "success" | "warning" | "error" | "info" }> = {
  pending: { label: "En attente", variant: "warning" },
  posted: { label: "Comptabilisée", variant: "success" },
  reconciled: { label: "Rapprochée", variant: "info" },
  cancelled: { label: "Annulée", variant: "error" },
};

export default function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: transaction, isLoading, error } = useTransaction(id);
  const { remove, isLoading: isDeleting, error: deleteError } = useDeleteTransaction(id);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    const deleted = await remove();
    if (deleted !== null) {
      router.push("/transactions");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <Spinner />
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-2xl border border-destructive/30 bg-card p-6 text-center shadow-soft">
          <h1 className="text-xl font-semibold text-destructive">Transaction indisponible</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {error?.message || "La transaction demandée est introuvable."}
          </p>
          <Button onClick={() => router.push("/transactions")} className="mt-5">
            Retour aux transactions
          </Button>
        </div>
      </div>
    );
  }

  const typeLabel = transaction.direction === "credit" ? "Recette" : "Dépense";
  const status = statusLabels[transaction.status] || {
    label: transaction.status,
    variant: "default" as const,
  };
  const amountLabel = `${transaction.direction === "credit" ? "+" : "-"} ${formatFrenchCurrency(transaction.amount)}`;

  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => router.back()} aria-label="Retour">
              ← Retour
            </Button>
            <div>
              <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Détails de la transaction</h1>
              <p className="mt-1 text-sm text-muted-foreground">Référence : {transaction.id}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/transactions/${transaction.id}/edit`}
              className="inline-flex items-center rounded-lg border border-input bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/70 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              Modifier
            </Link>
            <Button
              variant="danger"
              isLoading={isDeleting}
              onClick={() => setShowDeleteConfirm(true)}
            >
              Supprimer
            </Button>
          </div>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Le détail d’une écriture : montant, compte, catégorie et statut de comptabilisation. Pour corriger une valeur, utilisez « Modifier » ; la suppression demande une confirmation.
          </p>
        </div>

        {deleteError && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
            {deleteError.message}
          </div>
        )}

        <section className="rounded-2xl border border-border bg-card shadow-soft">
          <div className="flex flex-col gap-3 border-b border-border p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Libellé</p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight text-foreground">{transaction.label}</h2>
            </div>
            <Badge variant={status.variant} className="gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
              {status.label}
            </Badge>
          </div>

          <div className="grid gap-6 p-6 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Date</p>
              <p className="mt-1 text-base text-foreground">
                <time dateTime={transaction.transactionDate}>
                  {formatFrenchDate(transaction.transactionDate)}
                </time>
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Type</p>
              <div className="mt-1">
                <Badge variant={transaction.direction === "credit" ? "success" : "error"} className="gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                  {typeLabel}
                </Badge>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Montant</p>
              <p className={`mt-1 text-2xl font-bold tabular-nums ${transaction.direction === "credit" ? "text-success" : "text-destructive"}`}>
                {amountLabel}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Compte</p>
              <p className="mt-1 text-base text-foreground">{transaction.accountName || transaction.accountId || "-"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Catégorie</p>
              <p className="mt-1 text-base text-foreground">{transaction.categoryName || transaction.categoryId || "-"}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Devise</p>
              <p className="mt-1 text-base text-foreground">{transaction.currency || "-"}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-muted-foreground">Description</p>
              <p className="mt-1 whitespace-pre-wrap text-base text-foreground">
                {transaction.description || "-"}
              </p>
            </div>
          </div>
        </section>

        {showDeleteConfirm && (
          <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6" role="alert" aria-labelledby="delete-confirmation-title">
            <h2 id="delete-confirmation-title" className="font-display text-lg font-semibold text-destructive">
              Confirmer la suppression
            </h2>
            <p className="mt-2 text-sm text-destructive">
              Voulez-vous vraiment supprimer la transaction « {transaction.label} » ? Cette action est irréversible.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting}>
                Annuler
              </Button>
              <Button variant="danger" isLoading={isDeleting} onClick={handleDelete}>
                Oui, supprimer
              </Button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
