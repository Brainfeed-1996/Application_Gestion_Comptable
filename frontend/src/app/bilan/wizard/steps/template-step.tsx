import type { BalanceSheetTemplate } from "@/hooks/use-balance-sheet";
import { BUSINESS_TYPE_CONFIGS } from "@/lib/constants/balance-sheet";

interface TemplateStepProps {
  templates: BalanceSheetTemplate[];
  selected: BalanceSheetTemplate | null;
  onSelect: (template: BalanceSheetTemplate) => void;
}

export function TemplateStep({ templates, selected, onSelect }: TemplateStepProps) {
  const hasTemplates = templates.length > 0;

  return (
    <div>
      <h2 className="mb-1 font-display text-lg font-semibold tracking-tight text-foreground">
        Choisissez un modèle
      </h2>
      <p className="mb-6 text-sm leading-relaxed text-slate-500">
        Sélectionnez le modèle de bilan qui correspond à votre activité : il fixe la structure (actif, passif, capitaux propres) reprise pour saisir ensuite les comptes.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {hasTemplates ? (
          templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onSelect(template)}
              className={`group text-left rounded-2xl border bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                selected?.id === template.id
                  ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                  : "border-border"
              }`}
            >
              <h3 className="font-semibold text-slate-900 group-hover:text-primary">{template.name}</h3>
              {template.description && (
                <p className="mt-1 text-sm text-slate-500">
                  {template.description}
                </p>
              )}
              <p className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-600">
                {template.sections.length} section(s)
              </p>
            </button>
          ))
        ) : (
          BUSINESS_TYPE_CONFIGS.map((config) => (
            <button
              key={config.id}
              onClick={() =>
                onSelect({
                  id: config.template.id,
                  name: config.template.name,
                  description: `Modèle ${config.label}`,
                  sections: config.template.sections,
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                })
              }
              className="group text-left rounded-2xl border border-border bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              <h3 className="font-semibold text-slate-900 group-hover:text-primary">{config.label}</h3>
              <p className="mt-1 text-sm text-slate-500">
                {config.template.sections.length} sections
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}