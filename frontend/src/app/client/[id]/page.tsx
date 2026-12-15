"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";
import type { Client } from "@/types/client";
import type { Invoice } from "@/types/invoice";
import { Button } from "@/components/ui/button";
import { FileText, Lightbulb } from "lucide-react";
import { formatFrenchCurrency } from "@/lib/formatters";
import { ClientStats } from "@/components/clients/client-stats";

function formatDate(value: string): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function normalizeClientDetail(raw: unknown): Client {
  const c = (raw ?? {}) as Record<string, unknown>;
  const str = (v: unknown): string => (typeof v === "string" ? v : v == null ? "" : String(v));
  return {
    id: str(c.id),
    name: str(c.name),
    email: str(c.email),
    phone: str(c.phone),
    address: str(c.address),
    city: str(c.city),
    postalCode: str(c.postal_code ?? c.postalCode),
    country: str(c.country),
    siren: str(c.siren ?? c.siret),
    naf: str(c.naf_code ?? c.naf),
    type: (str(c.type) || "customer") as Client["type"],
    isActive: Boolean(c.is_active ?? c.isActive ?? true),
    createdAt: str(c.created_at ?? c.createdAt),
    updatedAt: str(c.updated_at ?? c.updatedAt),
  };
}

export default function ClientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;

  const [client, setClient] = useState<Client | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<Client>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const clientRes = await apiClient.get<unknown>(`/clients/${clientId}`);
      const normalized = normalizeClientDetail(clientRes.data);
      setClient(normalized);
      setEditData(normalized);
      try {
        const invoicesRes = await apiClient.get<Invoice[]>(`/invoices?limit=200`);
        const all = Array.isArray(invoicesRes.data) ? invoicesRes.data : [];
        setInvoices(
          all.filter(
            (inv) =>
              String(
                (inv as unknown as Record<string, unknown>).customer_name ??
                  (inv as unknown as Record<string, unknown>).client_name ??
                  inv.clientName ??
                  "",
              ) === normalized.name,
          ),
        );
      } catch {
        setInvoices([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancelEdit = () => {
    setEditData({ ...client });
    setIsEditing(false);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      const response = await apiClient.put<unknown>(`/clients/${clientId}`, editData);
      const normalized = normalizeClientDetail(response.data);
      setClient(normalized);
      setEditData(normalized);
      setIsEditing(false);
    } catch (err) {
      const apiError = err as { response?: { data?: { message?: string; detail?: string } } } | null;
      setFormError(
        apiError?.response?.data?.message || apiError?.response?.data?.detail || "Erreur lors de la mise à jour",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await apiClient.delete(`/clients/${clientId}`);
      router.push("/client");
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (error && !client) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Erreur lors du chargement du client
          </div>
          <button
            onClick={() => router.push("/client")}
            className="mt-4 inline-flex items-center text-sm font-medium text-primary transition-colors hover:text-secondary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">
              {isEditing ? "Modifier le client" : client?.name ?? "Client"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Détails du client</p>
          </div>
          <div className="flex items-center gap-3">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={handleCancelEdit}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit} isLoading={isSubmitting}>
                  {isSubmitting ? "Enregistrement..." : "Enregistrer"}
                </Button>
              </>
            ) : (
              <>
                <Link
                  href={`/client/${clientId}/edit`}
                  className="inline-flex items-center rounded-lg border border-input bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/70 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  Modifier
                </Link>
                <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
                  Supprimer
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            La fiche complète du client : coordonnées, statut et historique de ses factures. Vérifiez d’abord les coordonnées ci-dessus, puis parcourez ses factures en dessous.
          </p>
        </div>

        <ClientStats clientId={clientId} />

        {isEditing ? (
          <>
            {formError && (
              <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                {formError}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-soft space-y-6">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  Informations du client
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Nom <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="text"
                      value={editData.name || ""}
                      onChange={(e) =>
                        setEditData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      required
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Email <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="email"
                      value={editData.email || ""}
                      onChange={(e) =>
                        setEditData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      required
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Téléphone
                    </label>
                    <input
                      type="text"
                      value={editData.phone || ""}
                      onChange={(e) =>
                        setEditData((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      SIREN
                    </label>
                    <input
                      type="text"
                      value={editData.siren || ""}
                      onChange={(e) =>
                        setEditData((prev) => ({ ...prev, siren: e.target.value }))
                      }
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Adresse
                    </label>
                    <input
                      type="text"
                      value={editData.address || ""}
                      onChange={(e) =>
                        setEditData((prev) => ({ ...prev, address: e.target.value }))
                      }
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Ville
                    </label>
                    <input
                      type="text"
                      value={editData.city || ""}
                      onChange={(e) =>
                        setEditData((prev) => ({ ...prev, city: e.target.value }))
                      }
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Code postal
                    </label>
                    <input
                      type="text"
                      value={editData.postalCode || ""}
                      onChange={(e) =>
                        setEditData((prev) => ({
                          ...prev,
                          postalCode: e.target.value,
                        }))
                      }
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Pays
                    </label>
                    <input
                      type="text"
                      value={editData.country || ""}
                      onChange={(e) =>
                        setEditData((prev) => ({ ...prev, country: e.target.value }))
                      }
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-foreground">
                      Statut
                    </label>
                    <select
                      value={editData.isActive ? "active" : "inactive"}
                      onChange={(e) =>
                        setEditData((prev) => ({
                          ...prev,
                          isActive: e.target.value === "active",
                        }))
                      }
                      className="block w-full rounded-lg border-input shadow-sm focus:border-primary focus:ring-ring text-sm"
                    >
                      <option value="active">Actif</option>
                      <option value="inactive">Inactif</option>
                    </select>
                  </div>
                </div>
              </div>
            </form>
          </>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground mb-4">
              Informations du client
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Nom</p>
                <p className="text-sm text-foreground">{client?.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p className="text-sm text-foreground">{client?.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Téléphone</p>
                <p className="text-sm text-foreground">{client?.phone || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">SIREN</p>
                <p className="text-sm text-foreground font-mono">{client?.siren || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Adresse</p>
                <p className="text-sm text-foreground">{client?.address || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ville</p>
                <p className="text-sm text-foreground">{client?.city || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Code postal</p>
                <p className="text-sm text-foreground">{client?.postalCode || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pays</p>
                <p className="text-sm text-foreground">{client?.country || "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Statut</p>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    client?.isActive
                      ? "bg-success/15 text-success"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                  {client?.isActive ? "Actif" : "Inactif"}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Créé le</p>
                <p className="text-sm text-foreground">
                  {client?.createdAt ? formatDate(client.createdAt) : "—"}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Mis à jour</p>
                <p className="text-sm text-foreground">
                  {client?.updatedAt ? formatDate(client.updatedAt) : "—"}
                </p>
              </div>
            </div>
          </div>
        )}

        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-foreground mb-4">
            Factures ({invoices.length})
          </h2>
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground shadow-soft">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="font-medium text-foreground">Aucune facture pour ce client</p>
              <p className="max-w-sm text-sm text-muted-foreground">Les factures émises pour ce client apparaîtront ici dès qu’il en aura une.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
              <table className="min-w-full divide-y divide-border">
                <thead className="bg-muted/70">
                  <tr>
                    <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      N° Facture
                    </th>
                    <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Échéance
                    </th>
                    <th className="px-6 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-card divide-y divide-border">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="transition-colors hover:bg-secondary/40">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary">
                        <Link href={`/invoices/${invoice.id}`}>
                          {String(invoice.invoice_number ?? invoice.number ?? "")}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(invoice.issue_date ?? invoice.issueDate ?? invoice.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(invoice.due_date ?? invoice.dueDate ?? "")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            invoice.status === "paid"
                              ? "bg-success/15 text-success"
                              : invoice.status === "draft"
                                ? "bg-muted text-foreground"
                                : invoice.status === "overdue"
                                  ? "bg-destructive/10 text-destructive"
                                  : "bg-secondary text-secondary-foreground"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                          {String(invoice.status ?? "")}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm tabular-nums text-foreground">
                        {formatFrenchCurrency(Number(invoice.total ?? 0))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showDeleteConfirm && (
          <div className="rounded-2xl bg-destructive/5 border border-destructive/30 p-6 shadow-soft">
            <h3 className="text-lg font-semibold text-destructive mb-2">
              Confirmer la suppression
            </h3>
            <p className="text-sm text-destructive mb-4">
              Êtes-vous sûr de vouloir supprimer le client{" "}
              <strong>{client?.name}</strong> ? Cette action est irréversible.
            </p>
            <div className="flex items-center gap-3">
              <Button
                variant="destructive"
                onClick={handleDelete}
                isLoading={isDeleting}
              >
                {isDeleting ? "Suppression..." : "Oui, supprimer"}
              </Button>
              <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                Annuler
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
