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
import { useToast } from '@/components/ui/use-toast';
import type { Payment, PaymentCreate } from '@/types/payment';
import { Lightbulb, Plus } from 'lucide-react';

function paymentToCreate(payment: Payment): PaymentCreate {
  return {
    invoice_id: payment.invoice_id,
    amount: Number(payment.amount) || 0,
    method: payment.method ?? 'cash',
    payment_date:
      (payment.payment_date ?? '').slice(0, 10) || new Date().toISOString().split('T')[0],
    reference: payment.reference ?? '',
    notes: payment.notes ?? '',
  };
}

export default function PaymentsPage() {
  const { payments, isLoading: isLoadingPayments, create, update, remove } = usePayments();
  const { invoices } = useInvoices();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [deleting, setDeleting] = useState<Payment | null>(null);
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
    create.mutate(data, {
      onSuccess: () => {
        toast.success('Paiement créé');
        setCreateOpen(false);
      },
      onError: () => toast.error('Échec de la création du paiement'),
    });
  };

  const handleEditSubmit = (data: PaymentCreate) => {
    if (!editing) return;
    update.mutate(
      { id: editing.id, ...data },
      {
        onSuccess: () => {
          toast.success('Paiement mis à jour');
          setEditing(null);
        },
        onError: () => toast.error('Échec de la mise à jour du paiement'),
      }
    );
  };

  const handleDeleteConfirm = () => {
    if (!deleting) return;
    remove.mutate(deleting.id, {
      onSuccess: () => {
        toast.success('Paiement supprimé');
        setDeleting(null);
      },
      onError: () => toast.error('Échec de la suppression du paiement'),
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Paiements</h2>
            <p className="text-sm text-muted-foreground mt-1">Gérez vos paiements reçus</p>
          </div>
          <Modal open={createOpen} onOpenChange={setCreateOpen}>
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
                onCancel={() => setCreateOpen(false)}
                invoices={invoices}
                isSubmitting={create.isPending}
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
          onEdit={(payment) => setEditing(payment)}
          onDelete={(id) => {
            const target = payments.find((p) => p.id === id);
            if (target) setDeleting(target);
          }}
        />

        <Modal
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        >
          <ModalContent className="max-w-2xl max-h-[90vh] overflow-auto">
            <ModalHeader>
              <ModalTitle>Modifier le paiement</ModalTitle>
            </ModalHeader>
            {editing && (
              <PaymentForm
                key={editing.id}
                initialData={paymentToCreate(editing)}
                onSubmit={handleEditSubmit}
                onCancel={() => setEditing(null)}
                invoices={invoices}
                isSubmitting={update.isPending}
              />
            )}
          </ModalContent>
        </Modal>

        <Modal
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
        >
          <ModalContent className="max-w-md">
            <ModalHeader>
              <ModalTitle>Supprimer le paiement</ModalTitle>
            </ModalHeader>
            <p className="text-sm text-muted-foreground">
              Supprimer définitivement ce paiement ? Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleting(null)}
                disabled={remove.isPending}
              >
                Annuler
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteConfirm}
                disabled={remove.isPending}
              >
                {remove.isPending ? 'Suppression...' : 'Supprimer'}
              </Button>
            </div>
          </ModalContent>
        </Modal>
      </div>
    </DashboardLayout>
  );
}