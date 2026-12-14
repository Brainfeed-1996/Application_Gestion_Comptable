"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lightbulb } from "lucide-react";
import { ClientForm } from "@/components/clients/client-form";
import { apiClient } from "@/lib/api";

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
  return "Erreur lors de la création du client";
}

interface CreatedClient {
  id?: string;
}

export default function NewClientPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
    siren: string;
    naf: string;
    type: "customer" | "supplier";
  }) => {
    if (isSubmitting) return;
    setFormError(null);
    setIsSubmitting(true);
    try {
      const response = await apiClient.post<CreatedClient>("/clients", {
        name: data.name.trim(),
        email: data.email.trim() || undefined,
        phone: data.phone.trim() || undefined,
        address: data.address.trim() || undefined,
        city: data.city.trim() || undefined,
        postal_code: data.postalCode.trim() || undefined,
        country: toCountryCode(data.country),
        siren: data.siren.trim() || undefined,
        naf_code: data.naf.trim() || undefined,
        is_active: true,
        is_supplier: data.type === "supplier",
      });
      if (response.data?.id) {
        router.push(`/client/${response.data.id}`);
      } else {
        router.push("/client");
      }
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">
            Nouveau client
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ajouter un client ou un fournisseur à votre annuaire
          </p>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Nom et email suffisent pour créer la fiche ; téléphone, adresse, SIREN et code NAF
            affinent vos factures et devis. À l&apos;enregistrement, le client part à l&apos;API
            (POST /clients) et sa fiche s&apos;ouvre aussitôt.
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
          onCancel={() => router.push("/client")}
          submitLabel={isSubmitting ? "Création..." : "Créer le client"}
        />
      </div>
    </div>
  );
}
