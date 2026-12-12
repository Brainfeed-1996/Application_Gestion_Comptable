"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useBilanTemplates, type BilanTemplate } from "@/hooks/use-bilan-templates";
import { cn } from "@/lib/utils";

export default function BilanTemplatesPage() {
  const router = useRouter();
  const { templates, isLoading, error, fetchAll, remove, setDefault } = useBilanTemplates();

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce modèle ?")) return;
    await remove(id);
  };

  const handleSetDefault = async (id: string) => {
    await setDefault(id);
  };

  const handleEdit = (template: BilanTemplate) => {
    router.push(`/bilan/templates/create?id=${template.id}`);
  };

  const columns = [
    { key: "name", label: "Nom" },
    { key: "businessType", label: "Type d'activité" },
    { key: "categories", label: "Catégories" },
    { key: "isDefault", label: "Défaut" },
    { key: "actions", label: "Actions" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Modèles de bilan</h2>
            <p className="mt-1 text-sm text-slate-500">
              Gérez vos modèles de structure de bilan selon le Plan Comptable Général
            </p>
          </div>
          <Button onClick={() => router.push("/bilan/templates/create")}>
            Créer un modèle
          </Button>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Un modèle de bilan est la structure réutilisable de vos bilans (sections actif, passif et capitaux propres, selon le Plan Comptable Général) : chaque nouveau bilan démarre sur cette trame.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> créez le modèle adapté à votre activité, puis définissez-le par défaut pour vos prochains bilans.
            </p>
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl bg-rose-50 border border-rose-200/80 p-4 shadow-sm">
            <p className="text-rose-800">Erreur: {String(error)}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => fetchAll()}>
              Réessayer
            </Button>
          </div>
        ) : null}

        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 gap-2">
              <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary inline-block" />
              <span className="text-slate-500">Chargement...</span>
            </div>
          ) : templates.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-foreground">Aucun modèle</h3>
              <p className="mt-1 text-sm text-slate-500">Un modèle fige la liste des sections de vos bilans : créez-en un adapté à votre activité, puis définissez-le par défaut.</p>
              <Button className="mt-4" onClick={() => router.push("/bilan/templates/create")}>
                Créer un modèle
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="hover:bg-slate-50">
                  {columns.map((col) => (
                    <TableHead key={col.key} className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{col.label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell className="font-medium text-slate-900">{template.name}</TableCell>
                    <TableCell>
                      <span className="inline-flex rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        {template.businessType || "Standard"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {(template.sections ?? []).map((section) => (
                          <span
                            key={section.code}
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-xs font-medium",
                              section.category === "actif" && "border-primary/30 bg-primary/10 text-primary",
                              section.category === "passif" && "border-border bg-slate-100 text-slate-700",
                              section.category === "capitaux_propres" && "border-emerald-200/80 bg-emerald-50 text-emerald-700"
                            )}
                          >
                            {section.label}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      {template.isDefault ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />Oui</span>
                      ) : (
                        <span className="text-slate-400">Non</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                          Modifier
                        </Button>
                        {!template.isDefault ? (
                          <Button variant="ghost" size="sm" onClick={() => handleSetDefault(template.id)}>
                            Définir par défaut
                          </Button>
                        ) : null}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => handleDelete(template.id)}
                        >
                          Supprimer
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
