'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lightbulb } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { QuoteEditor } from '@/components/invoices/QuoteEditor';
import { apiClient } from '@/lib/api';

function isoDateWithOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Erreur lors de la création du devis';
}

export default function NewQuotePage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: {
    clientName?: string;
    clientEmail?: string;
    notes?: string;
    lines?: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      tvaRate: number;
    }>;
  }) => {
    if (isSubmitting) return;
    setFormError(null);

    if (!data.clientName?.trim()) {
      setFormError('Le nom du client est requis pour créer le devis.');
      return;
    }
    const lines = (data.lines ?? []).filter((l) => l.description.trim());
    if (lines.length === 0) {
      setFormError('Ajoutez au moins une ligne décrite (prestation) au devis.');
      return;
    }

    const payload = {
      customer_name: data.clientName.trim(),
      customer_email: data.clientEmail?.trim() || undefined,
      issue_date: isoDateWithOffset(0),
      valid_until: isoDateWithOffset(30),
      currency: 'EUR',
      notes: data.notes?.trim() || undefined,
      lines: lines.map((l) => ({
        description: l.description.trim(),
        quantity: l.quantity,
        unit_price: l.unitPrice,
        tax_rate: l.tvaRate,
      })),
    };

    setIsSubmitting(true);
    try {
      await apiClient.post('/quotes', payload);
      router.push('/quotes');
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">
            Nouveau devis
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Préparer une proposition chiffrée pour un client
          </p>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Cette page compose le devis ligne par ligne (validité par défaut 30 jours) : à
            l&apos;enregistrement, il part à l&apos;API (POST /quotes) et vous revenez à la liste
            des devis, d&apos;où un devis accepté pourra ensuite être converti en facture.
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

        <QuoteEditor
          onSubmit={handleSubmit}
          onCancel={() => router.push('/quotes')}
        />
      </div>
    </DashboardLayout>
  );
}
