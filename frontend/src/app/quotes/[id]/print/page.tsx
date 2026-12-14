"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiClient } from "@/lib/api";
import { useOrganization } from "@/hooks/use-organization";
import { InvoiceDocument } from "@/components/invoices/invoice-document";
import { Button } from "@/components/ui/button";

type Rec = Record<string, unknown>;

function unwrapQuote(payload: unknown): Rec | null {
  if (typeof payload !== "object" || payload === null) return null;
  const rec = payload as Rec;
  const nested = rec.data;
  if (
    typeof nested === "object" &&
    nested !== null &&
    !Array.isArray(nested)
  ) {
    return nested as Rec;
  }
  return rec;
}

export default function QuotePrintPage() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : undefined;
  const { data: organization } = useOrganization();
  const [data, setData] = useState<Rec | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError(true);
      return;
    }
    let cancelled = false;
    apiClient
      .get(`/quotes/${id}`)
      .then((r) => {
        if (cancelled) return;
        const quote = unwrapQuote(r.data);
        if (!quote) {
          setError(true);
        } else {
          setData(quote);
        }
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
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-neutral-600">
        Chargement du devis…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-sm text-neutral-700" role="alert">
          Devis introuvable ou impossible à charger.
        </p>
        <Link
          href="/quotes"
          className="text-sm font-medium text-neutral-900 underline underline-offset-4"
        >
          Retour aux devis
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-200 py-6 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-4 flex w-full max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <Link
          href="/quotes"
          className="text-sm font-medium text-neutral-700 underline-offset-4 hover:underline"
        >
          ← Retour aux devis
        </Link>
        <Button type="button" size="sm" onClick={() => window.print()}>
          Imprimer / Enregistrer en PDF
        </Button>
      </div>
      <div className="px-4 print:px-0">
        <InvoiceDocument
          kind="quote"
          data={data}
          seller={
            (organization as unknown as Record<string, unknown> | null) ??
            null
          }
        />
      </div>
    </div>
  );
}
