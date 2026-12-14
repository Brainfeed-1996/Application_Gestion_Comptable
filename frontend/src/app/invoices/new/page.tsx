'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lightbulb } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { InvoiceEditor } from '@/components/invoices/InvoiceEditor';
import { useInvoices } from '@/hooks/use-invoices';
import type { InvoiceCreate } from '@/types/invoice';

function isoDateWithOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Erreur lors de la création de la facture';
}

export default function NewInvoicePage() {
  const router = useRouter();
  const { create } = useInvoices();
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (data: {
    clientId: string;
    clientName: string;
    clientEmail: string;
    clientAddress: string;
    lines: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      tvaRate: number;
    }>;
    notes?: string;
    terms?: string;
  }) => {
    setFormError(null);

    if (!data.clientName.trim()) {
      setFormError('Le nom du client est requis pour créer la facture.');
      return;
    }
    if (!data.clientEmail.trim()) {
      setFormError('L’email du client est requis pour créer la facture.');
      return;
    }
    const lines = data.lines.filter((l) => l.description.trim());
    if (lines.length === 0) {
      setFormError('Ajoutez au moins une ligne décrite (prestation) à la facture.');
      return;
    }

    const payload: InvoiceCreate = {
      customer_name: data.clientName.trim(),
      customer_email: data.clientEmail.trim(),
      customer_address: data.clientAddress.trim() || undefined,
      issueDate: isoDateWithOffset(0),
      dueDate: isoDateWithOffset(30),
      currency: 'EUR',
      items: lines.map((l) => ({
        description: l.description.trim(),
        quantity: l.quantity,
        unit_price: l.unitPrice,
        tax_rate: l.tvaRate,
      })),
      notes: data.notes,
      terms: data.terms,
    };

    try {
      const created = await create.mutateAsync(payload);
      if (created?.id) {
        router.push(`/invoices/${created.id}`);
      } else {
        router.push('/invoices');
      }
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">
            Nouvelle facture
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Créer une facture pour un client, ligne par ligne
          </p>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Cette page crée la facture en brouillon : à l&apos;enregistrement, elle part à
            l&apos;API (POST /invoices) avec le client, les lignes et la TVA, puis vous êtes
            redirigé vers son détail pour l&apos;envoyer ou suivre son paiement.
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

        <InvoiceEditor
          onSubmit={handleSubmit}
          onCancel={() => router.push('/invoices')}
        />
      </div>
    </DashboardLayout>
  );
}
