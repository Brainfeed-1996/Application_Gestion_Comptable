"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface QuotePrintLine {
  description?: string;
  quantity?: number | string;
  unit_price?: number | string;
  total?: number | string;
}

interface QuotePrintData {
  number?: string;
  quote_number?: string;
  customer_name?: string;
  client_name?: string;
  status?: string;
  total?: number | string;
  total_ttc?: number | string;
  items?: QuotePrintLine[];
  lines?: QuotePrintLine[];
}

export default function QuotePrintPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [data, setData] = useState<QuotePrintData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiClient.get(`/quotes/${id}`).then((r) => { setData(r.data); setLoading(false); }).catch(() => { setError("Erreur"); setLoading(false); });
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;
  if (error || !data) return <div className="min-h-screen flex items-center justify-center text-red-600">Erreur de chargement.</div>;

  const quoteLines: QuotePrintLine[] = Array.isArray(data.items) ? data.items : Array.isArray(data.lines) ? data.lines : [];

  return (
    <>
      <style>{`@page{size:A4;margin:15mm}@media print{.no-print{display:none!important}}`}</style>
      <div className="min-h-screen bg-gray-100">
        <div className="no-print p-4 flex gap-3 justify-end">
          <Button variant="outline" size="sm" onClick={() => router.push('/quotes')}>Retour</Button>
          <Button size="sm" onClick={() => window.print()}>Imprimer / PDF</Button>
        </div>
        <div className="mx-auto max-w-3xl bg-white p-8 shadow print:shadow-none">
          <h1 className="text-2xl font-bold">DEVIS</h1>
          <p>Numéro : {data.number ?? data.quote_number ?? id}</p>
          <p>Client : {data.customer_name ?? data.client_name ?? "-"}</p>
          <p>Statut : {data.status ?? "-"}</p>
          <p>Total : {data.total ?? data.total_ttc ?? "-"}</p>
          {quoteLines.length > 0 && (
            <table className="w-full mt-4 border">
              <thead><tr><th>Description</th><th>Qté</th><th>PU</th><th>Total</th></tr></thead>
              <tbody>
                {quoteLines.map((l: QuotePrintLine, i: number) => (
                  <tr key={i}><td>{l.description}</td><td>{l.quantity}</td><td>{l.unit_price}</td><td>{l.total}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
