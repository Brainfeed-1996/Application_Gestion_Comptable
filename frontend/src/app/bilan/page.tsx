"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import {
  useBalanceSheetTemplates,
  useBalanceSheetDrafts,
  useCreateQuickBilan,
  useBalanceSheetCalculation,
} from "@/hooks/use-balance-sheet";
import { BilanCalculatedView } from "@/components/bilan/bilan-calculated-view";
import { useToast } from "@/components/ui/use-toast";

interface BilanCalculatedViewWrapperProps {
  draftId: string;
}

function BilanCalculatedViewWrapper({
  draftId,
}: BilanCalculatedViewWrapperProps) {
  const { data, isLoading, error } = useBalanceSheetCalculation(draftId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
        <span className="ml-3 text-slate-600">Calcul du bilan...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200/80 bg-rose-50 p-4 shadow-sm">
        <p className="text-sm text-rose-600">
          Erreur lors du calcul du bilan: {error?.message}
        </p>
      </div>
    );
  }

  const calculatedTotals: Record<string, number> = {
    actif: data.assets,
    passif: data.liabilities,
    capitaux_propres: data.equity,
    ...(data.rows || []).reduce(
      (acc: Record<string, number>, row: { label: string; value: number }) => {
        acc[row.label] = row.value;
        return acc;
      },
      {},
    ),
  };

  return <BilanCalculatedView calculatedTotals={calculatedTotals} />;
}

export default function BilanPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedDraftId, setSelectedDraftId] = useState<string | undefined>(
    undefined,
  );

  const {
    data: templates,
    isLoading: templatesLoading,
    error: templatesError,
  } = useBalanceSheetTemplates();

  const {
    data: drafts,
    isLoading: draftsLoading,
    error: draftsError,
  } = useBalanceSheetDrafts();

  const createQuickBilan = useCreateQuickBilan();
  const { toast } = useToast();

  const handleBack = () => {
    router.push("/dashboard");
  };

  const handleCreateBilan = () => {
    createQuickBilan.mutate(
      { name: "Nouveau bilan" },
      {
        onSuccess: () => toast.success("Bilan créé"),
        onError: () => toast.error("Échec de la création du bilan"),
      },
    );
  };

  const handleSelectDraft = (draftId: string) => {
    setSelectedDraftId(draftId);
  };

  const isLoading = templatesLoading || draftsLoading;
  const error = templatesError || draftsError;

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <header className="border-b border-border bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleBack}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                ← Retour
              </button>
              <div>
                <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Bilan</h1>
                <p className="text-sm text-slate-500">Modèles, brouillons et calculs de vos bilans</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="rounded-full border border-border bg-slate-50 px-3 py-1 text-sm font-medium text-slate-600">
                {user?.name || user?.email}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Le bilan est la photo de votre entreprise à une date donnée : ce que vous possédez (actif) et ce que vous devez (passif). L&apos;équilibre Actif = Passif + Capitaux propres est vérifié automatiquement dans le calcul affiché.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> sélectionnez un brouillon pour afficher son calcul, ou créez un nouveau bilan pour commencer.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200/80 bg-rose-50 p-4 shadow-sm">
            <p className="text-sm text-rose-600">
              Erreur: {error.message}
            </p>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
            <span className="ml-3 text-slate-600">Chargement...</span>
          </div>
        )}

        {!isLoading && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
                  Bilans
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Sélectionnez un brouillon pour afficher son calcul, ou créez un nouveau bilan.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCreateBilan}
                disabled={createQuickBilan.isPending}
                className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createQuickBilan.isPending ? "Création..." : "Créer un bilan"}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md">
                <h3 className="border-b border-slate-100 bg-slate-50 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Modèles de bilan
                </h3>
                {templates && templates.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {templates.map((template) => (
                      <li
                        key={template.id}
                        className="px-5 py-4 transition-colors hover:bg-slate-50"
                      >
                        <p className="font-medium text-slate-900">
                          {template.name}
                        </p>
                        {template.description && (
                          <p className="mt-1 text-sm text-slate-500">
                            {template.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-5 py-10 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    </div>
                    <p className="text-sm font-medium text-slate-700">Aucun modèle disponible</p>
                    <p className="mt-1 text-sm text-slate-500">Un modèle donne la structure des comptes (actif, passif, capitaux propres). Sans modèle, vous pouvez quand même créer un bilan puis le compléter dans son détail.</p>
                  </div>
                )}
              </section>

              <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md">
                <h3 className="border-b border-slate-100 bg-slate-50 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Brouillons
                </h3>
                {drafts && drafts.length > 0 ? (
                  <ul className="divide-y divide-border">
                    {drafts.map((draft) => (
                      <li key={draft.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectDraft(draft.id)}
                          className="w-full px-5 py-4 text-left transition-colors hover:bg-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                        >
                          <p className="font-medium text-slate-900">
                            {draft.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Statut: {draft.status} &middot;{" "}
                            {new Date(draft.createdAt).toLocaleDateString(
                              "fr-FR",
                            )}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-5 py-10 text-center">
                    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </div>
                    <p className="text-sm font-medium text-slate-700">Aucun brouillon pour le moment</p>
                    <p className="mt-1 text-sm text-slate-500">Un brouillon est un bilan en préparation : il apparaîtra ici dès sa création, avant tout calcul ou export. Cliquez sur « Créer un bilan » pour démarrer le premier.</p>
                  </div>
                )}
              </section>
            </div>

            {selectedDraftId && (
              <BilanCalculatedViewWrapper draftId={selectedDraftId} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}