"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useInvoice } from "@/hooks/use-invoices";
import { useOrganization } from "@/hooks/use-organization";
import { getRelances } from "@/services/relances.service";

export default function RelancePrintPage() {
  const params = useParams();
  const id = typeof params?.invoiceId === "string" ? params.invoiceId : undefined;
  const { data: invoice, isLoading: invLoading, error: invError } = useInvoice(id);
  const { data: relances } = useQuery({ queryKey: ["relances"], queryFn: getRelances });
  const { data: organization } = useOrganization();

  const relance = relances?.relances?.find((r) => r.invoice_id === id);

  if (invLoading) return <div className="p-6 text-sm">Chargement…</div>;
  if (invError || !invoice) return <div className="p-6 text-sm text-red-600" role="alert">Facture introuvable.</div>;

  const niveau = relance?.niveau_relance ?? 1;
  const org = (organization as unknown as Record<string, unknown> | null) ?? null;
  const sellerName = (org?.name as string) ?? "Application Gestion Comptable";
  const inv = (invoice ?? {}) as { customer_name?: unknown; invoice_number?: unknown; total?: unknown };
  const clientName = typeof inv.customer_name === "string" ? inv.customer_name : relance?.customer_name ?? "";
  const invoiceNumber = typeof inv.invoice_number === "string" ? inv.invoice_number : relance?.invoice_number ?? "";
  const resteDu = Number(relance?.reste_du ?? inv.total ?? 0);
  const penalites = Number(relance?.penalites_estimees ?? 0);
  const total = Number(inv.total ?? resteDu);
  const paid = total - resteDu;

  const bodyByNiveau: Record<number, string> = {
    1: "Nous vous prions de bien vouloir régulariser le paiement de la facture ci-dessous. À défaut de règlement sous 8 jours, nous serons contraints d'engager des poursuites.",
    2: "Malgré notre précédente relance, la facture reste impayée. Nous vous demandons de procéder au règlement sous 8 jours, faute de quoi des pénalités et une indemnité forfaitaire de 40 € seront appliquées.",
    3: "MISE EN DEMEURE. À défaut de règlement sous 8 jours, nous engagerons toutes voies de droit. Des pénalités de retard et une indemnité forfaitaire de 40 € (pro) sont dues.",
  };

  return (
    <div className="min-h-screen bg-neutral-200 py-6 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-4 flex w-full max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <Link href="/relances" className="text-sm font-medium text-neutral-700 underline-offset-4 hover:underline">← Retour</Link>
        <button type="button" className="text-sm font-medium" onClick={() => window.print()}>Imprimer</button>
      </div>
      <div className="mx-auto w-full max-w-[210mm] bg-white p-8 shadow print:shadow-none">
        <div className="mb-6">
          <div className="font-semibold">{sellerName}</div>
          <div className="text-sm text-neutral-600">{org?.address as string}</div>
        </div>
        <div className="mb-6 text-right">
          <div className="font-semibold">{clientName}</div>
        </div>
        <h2 className="mb-4 text-lg font-semibold">Objet : Relance facture N°{invoiceNumber}</h2>
        <p className="mb-4 text-sm">{bodyByNiveau[niveau] ?? bodyByNiveau[1]}</p>
        <p className="mb-4 text-sm">Pénalités estimées : {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(penalites)} — Taux LME appliqué.</p>
        <table className="mb-6 w-full border text-sm">
          <tbody>
            <tr className="border-b"><td className="p-2">Total</td><td className="p-2 text-right">{new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(total)}</td></tr>
            <tr className="border-b"><td className="p-2">Payé</td><td className="p-2 text-right">{new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(paid)}</td></tr>
            <tr className="border-b"><td className="p-2">Reste dû</td><td className="p-2 text-right">{new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(resteDu)}</td></tr>
            <tr><td className="p-2">Pénalités estimées</td><td className="p-2 text-right">{new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(penalites)}</td></tr>
          </tbody>
        </table>
        <div className="mt-8 text-sm">Signature : ____________________</div>
      </div>
      <style jsx global>{`@page { size: A4; margin: 20mm; } @media print { .no-print { display: none !important; } }`}</style>
    </div>
  );
}