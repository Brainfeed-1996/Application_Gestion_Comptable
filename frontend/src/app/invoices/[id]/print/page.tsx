"use client";

import { useParams, useRouter } from "next/navigation";
import { useInvoice } from "@/hooks/use-invoices";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function InvoicePrintPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { data: invoice, isLoading, error } = useInvoice(id);

  const handlePrint = () => window.print();
  const handleBack = () => router.push("/invoices");

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;
  if (error || !invoice) return <div className="min-h-screen flex items-center justify-center text-red-600">Erreur de chargement.</div>;

  return (
    <>
      <style>{`@page{size:A4;margin:15mm}@media print{.no-print{display:none!important}}`}</style>
      <div className="min-h-screen bg-gray-100">
        <div className="no-print p-4 flex gap-3 justify-end">
          <Button variant="outline" size="sm" onClick={handleBack}>Retour</Button>
          <Button size="sm" onClick={handlePrint}>Imprimer / PDF</Button>
        </div>
        <div className="mx-auto max-w-3xl bg-white p-8 shadow print:shadow-none">
          <h1 className="text-2xl font-bold">FACTURE</h1>
          <p>Numéro : {invoice.number ?? invoice.invoice_number ?? "-"}</p>
          <p>Client : {invoice.customer_name ?? invoice.clientName ?? invoice.client_name ?? "-"}</p>
          <p>Date : {invoice.issueDate ?? invoice.issue_date ? formatDate(new Date(invoice.issueDate ?? invoice.issue_date!), "dd/MM/yyyy") : "-"}</p>
          <p>Échéance : {invoice.dueDate ?? invoice.due_date ? formatDate(new Date(invoice.dueDate ?? invoice.due_date!), "dd/MM/yyyy") : "-"}</p>
          <p>Statut : {invoice.status}</p>
          <p>Total : {formatCurrency(invoice.total ?? invoice.totalTTC ?? 0)}</p>
          {invoice.lines && invoice.lines.length > 0 && (
            <table className="w-full mt-4 border">
              <thead><tr><th>Description</th><th>Qté</th><th>PU</th><th>Total</th></tr></thead>
              <tbody>
                {invoice.lines.map((l) => (
                  <tr key={l.id}><td>{l.description}</td><td>{l.quantity}</td><td>{formatCurrency(l.unitPrice)}</td><td>{formatCurrency(l.totalTTC ?? 0)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
