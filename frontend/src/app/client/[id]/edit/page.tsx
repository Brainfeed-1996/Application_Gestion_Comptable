"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Lightbulb } from "lucide-react";
import { ClientForm } from "@/components/clients/client-form";
import { apiClient } from "@/lib/api";
import type { ClientType } from "@/types/client";

type ClientFormData = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  siren: string;
  naf: string;
  type: ClientType;
};

function toStr(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function toCountryCode(country: string): string {
  const value = country.trim().toUpperCase();
  if (value.length === 2) return value;
  const known: Record<string, string> = {
    FRANCE: "FR",
    BELGIQUE: "BE",
    SUISSE: "CH",
    LUXEMBOURG: "LU",
    CANADA: "CA",
  };
  return known[value] ?? value.slice(0, 2) ?? "FR";
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "Erreur lors de la mise à jour du client";
}

export default function EditClientPage() {
  const params = useParams();
  const router = useRouter();
  const clientId = params.id as string;

  const [initialData, setInitialData] = useState<ClientFormData | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadClient = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await apiClient.get<Record<string, unknown>>(
        `/clients/${clientId}`,
      );
      const raw = response.data;
      const isSupplier =
        raw.is_supplier === true ||
        raw.isSupplier === true ||
        toStr(raw.type) === "supplier";
      setIsActive(raw.is_active !== false && raw.isActive !== false);
      setInitialData({
        name: toStr(raw.name),
        email: toStr(raw.email),
        phone: toStr(raw.phone),
        address: toStr(raw.address),
        city: toStr(raw.city),
        postalCode: toStr(raw.postal_code ?? raw.postalCode),
        country: toStr(raw.country) || "France",
        siren: toStr(raw.siren ?? raw.siret),
        naf: toStr(raw.naf_code ?? raw.naf),
        type: isSupplier ? "supplier" : "customer",
      });
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    loadClient();
  }, [loadClient]);

  const handleSubmit = async (data: ClientFormData) => {
    if (isSubmitting) return;
    setFormError(null);
    setIsSubmitting(true);
    try {
      await apiClient.put(`/clients/${clientId}`, {
        name: data.name.trim(),
        email: data.email.trim() || undefined,
        phone: data.phone.trim() || undefined,
        address: data.address.trim() || undefined,
        city: data.city.trim() || undefined,
        postal_code: data.postalCode.trim() || undefined,
        country: toCountryCode(data.country),
        siren: data.siren.trim() || undefined,
        naf_code: data.naf.trim() || undefined,
        is_active: isActive,
        is_supplier: data.type === "supplier",
      });
      router.push(`/client/${clientId}`);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (loadError || !initialData) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
            Erreur lors du chargement du client
            {loadError ? ` : ${loadError}` : ""}
          </div>
          <button
            type="button"
            onClick={() => router.push(`/client/${clientId}`)}
            className="mt-4 inline-flex items-center text-sm font-medium text-primary transition-colors hover:text-secondary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Retour à la fiche client
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">
            Modifier le client
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {initialData.name} — corrigez ses coordonnées puis enregistrez
          </p>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Les valeurs actuelles sont pré-remplies depuis l&apos;API : ne changez que ce qui
            doit l&apos;être. À l&apos;enregistrement, la fiche est mise à jour (PUT /clients)
            et vous retrouvez son détail.
          </p>
        </div>

        {formError && (
          <div
            className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            role="alert"
          >
            {formError}
          </div>
        )}

        <ClientForm
          onSubmit={handleSubmit}
          onCancel={() => router.push(`/client/${clientId}`)}
          initialData={initialData}
          submitLabel={isSubmitting ? "Enregistrement..." : "Enregistrer les modifications"}
        />
      </div>
    </div>
  );
}
