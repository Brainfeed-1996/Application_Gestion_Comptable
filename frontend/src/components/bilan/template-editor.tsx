"use client";

import { useState, useCallback, useMemo } from "react";
import { BalanceSheetSection, BalanceSheetCategory, DEFAULT_ACCOUNT_CODES } from "@/lib/constants/balance-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface TemplateEditorProps {
  sections: BalanceSheetSection[];
  onChange: (sections: BalanceSheetSection[]) => void;
  readOnly?: boolean;
  businessType?: string;
}

const CATEGORIES: { value: BalanceSheetCategory; label: string }[] = [
  { value: "actif", label: "Actif" },
  { value: "passif", label: "Passif" },
  { value: "capitaux_propres", label: "Capitaux propres" },
];

const CATEGORY_COLORS: Record<BalanceSheetCategory, string> = {
  actif: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  passif: "bg-slate-100 text-slate-700 border-slate-200/80",
  capitaux_propres: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
};

function AccountRow({
  accountCode,
  index,
  sectionIndex,
  onCodeChange,
  onRemove,
  readOnly,
}: {
  accountCode: string;
  index: number;
  sectionIndex: number;
  onCodeChange: (sectionIndex: number, index: number, value: string) => void;
  onRemove: (sectionIndex: number, index: number) => void;
  readOnly?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2 transition-colors hover:border-slate-200/80 hover:bg-indigo-50/40">
      <span className="text-slate-400 cursor-move" title="Glisser pour réorganiser">⋮⋮</span>
      <Input
        type="text"
        value={accountCode}
        onChange={(e) => onCodeChange(sectionIndex, index, e.target.value)}
        placeholder="Code compte (ex: 101, 401, 512)"
        className="w-24"
        disabled={readOnly}
      />
      <Input
        type="text"
        placeholder="Libellé (optionnel)"
        className="flex-1"
        disabled={readOnly}
      />
      {!readOnly && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(sectionIndex, index)}
          className="text-rose-600 hover:bg-rose-50 focus-visible:ring-rose-500"
          aria-label="Supprimer ce compte"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </Button>
      )}
    </div>
  );
}

function SectionCard({
  section,
  sectionIndex,
  onSectionChange,
  onAddAccount,
  onRemoveSection,
  readOnly,
}: {
  section: BalanceSheetSection;
  sectionIndex: number;
  onSectionChange: (index: number, field: keyof BalanceSheetSection, value: string | string[]) => void;
  onAddAccount: (sectionIndex: number) => void;
  onRemoveSection: (index: number) => void;
  readOnly?: boolean;
}) {
  const categoryColor = CATEGORY_COLORS[section.category];

  return (
    <div
      className={cn(
        "relative rounded-2xl border border-slate-200/80 p-4 shadow-sm transition-all hover:shadow-md",
        "bg-white",
        readOnly ? "opacity-75" : ""
      )}
      style={{ borderColor: section.category === "actif" ? "#c7d2fe" : section.category === "passif" ? "#e2e8f0" : "#a7f3d0" }}
    >
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "px-2 py-1 text-xs font-medium rounded-full border",
                categoryColor
              )}
            >
              {section.category.toUpperCase()}
            </span>
            <Input
              type="text"
              value={section.code}
              onChange={(e) => onSectionChange(sectionIndex, "code", e.target.value)}
              placeholder="Code section (ex: A, P, CP)"
              className="w-20"
              disabled={readOnly}
            />
            <Input
              type="text"
              value={section.label}
              onChange={(e) => onSectionChange(sectionIndex, "label", e.target.value)}
              placeholder="Libellé section"
              className="flex-1 max-w-md"
              disabled={readOnly}
            />
            <Select
              value={section.category}
              onValueChange={(value) => onSectionChange(sectionIndex, "category", value as BalanceSheetCategory)}
              disabled={readOnly}
              className="w-40"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
        {!readOnly && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemoveSection(sectionIndex)}
            className="text-rose-600 hover:bg-rose-50 focus-visible:ring-rose-500"
            aria-label="Supprimer cette section"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {section.accountCodes.map((accountCode, accountIndex) => (
          <AccountRow
            key={`${sectionIndex}-${accountIndex}`}
            accountCode={accountCode}
            index={accountIndex}
            sectionIndex={sectionIndex}
            onCodeChange={(si, ai, value) => {
              const newCodes = [...section.accountCodes];
              newCodes[ai] = value;
              onSectionChange(sectionIndex, "accountCodes", newCodes);
            }}
            onRemove={(si, ai) => {
              const newCodes = section.accountCodes.filter((_, i) => i !== ai);
              onSectionChange(sectionIndex, "accountCodes", newCodes);
            }}
            readOnly={readOnly}
          />
        ))}

        {!readOnly && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onAddAccount(sectionIndex)}
            className="w-full justify-start gap-2"
            icon={<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            Ajouter un compte
          </Button>
        )}
      </div>

      {!readOnly && section.accountCodes.length === 0 && (
        <p className="text-center text-sm text-slate-400 py-4">
          Aucun compte défini. Cliquez sur &quot;Ajouter un compte&quot; pour commencer.
        </p>
      )}
    </div>
  );
}

