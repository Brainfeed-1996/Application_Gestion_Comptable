"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  useBalanceSheetCalculation,
  useUpdateDraft,
  useBalanceSheetDrafts,
} from "@/hooks/use-balance-sheet";
import { BilanCalculatedView } from "@/components/bilan/bilan-calculated-view";
import BilanPie from "@/components/bilan/bilan-pie";
import { BilanForm } from "@/components/bilan/bilan-form";
import { BilanExport } from "@/components/bilan/bilan-export";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { isUsableApiId } from "@/lib/api-url";
import { type BalanceSheetDraft, type BalanceSheetDraftUpdate } from "@/hooks/use-balance-sheet";

const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  calculated: "Calculé",
  finalized: "Finalisé",
  cancelled: "Annulé",
};

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-amber-50 text-amber-700 border-amber-200/80",
  calculated: "bg-primary/10 text-primary border-primary/30",
  finalized: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200/80",
};

export default function BilanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const draftId = params.id as string;

  const {
    data: drafts,
    isLoading: draftsLoading,
    refetch: refetchDrafts,
  } = useBalanceSheetDrafts();

  const {
    data: calculation,
    refetch: refetchCalculation,
    isLoading: isLoadingCalculation,
    isFetching: isFetchingCalculation,
  } = useBalanceSheetCalculation(draftId);

  const updateDraft = useUpdateDraft(draftId);
  const [showResults, setShowResults] = useState(false);
  const [calculatedTotals, setCalculatedTotals] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<"details" | "history" | "export">("details");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [, setCurrentDraft] = useState<BalanceSheetDraft | null>(null);

  const draft = drafts?.find((d) => d.id === draftId);

  const handleCalculate = async () => {
    if (!isUsableApiId(draftId)) return;
    const result = await refetchCalculation();
    if (result.data) {
      const totals: Record<string, number> = {
        actif: result.data.assets,
        passif: result.data.liabilities,
        capitaux_propres: result.data.equity,
      };
      if (result.data.rows) {
        result.data.rows.forEach((row) => {
          totals[row.label] = row.value;
        });
      }
      if (result.data.ratios) {
        Object.entries(result.data.ratios).forEach(([key, value]) => {
          totals[key] = value;
        });
      }
      setCalculatedTotals(totals);
      setShowResults(true);
      queryClient.invalidateQueries({ queryKey: ["balance-sheet-drafts"] });
    }
  };

  const handleSave = (data: Record<string, unknown>) => {
    updateDraft.mutate(data as BalanceSheetDraftUpdate, {
      onSuccess: () => {
        refetchDrafts();
        setShowResults(false);
      },
    });
  };

  const handleDuplicate = async () => {
    if (!draft) return;
    try {
      const { apiClient } = await import("@/lib/api");
      await apiClient.post("/balance-sheet/quick", { name: `${draft.name} (copie)` });
      refetchDrafts();
      router.push("/bilan");
    } catch {
      alert("Erreur lors de la duplication");
    }
  };

  const handleDelete = async () => {
    if (!isUsableApiId(draftId)) return;
    try {
      await import("@/lib/api").then(({ apiClient }) =>
        apiClient.delete(`/balance-sheet/drafts/${draftId}`)
      );
      router.push("/bilan");
    } catch {
      alert("Erreur lors de la suppression");
    }
  };

  const handleExport = async () => {
    if (!calculation || !isUsableApiId(draftId)) return;
    try {
      const response = await import("@/lib/api").then(({ apiClient }) =>
        apiClient.get(`/balance-sheet/drafts/${draftId}/export`, { responseType: "blob" })
      );
      const blob = new Blob([response.data], { type: "text/csv; charset=utf-8" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${draft?.name || "bilan"}-${draftId}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert("Erreur lors de l'export CSV");
    }
  };

  if (draftsLoading && !draft) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          <span className="text-slate-600">Chargement du bilan...</span>
        </div>
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <div className="rounded-2xl bg-rose-50 p-8 border border-rose-200/80 shadow-sm text-center">
          <p className="text-rose-800">Bilan non trouvé (ID: {draftId})</p>
          <Button variant="outline" className="mt-4" onClick={() => router.push("/bilan")}>
            Retour à la liste
          </Button>
        </div>
      </div>
    );
  }

  setCurrentDraft(draft);

  const fiscalYear = new Date(draft.createdAt).getFullYear();

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <header className="border-b border-border bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/bilan")}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                ← Retour
              </button>
              <Button variant="outline" onClick={() => router.push(`/bilan/${draftId}/print`)}>Télécharger en PDF</Button>
              <div>
                <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">{draft.name}</h1>
                <p className="text-sm text-slate-500">
                  ID: {draft.id} · Exercice {fiscalYear}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge className={cn("border px-3 py-1 text-sm font-medium", STATUS_COLORS[draft.status] ?? "bg-slate-100 text-slate-800 border-border")}>
                {STATUS_LABELS[draft.status] ?? draft.status}
              </Badge>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setActiveTab("details")} disabled={activeTab === "details"}>
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCalculate}
                  disabled={isFetchingCalculation}
                >
                  {isFetchingCalculation ? "Calcul..." : "Calculer"}
                </Button>
                <Button variant="outline" onClick={handleDuplicate}>
                  Dupliquer
                </Button>
                <BilanExport filename={`${draft.name}-${draftId}`} />
                <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
                  Supprimer
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Dialog open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Supprimer ce bilan ?" footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Supprimer
            </Button>
          </div>
        }>
        <p className="text-slate-600">
          Cette action est irréversible. Le bilan &quot;{draft.name}&quot; sera supprimé définitivement.
        </p>
      </Dialog>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              C&apos;est le bilan détaillé : la photo de votre entreprise à une date donnée — ce que vous possédez (actif) et ce que vous devez (passif). L&apos;onglet Détails permet de renommer et de calculer les totaux, l&apos;Historique retrace création et dernier calcul, l&apos;Export fournit le bilan en CSV.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> cliquez sur « Calculer », puis vérifiez la mention « Bilan équilibré » avant d&apos;exporter.
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "details" | "history" | "export")} className="w-full">
          <TabsList className="grid h-auto w-full grid-cols-3 rounded-2xl border border-border bg-white p-1 shadow-sm">
            <TabsTrigger value="details">Détails</TabsTrigger>
            <TabsTrigger value="history">Historique</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="shadow-sm transition-shadow hover:shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg tracking-tight text-slate-900">Éléments du bilan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <BilanForm
                      draftId={draftId}
                      onSave={handleSave}
                    />
                  </CardContent>
                </Card>
              </div>

              <div className="lg:col-span-1">
                <Card className="shadow-sm transition-shadow hover:shadow-md">
                  <CardHeader>
                    <CardTitle className="text-lg tracking-tight text-slate-900">Actions rapides</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button
                      className="w-full justify-start"
                      onClick={handleCalculate}
                      disabled={isFetchingCalculation}
                    >
                      {isFetchingCalculation ? "Calcul en cours..." : "Calculer les totaux"}
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => setShowResults((prev) => !prev)}
                    >
                      {showResults ? "Masquer" : "Afficher"} les résultats
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={handleExport}
                    >
                      Exporter en CSV
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start"
                      onClick={handleDuplicate}
                    >
                      Dupliquer ce bilan
                    </Button>
                    <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 pt-3 border-t-0">
                      <p className="text-xs text-slate-500">
                        Statut: <span className="font-medium text-slate-700">{STATUS_LABELS[draft.status] ?? draft.status}</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        Créé le: <span className="font-medium text-slate-700">{new Date(draft.createdAt).toLocaleDateString("fr-FR")}</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        Modifié le: <span className="font-medium text-slate-700">{new Date(draft.updatedAt).toLocaleDateString("fr-FR")}</span>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {showResults && calculation && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-lg tracking-tight text-slate-900">Résultats calculés</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingCalculation ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                      <span className="ml-3 text-slate-600">Calcul du bilan...</span>
                    </div>
                  ) : (
                    <BilanCalculatedView
                      calculatedTotals={calculatedTotals}
                      currency="EUR"
                    />
                  )}
                </CardContent>
              </Card>
            )}

            {showResults && calculation && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-lg tracking-tight text-slate-900">Vue d&apos;ensemble du bilan</CardTitle>
                </CardHeader>
                <CardContent>
                  <BilanCalculatedView
                    calculatedTotals={calculatedTotals}
                    currency="EUR"
                  />
                  <div className="mx-auto mt-6 w-full max-w-xl">
                    <BilanPie
                      actif={Number(calculation.assets ?? calculatedTotals.actif ?? 0)}
                      passif={Number(
                        (calculation.liabilities ?? calculatedTotals.passif ?? 0) +
                          (calculation.equity ?? calculatedTotals.capitaux_propres ?? 0),
                      )}
                      currency="EUR"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {updateDraft.isError && (
              <div className="mt-4 rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm text-rose-600">
                Erreur lors de la sauvegarde du brouillon
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg tracking-tight text-slate-900">Historique du bilan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="rounded-2xl bg-slate-50 p-4 border border-border transition-shadow hover:shadow-sm">
                    <h4 className="font-medium text-slate-900">Création du bilan</h4>
                    <p className="text-sm text-slate-500 mt-1">
                      {new Date(draft.createdAt).toLocaleString("fr-FR")}
                    </p>
                    <Badge className={cn("mt-2 border px-2.5 py-0.5", STATUS_COLORS[draft.status] ?? "bg-slate-100 text-slate-800 border-border")}>
                      {STATUS_LABELS[draft.status] ?? draft.status}
                    </Badge>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4 border border-border transition-shadow hover:shadow-sm">
                    <h4 className="font-medium text-slate-900">Dernière modification</h4>
                    <p className="text-sm text-slate-500 mt-1">
                      {new Date(draft.updatedAt).toLocaleString("fr-FR")}
                    </p>
                  </div>
                  {calculation && (
                    <div className="rounded-2xl bg-slate-50 p-4 border border-border transition-shadow hover:shadow-sm">
                      <h4 className="font-medium text-slate-900">Dernier calcul</h4>
                      <p className="text-sm text-slate-500 mt-1">
                        {new Date(calculation.calculatedAt).toLocaleString("fr-FR")}
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
                        <div className="rounded-xl border border-border bg-white p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Actif</p>
                          <p className="mt-1 font-semibold tabular-nums text-slate-900">{calculation.assets.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} €</p>
                        </div>
                        <div className="rounded-xl border border-border bg-white p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Passif</p>
                          <p className="mt-1 font-semibold tabular-nums text-slate-900">{calculation.liabilities.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} €</p>
                        </div>
                        <div className="rounded-xl border border-border bg-white p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Capitaux propres</p>
                          <p className="mt-1 font-semibold tabular-nums text-slate-900">{calculation.equity.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} €</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg tracking-tight text-slate-900">Export du bilan</CardTitle>
                <CardDescription>
                  Exportez le bilan au format CSV
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={handleExport}>
                    Exporter en CSV
                  </Button>
                  <BilanExport filename={`${draft.name}-${draftId}`} />
                </div>
                <div className="mt-6 rounded-2xl bg-slate-50 p-4 border border-border">
                  <p className="text-sm text-slate-600">
                    L&apos;export PDF inclut la vue d&apos;ensemble complète du bilan avec les totaux par catégorie,
                    le résultat net et l&apos;indicateur d&apos;équilibre.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}