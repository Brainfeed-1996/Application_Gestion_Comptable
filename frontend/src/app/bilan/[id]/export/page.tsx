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

const exportData: ExportRow[] = [];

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

  const filteredData = exportData.filter((row) =>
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
    <div className="min-h-screen bg-[#F7F5F0] py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Export du bilan</h1>
            <p className="mt-1 text-sm text-slate-500">ID: {bilanId}</p>
          </div>
          <Button variant="ghost" onClick={() => router.back()}>
            ← Retour
          </Button>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Vous y choisissez le format (PDF, CSV ou Excel) et les sections du bilan à inclure (actif, passif, capitaux propres) avant l&apos;aperçu et l&apos;export.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> pour exporter les chiffres d&apos;un bilan calculé, préférez l&apos;export depuis le détail du bilan — cette page autonome n&apos;affiche aucune ligne tant qu&apos;aucune donnée n&apos;y est chargée.
            </p>
          </div>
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
                  <label key={section.value} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm shadow-sm transition-all hover:border-primary/40 hover:shadow-md has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:ring-2 has-[:checked]:ring-primary/15 ${selectedSections.includes(section.value) ? "border-primary bg-primary/10" : "border-border bg-white"}`}>
                    <input
                      type="checkbox"
                      id={`section-${section.value}`}
                      checked={selectedSections.includes(section.value)}
                      onChange={() => toggleSection(section.value)}
                      className="h-4 w-4 shrink-0 rounded border-border accent-primary focus:ring-2 focus:ring-primary/30"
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
              <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b border-border">
                      <tr>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Code</th>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Libellé</th>
                        <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Montant (€)</th>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">Catégorie</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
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
                            Aucune donnée pour les sections sélectionnées : ouvrez un bilan calculé depuis son détail, puis exportez-le (PDF, CSV ou Excel).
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
