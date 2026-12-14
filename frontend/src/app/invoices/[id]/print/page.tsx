"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useInvoice } from "@/hooks/use-invoices";
import { useOrganization } from "@/hooks/use-organization";
import { InvoiceDocument } from "@/components/invoices/invoice-document";
import { Button } from "@/components/ui/button";

export default function InvoicePrintPage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : undefined;
  const { data: invoice, isLoading, error } = useInvoice(id);
  const { data: organization } = useOrganization();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-neutral-600">
        Chargement de la facture…
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-sm text-neutral-700" role="alert">
          Facture introuvable ou impossible à charger.
        </p>
        <Link
          href="/invoices"
          className="text-sm font-medium text-neutral-900 underline underline-offset-4"
        >
          Retour aux factures
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-200 py-6 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-4 flex w-full max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <Link
          href={`/invoices/${id}`}
          className="text-sm font-medium text-neutral-700 underline-offset-4 hover:underline"
        >
          ← Retour à la facture
        </Link>
        <Button type="button" size="sm" onClick={() => window.print()}>
          Imprimer / Enregistrer en PDF
        </Button>
      </div>
      <div className="px-4 print:px-0">
        <InvoiceDocument
          kind="invoice"
          data={invoice as unknown as Record<string, unknown>}
          seller={
            (organization as unknown as Record<string, unknown> | null) ??
            null
          }
        />
      </div>
    </div>
  );
}
