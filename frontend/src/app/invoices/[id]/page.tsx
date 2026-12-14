'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { Lightbulb } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useInvoice } from '@/hooks/use-invoices';
import { apiClient } from '@/lib/api';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import type { InvoiceLine } from '@/types/invoice';

const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info'> = {
  draft: 'default',
  sent: 'info',
  viewed: 'info',
  partial: 'warning',
  partially_paid: 'warning',
  paid: 'success',
  cancelled: 'destructive',
  overdue: 'warning',
  void: 'secondary',
  refunded: 'secondary',
};

const STATUS_LABELS: Record<string, string> = {
  draft: 'Brouillon',
  sent: 'Envoyée',
  viewed: 'Consultée',
  partial: 'Partiellement payée',
  partially_paid: 'Partiellement payée',
  paid: 'Payée',
  cancelled: 'Annulée',
  overdue: 'En retard',
  void: 'Annulée',
  refunded: 'Remboursée',
};

function toStr(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

function toNum(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function normalizeLine(raw: Record<string, unknown>, index: number): InvoiceLine {
  const quantity = toNum(raw.quantity) || 1;
  const unitPrice = toNum(raw.unitPrice ?? raw.unit_price ?? raw.price);
  const tvaRate = toNum(raw.tvaRate ?? raw.tax_rate ?? raw.taxRate ?? 20);
  const totalHT = raw.totalHT !== undefined ? toNum(raw.totalHT) : quantity * unitPrice;
  const totalTVA =
    raw.totalTVA !== undefined ? toNum(raw.totalTVA) : totalHT * (tvaRate / 100);
  return {
    id: toStr(raw.id) || `line_${index}`,
    description: toStr(raw.description),
    quantity,
    unitPrice,
    tvaRate,
    totalHT,
    totalTVA,
    totalTTC: raw.totalTTC !== undefined ? toNum(raw.totalTTC) : totalHT + totalTVA,
  };
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Erreur lors de la mise à jour de la facture';
}

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useInvoice(id);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const raw = (data ?? {}) as unknown as Record<string, unknown>;
  const hasData = Boolean(data);

  const number = toStr(raw.number ?? raw.invoice_number) || id;
  const clientName =
    toStr(raw.clientName ?? raw.client_name ?? raw.customer_name ?? raw.customerName);
  const clientEmail = toStr(raw.clientEmail ?? raw.client_email ?? raw.customer_email);
  const clientAddress = toStr(
    raw.clientAddress ?? raw.client_address ?? raw.customer_address,
  );
  const status = toStr(raw.status) || 'draft';
  const issueDate = toStr(raw.issueDate ?? raw.issue_date);
  const dueDate = toStr(raw.dueDate ?? raw.due_date);
  const paidAt = toStr(raw.paidAt ?? raw.paid_at);
  const notes = toStr(raw.notes);
  const terms = toStr(raw.terms);
  const currency = toStr(raw.currency) || 'EUR';

  const rawLines = (Array.isArray(raw.lines) ? raw.lines : Array.isArray(raw.items) ? raw.items : []) as Array<
    Record<string, unknown>
  >;
  const lines = rawLines.map(normalizeLine);

  const totalFromLines = lines.reduce((s, l) => s + l.totalTTC, 0);
  const totalTTC = toNum(raw.total ?? raw.totalTTC) || totalFromLines;
  const totalHT =
    toNum(raw.subtotal ?? raw.totalHT) || lines.reduce((s, l) => s + l.totalHT, 0);
  const totalTVA =
    toNum(raw.tax_amount ?? raw.totalTVA) || lines.reduce((s, l) => s + l.totalTVA, 0);
  const hasTotalPaid = raw.total_paid !== undefined || raw.totalPaid !== undefined;
  const totalPaid = toNum(raw.total_paid ?? raw.totalPaid);
  const remaining = Math.max(0, totalTTC - totalPaid);

  const updateStatus = async (nextStatus: string) => {
    setActionError(null);
    setPendingStatus(nextStatus);
    try {
      await apiClient.put(`/invoices/${id}/status`, { status: nextStatus });
      setShowCancelConfirm(false);
      await queryClient.invalidateQueries({ queryKey: ['invoice', id] });
      await queryClient.invalidateQueries({ queryKey: ['invoices'] });
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setPendingStatus(null);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[40vh] items-center justify-center">
          <Spinner />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !hasData) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border border-destructive/30 bg-card p-6 text-center shadow-soft">
            <h1 className="text-xl font-semibold text-destructive">Facture indisponible</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {error?.message || 'La facture demandée est introuvable.'}
            </p>
            <Button onClick={() => router.push('/invoices')} className="mt-5">
              Retour aux factures
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const canCancel = status !== 'paid' && status !== 'cancelled' && status !== 'refunded';

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => router.push('/invoices')} aria-label="Retour aux factures">
              ← Retour
            </Button>
            <Button variant="outline" onClick={() => router.push(`/invoices/${id}/print`)}>
              Télécharger en PDF
            </Button>
            <div>
              <h1 className="font-display text-[28px] font-semibold tracking-tight text-foreground">
                Facture {number}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">Détail et suivi de la facture</p>
            </div>
          </div>
          <Badge variant={STATUS_VARIANTS[status] ?? 'default'} className="gap-1.5 self-start sm:self-center">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            {STATUS_LABELS[status] ?? status}
          </Badge>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Le statut guide la suite : un brouillon s&apos;envoie, une facture envoyée se paie
            (paiement partiel ou complet via « Enregistrer un paiement »), une facture payée est
            soldée. L&apos;annulation demande une confirmation.
          </p>
        </div>

        {actionError && (
          <div
            className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            role="alert"
          >
            {actionError}
          </div>
        )}

        <Card className="rounded-2xl border-border shadow-soft">
          <CardHeader>
            <CardTitle className="font-display text-lg font-semibold tracking-tight text-foreground">
              Informations de la facture
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {(clientName || clientEmail || clientAddress) && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Client</h3>
                  {clientName && <p className="font-medium text-foreground">{clientName}</p>}
                  {clientEmail && <p className="text-sm text-muted-foreground">{clientEmail}</p>}
                  {clientAddress && (
                    <p className="text-sm text-muted-foreground">{clientAddress}</p>
                  )}
                </div>
              )}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">Dates</h3>
                {issueDate ? (
                  <p className="text-foreground">
                    Émise le{' '}
                    <time dateTime={issueDate}>{formatFrenchDate(issueDate)}</time>
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Date d&apos;émission non renseignée</p>
                )}
                {dueDate && (
                  <p className="text-sm text-muted-foreground">
                    Échéance : <time dateTime={dueDate}>{formatFrenchDate(dueDate)}</time>
                  </p>
                )}
                {paidAt && (
                  <p className="text-sm text-muted-foreground">
                    Payée le : <time dateTime={paidAt}>{formatFrenchDate(paidAt)}</time>
                  </p>
                )}
              </div>
            </div>

            {lines.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm" role="table" aria-label="Lignes de facture">
                  <thead className="bg-muted/70">
                    <tr>
                      <th className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Description</th>
                      <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">Qté</th>
                      <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">P.U.</th>
                      <th className="px-3 py-2 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">TVA %</th>
                      <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">HT</th>
                      <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">TVA</th>
                      <th className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground" scope="col">TTC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card">
                    {lines.map((line) => (
                      <tr key={line.id} className="transition-colors hover:bg-secondary/40">
                        <td className="px-3 py-2 text-foreground">{line.description}</td>
                        <td className="px-3 py-2 text-center tabular-nums text-muted-foreground">{line.quantity}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{formatFrenchCurrency(line.unitPrice)}</td>
                        <td className="px-3 py-2 text-center tabular-nums text-muted-foreground">{line.tvaRate}%</td>
                        <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{formatFrenchCurrency(line.totalHT)}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{formatFrenchCurrency(line.totalTVA)}</td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums text-foreground">{formatFrenchCurrency(line.totalTTC)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-6 border-t border-border pt-4">
              <div className="space-y-1 text-right">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total HT</p>
                <p className="text-lg font-bold tabular-nums text-foreground">{formatFrenchCurrency(totalHT)}</p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">TVA</p>
                <p className="text-lg font-bold tabular-nums text-foreground">{formatFrenchCurrency(totalTVA)}</p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total TTC ({currency})</p>
                <p className="text-2xl font-bold tabular-nums text-primary">{formatFrenchCurrency(totalTTC)}</p>
              </div>
              {hasTotalPaid && (
                <div className="space-y-1 text-right">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Reste à payer
                  </p>
                  <p className="text-lg font-bold tabular-nums text-foreground">
                    {formatFrenchCurrency(remaining)}
                  </p>
                </div>
              )}
            </div>

            {(notes || terms) && (
              <div className="space-y-2">
                {notes && (
                  <div>
                    <h4 className="text-sm font-medium text-foreground">Notes</h4>
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">{notes}</p>
                  </div>
                )}
                {terms && (
                  <div>
                    <h4 className="text-sm font-medium text-foreground">Conditions</h4>
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">{terms}</p>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
              {status === 'draft' && (
                <Button onClick={() => updateStatus('sent')} isLoading={pendingStatus === 'sent'}>
                  Envoyer la facture
                </Button>
              )}
              {(status === 'sent' || status === 'partially_paid' || status === 'overdue' || status === 'partial' || status === 'viewed') && (
                <Link
                  href="/payments/new"
                  className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  Enregistrer un paiement
                </Link>
              )}
              {canCancel && !showCancelConfirm && (
                <Button
                  variant="destructive"
                  onClick={() => setShowCancelConfirm(true)}
                  disabled={pendingStatus !== null}
                >
                  Annuler la facture
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {showCancelConfirm && (
          <section
            className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6"
            role="alert"
            aria-labelledby="cancel-confirmation-title"
          >
            <h2 id="cancel-confirmation-title" className="font-display text-lg font-semibold text-destructive">
              Confirmer l&apos;annulation
            </h2>
            <p className="mt-2 text-sm text-destructive">
              Voulez-vous vraiment annuler la facture « {number} » ? Son statut passera à
              « Annulée » via l&apos;API.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setShowCancelConfirm(false)}
                disabled={pendingStatus !== null}
              >
                Annuler
              </Button>
              <Button
                variant="destructive"
                onClick={() => updateStatus('cancelled')}
                isLoading={pendingStatus === 'cancelled'}
              >
                Oui, annuler la facture
              </Button>
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
