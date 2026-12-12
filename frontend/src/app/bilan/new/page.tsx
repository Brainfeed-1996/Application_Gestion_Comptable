"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  useBalanceSheetTemplates,
  useCreateQuickBilan,
} from "@/hooks/use-balance-sheet";
import { BUSINESS_TYPE_CONFIGS } from "@/lib/constants/balance-sheet";
import type { BalanceSheetTemplate } from "@/hooks/use-balance-sheet";

export default function NewBilanPage() {
  const router = useRouter();
  const { data: templates, isLoading, error } = useBalanceSheetTemplates();
  const createQuickBilan = useCreateQuickBilan();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (template: BalanceSheetTemplate) => {
    setSelectedId(template.id);
    createQuickBilan.mutate(
      { name: template.name },
      {
        onSuccess: (data) => {
          router.push(`/bilan/${data.id}`);
        },
      }
    );
  };

  const allTemplates = templates ?? [];

  return (
    <div className="min-h-screen bg-[#F7F5F0] py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="mb-2 font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Créer un bilan</h1>
        <p className="mb-6 text-sm text-slate-500">
          Sélectionnez un modèle de bilan pour démarrer
        </p>

        <div className="mb-8 flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Choisir un modèle crée immédiatement un bilan avec sa structure (actif, passif, capitaux propres) : vous êtes ensuite redirigé vers son détail pour saisir les comptes.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> cliquez sur le modèle le plus proche de votre activité — vous pourrez renommer et compléter le bilan dans son détail.
            </p>
          </div>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
            <span className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary" aria-hidden="true" />
            Chargement des modèles...
          </div>
        )}
        {error && (
          <div className="rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm text-rose-600 shadow-sm">
            Erreur lors du chargement des modèles
          </div>
        )}

        {!isLoading && !error && (
          <>
            {allTemplates.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {allTemplates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => handleSelect(template)}
                    disabled={createQuickBilan.isPending}
                    className={`group text-left rounded-2xl border bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                      selectedId === template.id
                        ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                        : "border-border"
                    }`}
                  >
                    <h3 className="mb-1 text-lg font-semibold text-slate-900 group-hover:text-primary">
                      {template.name}
                    </h3>
                    <p className="mb-4 text-sm text-slate-500">
                      {template.description ?? "Aucune description"}
                    </p>
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-600">
                      {template.sections.length} sections
                    </span>
                    {createQuickBilan.isPending && selectedId === template.id && (
                      <div className="mt-3 text-sm text-primary">
                        Création en cours...
                      </div>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-slate-900">
                  Modèles disponibles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {BUSINESS_TYPE_CONFIGS.map((config) => (
                    <button
                      key={config.id}
                      onClick={() =>
                        handleSelect({
                          id: config.template.id,
                          name: config.template.name,
                          description: `Modèle ${config.label}`,
                          sections: config.template.sections,
                          createdAt: new Date().toISOString(),
                          updatedAt: new Date().toISOString(),
                        })
                      }
                      disabled={createQuickBilan.isPending}
                      className="group text-left rounded-2xl border border-border bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <h3 className="mb-1 text-lg font-semibold text-slate-900 group-hover:text-primary">
                        {config.label}
                      </h3>
                      <p className="mb-4 text-sm text-slate-500">
                        {config.template.sections.length} sections
                      </p>
                      {createQuickBilan.isPending && (
                        <div className="mt-3 text-sm text-primary">
                          Création en cours...
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
