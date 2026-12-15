'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { InvoicesTable } from '@/components/invoices/InvoicesTable';
import { QuoteEditor } from '@/components/invoices/QuoteEditor';
import { Button } from '@/components/ui/button';
import { Lightbulb } from 'lucide-react';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle } from '@/components/ui/modal';
import { apiClient } from '@/lib/api';
import { formatFrenchCurrency } from '@/lib/formatters';
import { useToast } from '@/components/ui/use-toast';
import type { Invoice } from '@/types/invoice';

interface QuoteLine {
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
}

interface Quote {
  id: string;
  quote_number?: string;
  number?: string;
  status?: string;
  customer_name: string;
  customer_email?: string;
  customer_address?: string;
  customer_vat_number?: string;
  issue_date?: string;
  valid_until?: string;
  currency?: string;
  total?: number;
  notes?: string;
  terms?: string;
  lines?: QuoteLine[];
  items?: QuoteLine[];
  converted_to_invoice_id?: string;
}

function isoDateWithOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Erreur lors de la création du devis';
}

export default function QuotesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [quotesLoading, setQuotesLoading] = useState(true);
  const [quotesError, setQuotesError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    let mounted = true;
    setQuotesLoading(true);
    setQuotesError(null);
    apiClient
      .get<Quote[]>('/quotes')
      .then((r) => {
        if (mounted) setQuotes(Array.isArray(r.data) ? r.data : []);
      })
      .catch((err) => {
        if (mounted) {
          setQuotesError(err instanceof Error ? err.message : 'Impossible de charger les devis.');
          setQuotes([]);
        }
      })
      .finally(() => {
        if (mounted) setQuotesLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Chargement...
      </div>
    );
  }

  const handleCreateSubmit = async (data: {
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
      toast.success('Devis créé avec succès');
      setIsModalOpen(false);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConvert = async () => {
    if (!selectedQuote) return;
    const lines = ((selectedQuote.lines ?? selectedQuote.items ?? []) as QuoteLine[]).filter(
      (l) => l.description.trim(),
    );
    if (lines.length === 0) {
      toast.error("Ce devis ne comporte aucune ligne exploitable pour la conversion.");
      return;
    }

    const payload = {
      customer_name: selectedQuote.customer_name,
      customer_email: selectedQuote.customer_email || undefined,
      customer_address: selectedQuote.customer_address || undefined,
      issueDate: selectedQuote.issue_date || isoDateWithOffset(0),
      dueDate: selectedQuote.valid_until || isoDateWithOffset(30),
      currency: selectedQuote.currency || 'EUR',
      items: lines.map((l) => ({
        description: l.description.trim(),
        quantity: l.quantity,
        unit_price: l.unit_price,
        tax_rate: l.tax_rate,
      })),
      notes: selectedQuote.notes || undefined,
      terms: selectedQuote.terms || undefined,
    };

    setIsConverting(true);
    try {
      const res = await apiClient.post<Invoice>('/invoices', payload);
      const created = res.data;
      if (created?.id) {
        toast.success('Facture créée à partir du devis');
        router.push(`/invoices/${created.id}`);
      } else {
        router.push('/invoices');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsConverting(false);
    }
  };

  const canConvert = Boolean(
    selectedQuote?.id &&
      ((selectedQuote.lines ?? selectedQuote.items ?? []) as QuoteLine[]).some(
        (l) => l.description.trim(),
      ),
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Devis</h2>
            <p className="text-sm text-muted-foreground mt-1">Gérez vos devis et propositions</p>
          </div>
          <Modal open={isModalOpen} onOpenChange={setIsModalOpen}>
            <ModalTrigger asChild>
              <Button onClick={() => setIsModalOpen(true)}>Nouveau devis</Button>
            </ModalTrigger>
            <ModalContent className="max-w-3xl max-h-[90vh] overflow-auto">
              <ModalHeader><ModalTitle>Nouveau devis</ModalTitle></ModalHeader>
              {formError && (
                <div
                  className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive mb-4"
                  role="alert"
                >
                  {formError}
                </div>
              )}
              <QuoteEditor onSubmit={handleCreateSubmit} onCancel={() => setIsModalOpen(false)} />
            </ModalContent>
          </Modal>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Préparez vos propositions chiffrées ligne par ligne : client, prestations, quantités et prix — les totaux se calculent au fur et à mesure. Cliquez sur « Nouveau devis » pour commencer.
          </p>
        </div>

        {quotesLoading ? (
          <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
            Chargement des devis…
          </div>
        ) : quotesError ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
            {quotesError}
          </div>
        ) : quotes.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-center">
            <p className="text-sm text-muted-foreground">Aucun devis trouvé. Créez votre premier devis ci-dessus.</p>
          </div>
        ) : (
          <div className="rounded-xl border border-border p-4">
            <h3 className="font-semibold mb-3">Devis disponibles</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Sélectionnez un devis à convertir en facture.
            </p>
            <div className="space-y-2">
              {quotes.map((q) => (
                <button
                  key={q.id}
                  onClick={() => setSelectedQuote(q)}
                  className={`w-full text-left rounded-lg border px-3 py-2 text-sm transition-colors ${
                    selectedQuote?.id === q.id
                      ? 'bg-accent text-accent-foreground border-accent'
                      : 'bg-background hover:bg-muted border-border text-foreground'
                  }`}
                >
                  {q.quote_number || q.number || q.id} — {q.customer_name} —{' '}
                  {formatFrenchCurrency(q.total ?? 0)} — {q.status || 'draft'}
                </button>
              ))}
            </div>
          </div>
        )}

        <InvoicesTable invoices={[]} isLoading={false} />

        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h3 className="font-display font-semibold tracking-tight text-foreground mb-4">Conversion devis → facture</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Sélectionnez un devis accepté dans la liste ci-dessus, puis convertissez-le en facture.
          </p>
          {selectedQuote && (
            <div className="mb-4 rounded-lg border border-border/50 bg-muted/50 p-3 text-sm">
              <p className="font-medium text-foreground">
                {selectedQuote.quote_number || selectedQuote.number || selectedQuote.id}
              </p>
              <p className="text-muted-foreground">
                {selectedQuote.customer_name} · {formatFrenchCurrency(selectedQuote.total ?? 0)}
              </p>
            </div>
          )}
          <Button
            variant="outline"
            onClick={handleConvert}
            disabled={!canConvert || isConverting}
            title={
              !selectedQuote
                ? 'Sélectionnez un devis dans la liste pour pouvoir le convertir.'
                : !canConvert
                ? "Ce devis ne comporte aucune ligne exploitable."
                : undefined
            }
          >
            {isConverting ? 'Conversion…' : 'Convertir en facture'}
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
