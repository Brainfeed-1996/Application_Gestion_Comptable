"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { BilanExport, type ExportRow } from "@/components/bilan/bilan-export";
import { exportToCSV, exportToExcel, printBilan } from "@/lib/utils/export";

type Format = "pdf" | "csv" | "excel";
type Section = "actif" | "passif" | "capitaux_propres";

const SECTIONS: { value: Section; label: string }[] = [
  { value: "actif", label: "Actif" },
  { value: "passif", label: "Passif" },
  { value: "capitaux_propres", label: "Capitaux propres" },
];

const FORMATS: { value: Format; label: string; icon: string }[] = [
  { value: "pdf", label: "PDF", icon: "📄" },
  { value: "csv", label: "CSV", icon: "📊" },
  { value: "excel", label: "Excel", icon: "📗" },
];

const dummyExportData: ExportRow[] = [
  { code: "100", libelle: "Capital social", montant: 100000, categorie: "Capitaux propres" },
  { code: "110", libelle: "Réserves", montant: 5430.5, categorie: "Capitaux propres" },
  { code: "120", libelle: "Résultat net", montant: 34000, categorie: "Capitaux propres" },
  { code: "512", libelle: "Trésorerie", montant: 125430.5, categorie: "Actif" },
  { code: "511", libelle: "Créances clients", montant: 45200, categorie: "Actif" },
  { code: "513", libelle: "Stocks", montant: 18750, categorie: "Actif" },
  { code: "520", libelle: "Immobilisations", montant: 85000, categorie: "Actif" },
  { code: "401", libelle: "Fournisseurs", montant: 32500, categorie: "Passif" },
  { code: "401", libelle: "Emprunts", montant: 45000, categorie: "Passif" },
  { code: "530", libelle: "Dettes fiscales", montant: 7450, categorie: "Passif" },
];

export default function BilanExportPage() {
  const params = useParams();
  const router = useRouter();
  const bilanId = params.id as string;

  const [selectedFormat, setSelectedFormat] = useState<Format>("pdf");
  const [selectedSections, setSelectedSections] = useState<Section[]>(["actif", "passif", "capitaux_propres"]);
  const [isPreview, setIsPreview] = useState(false);

  const toggleSection = (section: Section) => {
    setSelectedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section],
    );
  };

  const filteredData = dummyExportData.filter((row) =>
    selectedSections.includes(String(row.categorie ?? "").toLowerCase() as Section),
  );

  const handleExport = () => {
    const data = filteredData;
    switch (selectedFormat) {
      case "csv":
        exportToCSV(data, `bilan-${bilanId}`);
        break;
      case "excel":
        exportToExcel(data, `bilan-${bilanId}`);
        break;
      case "pdf":
        printBilan();
        break;
    }
  };

  const handlePreview = () => {
    setIsPreview(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900">Export du bilan</h1>
            <p className="mt-1 text-sm text-slate-500">ID: {bilanId}</p>
          </div>
          <Button variant="ghost" onClick={() => router.back()}>
            ← Retour
          </Button>
        </div>

        <Card className="shadow-sm transition-shadow hover:shadow-md">
          <CardHeader>
            <CardTitle className="text-lg tracking-tight text-slate-900">Options d&apos;export</CardTitle>
            <CardDescription className="text-slate-500">Choisissez le format et les sections à inclure dans l&apos;export</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">Format</p>
              <Select value={selectedFormat} onValueChange={(v) => setSelectedFormat(v as Format)}>
                {FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.icon} {f.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">Sections à inclure</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {SECTIONS.map((section) => (
                  <label key={section.value} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm shadow-sm transition-all hover:border-indigo-300 hover:shadow-md has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-50/50 has-[:checked]:ring-2 has-[:checked]:ring-indigo-600/15 ${selectedSections.includes(section.value) ? "border-indigo-600 bg-indigo-50/50" : "border-slate-200/80 bg-white"}`}>
                    <input
                      type="checkbox"
                      id={`section-${section.value}`}
                      checked={selectedSections.includes(section.value)}
                      onChange={() => toggleSection(section.value)}
                      className="h-4 w-4 shrink-0 rounded border-slate-300 accent-indigo-600 focus:ring-2 focus:ring-indigo-600/30"
                    />
                    <span className="font-medium text-slate-700">{section.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button onClick={handlePreview} className="flex-1">
                Aperçu
              </Button>
              <Button onClick={handleExport} variant="default" className="flex-1">
                Exporter
              </Button>
            </div>
          </CardContent>
        </Card>

        {isPreview && (
          <Card className="shadow-sm transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="text-lg tracking-tight text-slate-900">Aperçu — {FORMATS.find((f) => f.value === selectedFormat)?.label}</CardTitle>
              <CardDescription>
                {selectedSections.map((s) => SECTIONS.find((sec) => sec.value === s)?.label).join(", ")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200/80">
                      <tr>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Code</th>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Libellé</th>
                        <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Montant (€)</th>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Catégorie</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredData.map((row, idx) => (
                        <tr key={idx} className="transition-colors hover:bg-slate-50">
                          <td className="px-4 py-3 font-mono text-xs text-slate-600">{row.code}</td>
                          <td className="px-4 py-3 text-slate-900">{row.libelle}</td>
                          <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                            {new Intl.NumberFormat("fr-FR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }).format(Number(row.montant))}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{row.categorie}</td>
                        </tr>
                      ))}
                      {filteredData.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                            Aucune donnée pour les sections sélectionnées
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-3">
          <BilanExport data={filteredData} filename={`bilan-${bilanId}`} />
        </div>
      </div>
    </div>
  );
}
