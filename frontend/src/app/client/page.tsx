"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useClients } from "@/hooks/use-clients";
import { deleteClient } from "@/services/clients.service";
import { useToast } from "@/components/ui/use-toast";
import type { Client } from "@/types/client";
import { Lightbulb, Users } from "lucide-react";

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function normalizeClient(raw: unknown): Client {
  const c = raw as Record<string, unknown>;
  return {
    id: String(c.id ?? ""),
    name: String(c.name ?? ""),
    email: String(c.email ?? ""),
    phone: String(c.phone ?? ""),
    address: String(c.address ?? ""),
    city: String(c.city ?? ""),
    postalCode: String(c.postal_code ?? c.postalCode ?? ""),
    country: String(c.country ?? ""),
    siren: String(c.siret ?? c.siren ?? ""),
    naf: String(c.naf_code ?? c.naf ?? ""),
    isActive: Boolean(c.is_active ?? c.isActive ?? true),
    createdAt: String(c.created_at ?? c.createdAt ?? new Date().toISOString()),
    updatedAt: String(c.updated_at ?? c.updatedAt ?? ""),
  } as Client;
}

export default function ClientsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading, error, refetch } = useClients({
    page,
    pageSize: limit,
    search: search || undefined,
  });
  const { toast } = useToast();

  const allClients = useMemo<Client[]>(
    () => ((data?.items ?? []) as unknown[]).map(normalizeClient),
    [data]
  );
  const clients = useMemo<Client[]>(
    () =>
      statusFilter
        ? allClients.filter((c) => (statusFilter === "active" ? c.isActive : !c.isActive))
        : allClients,
    [allClients, statusFilter]
  );
  const total = data?.total ?? allClients.length;

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteClient(id);
      toast.success("Client supprimé");
    } catch {
      toast.error("Échec de la suppression du client");
    } finally {
      setIsDeleting(false);
      setDeleteConfirm(null);
      refetch();
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Clients</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {total} client{total !== 1 ? "s" : ""}
            </p>
          </div>
          <Link
            href="/client/new"
            className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Ajouter un client
          </Link>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Retrouvez chaque client avec ses coordonnées et son SIREN. Premier geste : cherchez un nom ou un email, ou filtrez par statut ; cliquez sur un nom pour ouvrir sa fiche et ses factures.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Erreur lors du chargement des clients
          </div>
        )}

        <div className="mb-4 flex flex-col sm:flex-row gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
          <div className="flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher par nom, email, téléphone ou SIREN..."
              className="w-full rounded-lg border border-input px-4 py-2 text-sm shadow-sm focus:border-primary focus:ring-ring"
            />
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-input px-4 py-2 text-sm shadow-sm focus:border-primary focus:ring-ring"
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted/70">
                <tr>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Nom
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Téléphone
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    SIREN
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Créé le
                  </th>
                  <th className="px-6 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-border">
                {clients.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-sm text-muted-foreground"
                    >
                      <div className="flex flex-col items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                          <Users className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <p className="font-medium text-foreground">Aucun client trouvé</p>
                        <p className="max-w-sm text-sm text-muted-foreground">Aucun client ne correspond : élargissez votre recherche ou ajoutez un nouveau client avec le bouton ci-dessous.</p>
                        <Link
                          href="/client/new"
                          className="text-sm font-medium text-primary transition-colors hover:text-secondary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        >
                          Ajouter un client
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  clients.map((client) => (
                    <tr key={client.id} className="transition-colors hover:bg-secondary/40">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/client/${client.id}`}
                          className="text-sm font-medium text-primary hover:text-secondary-foreground"
                        >
                          {client.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {client.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {client.phone || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground font-mono">
                        {client.siren || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            client.isActive
                              ? "bg-success/15 text-success"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                          {client.isActive ? "Actif" : "Inactif"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(client.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/client/${client.id}`}
                            className="text-primary hover:text-secondary-foreground"
                          >
                            Voir
                          </Link>
                          {deleteConfirm === client.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDelete(client.id)}
                                disabled={isDeleting}
                                className="text-destructive hover:text-destructive font-medium disabled:opacity-50"
                              >
                                {isDeleting ? "Suppression..." : "Confirmer"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteConfirm(null)}
                                className="text-muted-foreground hover:text-foreground font-medium"
                              >
                                Annuler
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteConfirm(client.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              Supprimer
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 shadow-soft">
            <p className="text-sm text-muted-foreground">
              Page {page} / {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-input bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/70 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50"
              >
                Précédent
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg border border-input bg-card px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/70 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50"
              >
                Suivant
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
