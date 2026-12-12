"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TemplateEditor } from "@/components/bilan/template-editor";
import { useBilanTemplates, type CreateTemplateInput } from "@/hooks/use-bilan-templates";
import { BUSINESS_TYPE_CONFIGS, DEFAULT_BILAN_TEMPLATE, type BalanceSheetSection } from "@/lib/constants/balance-sheet";

function CreateBilanTemplateForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const editId = searchParams.get("id");
  const isEditing = !!editId;

  const {
    getById,
    create,
    update,
    getBusinessTypes,
    error,
  } = useBilanTemplates();

  const [name, setName] = useState("");
  const [businessType, setBusinessType] = useState("service");
  const [description, setDescription] = useState("");
  const [sections, setSections] = useState<BalanceSheetSection[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const businessTypes = getBusinessTypes();

  useEffect(() => {
    if (isEditing && editId) {
      loadTemplate(editId);
    } else {
      initializeFromBusinessType(businessType);
    }
  }, [editId, isEditing, businessType]);

  const loadTemplate = async (id: string) => {
    const template = await getById(id);
    if (template) {
      setName(template.name);
      setBusinessType(template.businessType || "service");
      setDescription(template.description || "");
      setSections(template.sections || []);
    }
  };

  const initializeFromBusinessType = (type: string) => {
    const config = BUSINESS_TYPE_CONFIGS.find((c) => c.id === type);
    if (config) {
      setSections(config.template.sections);
    } else {
      setSections(DEFAULT_BILAN_TEMPLATE.sections);
    }
  };

  const handleBusinessTypeChange = (value: string) => {
    setBusinessType(value);
    initializeFromBusinessType(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setIsSubmitting(true);

    try {
      const data: CreateTemplateInput = {
        name,
        businessType,
        description,
        sections,
      };

      if (isEditing && editId) {
        await update({ id: editId, ...data });
      } else {
        await create(data);
      }
      router.push("/bilan/templates");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erreur lors de la sauvegarde");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/bilan/templates");
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">{isEditing ? "Modifier le modèle" : "Créer un modèle de bilan"}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Configurez la structure de votre bilan selon le Plan Comptable Général
            </p>
          </div>
          <Button variant="outline" onClick={handleCancel}>
            Annuler
          </Button>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Vous définissez ici la structure d&apos;un modèle de bilan : nom, type d&apos;activité et sections (actif, passif, capitaux propres) qui seront reprises dans les bilans créés à partir de ce modèle.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> choisissez d&apos;abord le type d&apos;activité — les sections se pré-remplissent — puis ajustez-les avant d&apos;enregistrer.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200/80 p-4 shadow-sm">
            <p className="text-rose-800">Erreur: {error.message}</p>
          </div>
        )}

        {formError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200/80 p-4 shadow-sm">
            <p className="text-rose-800">{formError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-6 rounded-2xl border border-border bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">Informations générales</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
                  Nom du modèle *
                </label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Bilan prestations de services"
                  required
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="businessType" className="block text-sm font-medium text-slate-700 mb-1">
                  Type d&apos;activité *
                </label>
                <Select
                  id="businessType"
                  value={businessType}
                  onValueChange={handleBusinessTypeChange}
                  className="w-full"
                >
                  {businessTypes.map((bt) => (
                    <option key={bt.id} value={bt.id}>
                      {bt.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <Input
                  id="description"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Description optionnelle du modèle"
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <TemplateEditor
              sections={sections}
              onChange={setSections}
              businessType={businessType}
            />
          </div>

          <div className="flex items-center justify-end gap-4 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? "Masquer" : "Aperçu"} JSON
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isEditing ? "Enregistrer les modifications" : "Créer le modèle"}
            </Button>
          </div>
        </form>

        {showPreview && (
          <div className="rounded-2xl border border-border bg-slate-50 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Aperçu JSON</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowPreview(false)}>
                Fermer
              </Button>
            </div>
            <pre className="text-xs bg-slate-900 text-emerald-300 p-4 rounded overflow-auto max-h-96">
              {JSON.stringify(
                {
                  name,
                  businessType,
                  description,
                  sections,
                },
                null,
                2
              )}
            </pre>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function CreateBilanTemplatePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64">Chargement...</div>}>
      <CreateBilanTemplateForm />
    </Suspense>
  );
}