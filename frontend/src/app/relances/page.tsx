"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { getRelances } from "@/services/relances.service";

const fmt = (n: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(Number(n));

export default function RelancesPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["relances"], queryFn: getRelances });

  if (isLoading) return <div className="p-6 text-sm">Chargement…</div>;
  if (error || !data) return <div className="p-6 text-sm text-red-600" role="alert">Erreur de chargement.</div>;

  const rows = [...(data.relances ?? [])].sort((a, b) => Number(b.jours_retard) - Number(a.jours_retard));

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Relances</h1>
      <div className="flex gap-4 text-sm">
        <span>Total impayé échu : <strong>{fmt(data.total_reste_du)}</strong></span>
        <span>Nb factures : <strong>{data.nb}</strong></span>
        <span>Mises en demeure : <strong>{data.nb_mises_en_demeure}</strong></span>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-neutral-600">Aucun impayé</p>
      ) : (
        <table className="w-full text-sm border">
          <thead>
            <tr className="border-b">
              <th className="p-2 text-left">Client</th>
              <th className="p-2 text-left">Facture</th>
              <th className="p-2 text-left">Échéance</th>
              <th className="p-2 text-right">Jours retard</th>
              <th className="p-2 text-right">Reste dû</th>
              <th className="p-2 text-right">Pénalités</th>
              <th className="p-2 text-left">Niveau</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const badge =
                r.niveau_relance >= 3 ? "bg-red-100 text-red-700" :
                r.niveau_relance === 2 ? "bg-amber-100 text-amber-700" :
                "bg-blue-100 text-blue-700";
              const subject = encodeURIComponent(`Relance facture N°${r.invoice_number}`);
              const body = encodeURIComponent(`Bonjour,\n\nFacture ${r.invoice_number} — reste dû ${fmt(r.reste_du)}.\nMerci de régulariser.`);
              const mailto = `mailto:?subject=${subject}&body=${body}`;
              return (
                <tr key={r.invoice_id} className="border-b">
                  <td className="p-2">{r.customer_name}</td>
                  <td className="p-2">{r.invoice_number}</td>
                  <td className="p-2">{r.due_date}</td>
                  <td className="p-2 text-right">{r.jours_retard}</td>
                  <td className="p-2 text-right">{fmt(r.reste_du)}</td>
                  <td className="p-2 text-right">{fmt(r.penalites_estimees)}</td>
                  <td className="p-2"><span className={`px-2 py-0.5 rounded ${badge}`}>{r.libelle_relance}</span></td>
                  <td className="p-2 flex gap-2">
                    <Link href={`/relances/${r.invoice_id}/print`} className="text-blue-600 underline">Générer le courrier</Link>
                    <a href={mailto} className="text-blue-600 underline">Email</a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <div><Link href="/invoices" className="inline-flex items-center rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-accent">Retour</Link></div>
    </div>
  );
}