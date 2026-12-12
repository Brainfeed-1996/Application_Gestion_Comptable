import { useState } from "react";

interface DetailsStepProps {
  data: { name: string; fiscalYear: string };
  onChange: (field: "name" | "fiscalYear", value: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export function DetailsStep({ data, onChange, onBack, onNext }: DetailsStepProps) {
  const [nameError, setNameError] = useState<string | null>(null);

  const handleNext = () => {
    if (!data.name.trim()) {
      setNameError("Le nom est obligatoire");
      return;
    }
    setNameError(null);
    onNext();
  };

  return (
    <div>
      <h2 className="mb-1 font-display text-lg font-semibold tracking-tight text-foreground">
        Détails du bilan
      </h2>
      <p className="mb-6 text-sm leading-relaxed text-slate-500">
        Donnez un nom à votre bilan et précisez l&apos;exercice concerné : les comptes se saisiront dans le détail du bilan, juste après sa création.
      </p>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="bilan-name"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Nom du bilan *
          </label>
          <input
            id="bilan-name"
            type="text"
            value={data.name}
            onChange={(e) => {
              onChange("name", e.target.value);
              if (nameError) setNameError(null);
            }}
            placeholder="Ex: Bilan 2025"
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition-shadow placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary ${
              nameError ? "border-rose-500 focus:ring-rose-500/30" : "border-border hover:border-slate-400"
            }`}
          />
          {nameError && (
            <p className="mt-1 text-sm text-rose-600">{nameError}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="bilan-fiscal-year"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Exercice fiscal
          </label>
          <select
            id="bilan-fiscal-year"
            value={data.fiscalYear}
            onChange={(e) => onChange("fiscalYear", e.target.value)}
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition-colors hover:border-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Sélectionner un exercice</option>
            {Array.from({ length: 6 }, (_, i) => CURRENT_YEAR - i).map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
        <button
          onClick={onBack}
          className="rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Retour
        </button>
        <button
          onClick={handleNext}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          Suivant
        </button>
      </div>
    </div>
  );
}