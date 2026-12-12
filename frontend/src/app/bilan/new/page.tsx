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
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="mb-2 text-[28px] font-bold leading-tight tracking-tight text-slate-900">Créer un bilan</h1>
        <p className="mb-8 text-sm text-slate-500">
          Sélectionnez un modèle de bilan pour démarrer
        </p>

        {isLoading && (
          <div className="flex items-center justify-center gap-3 py-16 text-slate-500">
            <span className="h-6 w-6 animate-spin rounded-full border-b-2 border-indigo-600" aria-hidden="true" />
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
                    className={`group text-left rounded-2xl border bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                      selectedId === template.id
                        ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/20"
                        : "border-slate-200/80"
                    }`}
                  >
                    <h3 className="mb-1 text-lg font-semibold text-slate-900 group-hover:text-indigo-700">
                      {template.name}
                    </h3>
                    <p className="mb-4 text-sm text-slate-500">
                      {template.description ?? "Aucune description"}
                    </p>
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-600">
                      {template.sections.length} sections
                    </span>
                    {createQuickBilan.isPending && selectedId === template.id && (
                      <div className="mt-3 text-sm text-indigo-600">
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
                      className="group text-left rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <h3 className="mb-1 text-lg font-semibold text-slate-900 group-hover:text-indigo-700">
                        {config.label}
                      </h3>
                      <p className="mb-4 text-sm text-slate-500">
                        {config.template.sections.length} sections
                      </p>
                      {createQuickBilan.isPending && (
                        <div className="mt-3 text-sm text-indigo-600">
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
