import type { BalanceSheetTemplate } from "@/hooks/use-balance-sheet";

interface ReviewStepProps {
  data: {
    template: BalanceSheetTemplate | null;
    name: string;
    fiscalYear: string;
  };
  onBack: () => void;
  onConfirm: () => void;
  isCreating: boolean;
}

export function ReviewStep({ data, onBack, onConfirm, isCreating }: ReviewStepProps) {
  return (
    <div>
      <h2 className="mb-1 font-display text-lg font-semibold tracking-tight text-foreground">
        Récapitulatif
      </h2>
      <p className="mb-6 text-sm leading-relaxed text-slate-500">
        Vérifiez les informations avant de créer le bilan : la création ouvre ensuite le détail du bilan, où vous saisirez les comptes et lancerez le calcul.
      </p>

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-slate-50/60">
        <div className="flex items-center justify-between gap-4 px-4 py-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Modèle</span>
          <span className="text-sm font-medium text-slate-900">
            {data.template?.name ?? "Aucun"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 bg-white px-4 py-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Nom du bilan</span>
          <span className="text-sm font-medium text-slate-900">
            {data.name.trim() || data.template?.name || "—"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Exercice fiscal</span>
          <span className="text-sm font-medium tabular-nums text-slate-900">
            {data.fiscalYear || "Non précisé"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 bg-white px-4 py-3.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Sections</span>
          <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-semibold tabular-nums text-primary">
            {data.template?.sections.length ?? 0}
          </span>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
        <button
          onClick={onBack}
          disabled={isCreating}
          className="rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          Retour
        </button>
        <button
          onClick={onConfirm}
          disabled={isCreating}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isCreating ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-b-2 border-white" />
              Création...
            </>
          ) : (
            "Créer le bilan"
          )}
        </button>
      </div>
    </div>
  );
}