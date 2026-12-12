"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useBalanceSheetTemplates, useCreateQuickBilan } from "@/hooks/use-balance-sheet";
import { TemplateStep } from "./steps/template-step";
import { DetailsStep } from "./steps/details-step";
import { ReviewStep } from "./steps/review-step";
import type { BalanceSheetTemplate } from "@/hooks/use-balance-sheet";

const STEPS = [
  { id: 1, label: "Modèle", description: "Choix du modèle : la structure des sections (actif, passif, capitaux propres) qui servira de base à ce bilan." },
  { id: 2, label: "Détails", description: "Saisie des informations du bilan : donnez-lui un nom et précisez l'exercice. Les comptes se saisiront ensuite dans le détail du bilan créé." },
  { id: 3, label: "Récapitulatif", description: "Vérification puis finalisation de la création : contrôlez le modèle choisi, le nom et l'exercice avant de créer le bilan." },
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
    <div className="min-h-screen bg-[#F7F5F0] py-8 px-4 sm:py-10">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Créer un bilan</h1>
          <p className="mt-1 text-sm text-slate-500">
            Suivez les étapes pour créer votre bilan en quelques clics.
          </p>
        </div>

        <div className="mb-6 flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Cet assistant crée un nouveau bilan en trois temps : choix du modèle, saisie du nom et de l&apos;exercice, vérification avant création. À la fin, vous êtes redirigé vers le détail du bilan pour y saisir les comptes et lancer le calcul.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> suivez les étapes dans l&apos;ordre, une seule phrase vous guide à chaque étape.
            </p>
          </div>
        </div>

        <div className="mb-8 rounded-2xl border border-border bg-white p-5 shadow-sm">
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
                          ? "bg-primary text-white ring-4 ring-primary/15"
                          : "border border-border bg-slate-100 text-slate-500"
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
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs font-medium tabular-nums text-slate-500">
            Étape {currentStep} sur {STEPS.length}
          </p>
          <p className="mt-3 rounded-xl border border-[#C9973F]/40 bg-[#0E7A5F]/5 px-3.5 py-2.5 text-sm leading-relaxed text-slate-600" role="note">
            <strong className="font-semibold text-primary">Étape {currentStep} — {STEPS[currentStep - 1].label} :</strong>{" "}
            {STEPS[currentStep - 1].description}
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm text-rose-600 shadow-sm">
            Erreur lors du chargement des modèles : {error.message}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
            <span className="ml-3 text-slate-600">Chargement des modèles...</span>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-8">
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