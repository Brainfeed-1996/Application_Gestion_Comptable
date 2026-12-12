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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Modèles de bilan</h2>
            <p className="text-sm text-gray-500 mt-1">
              Gérez vos modèles de structure de bilan selon le Plan Comptable Général
            </p>
          </div>
          <Button onClick={() => router.push("/bilan/templates/create")}>
            Créer un modèle
          </Button>
        </div>

        {error ? (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4">
            <p className="text-red-800">Erreur: {String(error)}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => fetchAll()}>
              Réessayer
            </Button>
          </div>
        ) : null}

        <div className="rounded-lg border border-gray-200 bg-white">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 gap-2">
              <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 inline-block" />
              <span className="text-gray-500">Chargement...</span>
            </div>
          ) : templates.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="mt-2 text-lg font-medium text-gray-900">Aucun modèle</h3>
              <p className="mt-1 text-sm text-gray-500">Commencez par créer votre premier modèle de bilan</p>
              <Button className="mt-4" onClick={() => router.push("/bilan/templates/create")}>
                Créer un modèle
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((col) => (
                    <TableHead key={col.key}>{col.label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell className="font-medium">{template.name}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded-full">
                        {template.businessType || "Standard"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {(template.sections ?? []).map((section) => (
                          <span
                            key={section.code}
                            className={cn(
                              "px-2 py-0.5 text-xs rounded-full",
                              section.category === "actif" && "bg-blue-100 text-blue-800",
                              section.category === "passif" && "bg-red-100 text-red-800",
                              section.category === "capitaux_propres" && "bg-green-100 text-green-800"
                            )}
                          >
                            {section.label}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      {template.isDefault ? (
                        <span className="text-green-600">Oui</span>
                      ) : (
                        <span className="text-gray-400">Non</span>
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
                          className="text-red-600 hover:bg-red-50"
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