export function TemplateEditor({
  sections,
  onChange,
  readOnly = false,
}: TemplateEditorProps) {
  const [localSections, setLocalSections] = useState<BalanceSheetSection[]>(sections);

  const handleSectionChange = useCallback(
    (index: number, field: keyof BalanceSheetSection, value: string | string[]) => {
      setLocalSections((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], [field]: value };
        return next;
      });
    },
    []
  );

  const handleAddAccount = useCallback((sectionIndex: number) => {
    setLocalSections((prev) => {
      const next = [...prev];
      const defaultCodes = DEFAULT_ACCOUNT_CODES[next[sectionIndex].category] || [];
      next[sectionIndex] = {
        ...next[sectionIndex],
        accountCodes: [...next[sectionIndex].accountCodes, defaultCodes[0] || ""],
      };
      return next;
    });
  }, []);

  const handleRemoveSection = useCallback((index: number) => {
    setLocalSections((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleAddSection = useCallback(() => {
    setLocalSections((prev) => [
      ...prev,
      {
        code: String.fromCharCode(65 + prev.length),
        label: `Nouvelle section ${prev.length + 1}`,
        category: "actif",
        accountCodes: [],
      },
    ]);
  }, []);

  useMemo(() => {
    onChange(localSections);
  }, [localSections, onChange]);

  const sectionCount = localSections.length;
  const accountCount = localSections.reduce((sum, s) => sum + s.accountCodes.length, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-slate-900">Structure du modèle de bilan</h3>
          <p className="text-sm text-slate-500">
            Organisez vos sections et comptes selon le Plan Comptable Général
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-1 font-medium tabular-nums text-indigo-700">
            {sectionCount} section{sectionCount > 1 ? "s" : ""}
          </span>
          <span className="rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-1 font-medium tabular-nums text-emerald-700">
            {accountCount} compte{accountCount > 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {readOnly && (
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50 p-3.5 shadow-sm">
          <p className="text-sm text-amber-800">
            Mode lecture seule - Ce modèle ne peut pas être modifié
          </p>
        </div>
      )}

      <div className="space-y-4" role="list" aria-label="Sections du bilan">
        {localSections.map((section, index) => (
          <SectionCard
            key={section.code + index}
            section={section}
            sectionIndex={index}
            onSectionChange={handleSectionChange}
            onAddAccount={handleAddAccount}
            onRemoveSection={handleRemoveSection}
            readOnly={readOnly}
          />
        ))}

        {localSections.length === 0 && !readOnly && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm" aria-hidden="true">
              <svg className="h-6 w-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            </div>
            <h4 className="mt-3 text-lg font-semibold tracking-tight text-slate-900">Aucune section définie</h4>
            <p className="mt-1 text-sm text-slate-500">Commencez par ajouter une section pour structurer votre bilan</p>
            <Button onClick={handleAddSection} className="mt-4" icon={<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}>
              Ajouter la première section
            </Button>
          </div>
        )}

        {!readOnly && (
          <Button
            variant="outline"
            onClick={handleAddSection}
            className="w-full justify-center gap-2"
            icon={<svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          >
            Ajouter une section
          </Button>
        )}
      </div>

      {!readOnly && (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 shadow-sm">
          <h4 className="mb-3 text-sm font-semibold text-slate-900">Codes comptes suggérés par catégorie</h4>
          <div className="grid gap-4 sm:grid-cols-3">
            {CATEGORIES.map((cat) => (
              <div key={cat.value} className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm">
                <p className={cn("mb-2 inline-flex rounded-full border px-2 py-0.5 text-xs font-medium", CATEGORY_COLORS[cat.value])}>
                  {cat.label}
                </p>
                <div className="flex flex-wrap gap-1">
                  {DEFAULT_ACCOUNT_CODES[cat.value].map((code) => (
                    <span
                      key={code}
                      className="cursor-pointer rounded-md bg-slate-100 px-2 py-1 font-mono text-xs tabular-nums text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                      title={`Cliquer pour copier: ${code}`}
                    >
                      {code}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 shadow-sm">
        <h4 className="mb-3 text-sm font-semibold text-slate-900">Aperçu JSON</h4>
        <pre className="max-h-48 overflow-auto rounded-xl bg-slate-900 p-3.5 text-xs text-emerald-300">
          {JSON.stringify(localSections, null, 2)}
        </pre>
      </div>
    </div>
  );
}

export default TemplateEditor;