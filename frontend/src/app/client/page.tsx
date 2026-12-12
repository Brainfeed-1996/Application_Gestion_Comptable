"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useClients } from "@/hooks/use-clients";
import { deleteClient } from "@/services/clients.service";
import type { Client } from "@/types/client";
import { Users } from "lucide-react";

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
    phone: (c.phone as string) || "",
    siren: ((c.siret as string) || (c.siren as string) || "") as Client["siren"],
    isActive: Boolean(c.is_active ?? c.isActive ?? true),
    createdAt: String(c.created_at ?? c.createdAt ?? new Date().toISOString()),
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
    } catch {
      // l'erreur est affichée via le bandeau error du hook au refetch
    } finally {
      setIsDeleting(false);
      setDeleteConfirm(null);
      refetch();
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight text-slate-900">Clients</h1>
            <p className="text-sm text-slate-500 mt-1">
              {total} client{total !== 1 ? "s" : ""}
            </p>
          </div>
          <Link
            href="/client/new"
            className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Ajouter un client
          </Link>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm text-rose-600">
            Erreur lors du chargement des clients
          </div>
        )}

        <div className="mb-4 flex flex-col sm:flex-row gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <div className="flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher par nom, email, téléphone ou SIREN..."
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-soft">
            <table className="min-w-full divide-y divide-slate-200/80">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Nom
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Téléphone
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    SIREN
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Créé le
                  </th>
                  <th className="px-6 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200/80">
                {clients.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-sm text-slate-500"
                    >
                      <div className="flex flex-col items-center gap-3">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                          <Users className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <p>Aucun client trouvé</p>
                        <Link
                          href="/client/new"
                          className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                          Ajouter un client
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  clients.map((client) => (
                    <tr key={client.id} className="transition-colors hover:bg-indigo-50/40">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/client/${client.id}`}
                          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          {client.name}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {client.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {client.phone || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-mono">
                        {client.siren || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            client.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                          {client.isActive ? "Actif" : "Inactif"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {formatDate(client.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/client/${client.id}`}
                            className="text-indigo-600 hover:text-indigo-800"
                          >
                            Voir
                          </Link>
                          {deleteConfirm === client.id ? (
                            <>
                              <button
                                onClick={() => handleDelete(client.id)}
                                disabled={isDeleting}
                                className="text-rose-600 hover:text-rose-800 font-medium disabled:opacity-50"
                              >
                                {isDeleting ? "Suppression..." : "Confirmer"}
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                className="text-slate-500 hover:text-slate-700 font-medium"
                              >
                                Annuler
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(client.id)}
                              className="text-rose-600 hover:text-rose-800"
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
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-soft">
            <p className="text-sm text-slate-500">
              Page {page} / {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
              >
                Précédent
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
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
