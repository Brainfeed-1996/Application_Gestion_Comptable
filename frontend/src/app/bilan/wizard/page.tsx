"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useBalanceSheetTemplates, useCreateQuickBilan } from "@/hooks/use-balance-sheet";
import { TemplateStep } from "./steps/template-step";
import { DetailsStep } from "./steps/details-step";
import { ReviewStep } from "./steps/review-step";
import type { BalanceSheetTemplate } from "@/hooks/use-balance-sheet";

const STEPS = [
  { id: 1, label: "Modèle" },
  { id: 2, label: "Détails" },
  { id: 3, label: "Récapitulatif" },
];

interface WizardData {
  template: BalanceSheetTemplate | null;
  name: string;
  fiscalYear: string;
}

export default function BilanWizardPage() {
  const router = useRouter();
  const { data: templates, isLoading, error } = useBalanceSheetTemplates();
  const createQuickBilan = useCreateQuickBilan();

  const [currentStep, setCurrentStep] = useState(1);
  const [wizardData, setWizardData] = useState<WizardData>({
    template: null,
    name: "",
    fiscalYear: "",
  });

  const handleNext = () => {
    if (currentStep < 3) setCurrentStep((s) => s + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  };

  const handleCreate = () => {
    const name = wizardData.name.trim() || wizardData.template?.name || "Nouveau bilan";
    createQuickBilan.mutate(
      { name, period: wizardData.fiscalYear },
      {
        onSuccess: (data) => {
          router.push(`/bilan/${data.id}`);
        },
      }
    );
  };

  const progress = (currentStep / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:py-10">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900">Créer un bilan</h1>
          <p className="mt-1 text-sm text-slate-500">
            Suivez les étapes pour créer votre bilan en quelques clics.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <ol className="flex items-start" aria-label="Étapes de création">
            {STEPS.map((step, index) => (
              <li key={step.id} className="flex flex-1 items-center last:flex-none">
                <div className="flex items-center">
                  <span
                    aria-current={step.id === currentStep ? "step" : undefined}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums shadow-sm transition-colors ${
                      step.id < currentStep
                        ? "bg-emerald-600 text-white"
                        : step.id === currentStep
                          ? "bg-indigo-600 text-white ring-4 ring-indigo-600/15"
                          : "border border-slate-200/80 bg-slate-100 text-slate-500"
                    }`}
                  >
                    {step.id < currentStep ? "✓" : step.id}
                  </span>
                  <span
                    className={`ml-2.5 hidden whitespace-nowrap text-sm sm:inline ${
                      step.id === currentStep
                        ? "font-semibold text-slate-900"
                        : step.id < currentStep
                          ? "font-medium text-emerald-700"
                          : "text-slate-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={`mx-3 h-0.5 flex-1 rounded-full ${step.id < currentStep ? "bg-emerald-500" : "bg-slate-200"}`}
                  />
                )}
              </li>
            ))}
          </ol>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs font-medium tabular-nums text-slate-500">
            Étape {currentStep} sur {STEPS.length}
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm text-rose-600 shadow-sm">
            Erreur lors du chargement des modèles : {error.message}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
            <span className="ml-3 text-slate-600">Chargement des modèles...</span>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-8">
            {currentStep === 1 && (
              <TemplateStep
                templates={templates ?? []}
                selected={wizardData.template}
                onSelect={(t) => {
                  setWizardData((d) => ({ ...d, template: t }));
                  handleNext();
                }}
              />
            )}
            {currentStep === 2 && (
              <DetailsStep
                data={{ name: wizardData.name, fiscalYear: wizardData.fiscalYear }}
                onChange={(field, value) =>
                  setWizardData((d) => ({ ...d, [field]: value }))
                }
                onBack={handleBack}
                onNext={handleNext}
              />
            )}
            {currentStep === 3 && (
              <ReviewStep
                data={wizardData}
                onBack={handleBack}
                onConfirm={handleCreate}
                isCreating={createQuickBilan.isPending}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}