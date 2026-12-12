'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PaymentTable } from '@/components/payments/payment-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle } from '@/components/ui/modal';
import { PaymentForm } from '@/components/payments/payment-form';
import { usePayments } from '@/hooks/use-payments';
import { useInvoices } from '@/hooks/use-invoices';
import type { PaymentCreate } from '@/types/payment';
import { Lightbulb, Plus } from 'lucide-react';

export default function PaymentsPage() {
  const { payments, isLoading: isLoadingPayments, refetch } = usePayments();
  const { invoices } = useInvoices();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  const filteredPayments = payments.filter((payment) => {
    if (statusFilter !== 'all' && payment.status !== statusFilter) return false;
    if (methodFilter !== 'all' && payment.method !== methodFilter) return false;
    if (dateFrom && payment.payment_date < dateFrom) return false;
    if (dateTo && payment.payment_date > dateTo) return false;
    return true;
  });

  const handleSubmit = (data: PaymentCreate) => {
    console.log('Create payment:', data);
    refetch();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Paiements</h2>
            <p className="text-sm text-muted-foreground mt-1">Gérez vos paiements reçus</p>
          </div>
          <Modal>
            <ModalTrigger asChild>
              <Button>
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Nouveau paiement
              </Button>
            </ModalTrigger>
            <ModalContent className="max-w-2xl max-h-[90vh] overflow-auto">
              <ModalHeader>
                <ModalTitle>Nouveau paiement</ModalTitle>
              </ModalHeader>
              <PaymentForm
                onSubmit={handleSubmit}
                onCancel={() => {}}
                invoices={invoices}
              />
            </ModalContent>
          </Modal>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Chaque paiement se rattache à une facture : choisissez la facture concernée, le montant encaissé et le mode (espèces, carte, virement ou chèque). Filtrez ensuite par statut ou par mode pour suivre ce qui reste en attente.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
          <div className="space-y-2">
            <Label className="mb-1.5 block text-foreground" htmlFor="statusFilter">Statut</Label>
            <Select
              id="statusFilter"
              value={statusFilter}
              onValueChange={setStatusFilter}
            >
              <option value="all">Tous statuts</option>
              <option value="pending">En attente</option>
              <option value="completed">Complété</option>
              <option value="failed">Échoué</option>
              <option value="refunded">Remboursé</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="mb-1.5 block text-foreground" htmlFor="methodFilter">Mode</Label>
            <Select
              id="methodFilter"
              value={methodFilter}
              onValueChange={setMethodFilter}
            >
              <option value="all">Tous modes</option>
              <option value="cash">Espèces</option>
              <option value="card">Carte bancaire</option>
              <option value="transfer">Virement</option>
              <option value="cheque">Chèque</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="mb-1.5 block text-foreground" htmlFor="dateFrom">Date début</Label>
            <Input
              id="dateFrom"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label className="mb-1.5 block text-foreground" htmlFor="dateTo">Date fin</Label>
            <Input
              id="dateTo"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setStatusFilter('all');
              setMethodFilter('all');
              setDateFrom('');
              setDateTo('');
            }}
          >
            Réinitialiser
          </Button>
        </div>

        <PaymentTable
          payments={filteredPayments}
          invoices={invoices}
          isLoading={isLoadingPayments}
          onEdit={(payment) => {
            console.log('Edit payment:', payment);
          }}
          onDelete={(id) => {
            console.log('Delete payment:', id);
          }}
        />
      </div>
    </DashboardLayout>
  );
}