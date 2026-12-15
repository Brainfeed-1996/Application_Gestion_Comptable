'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PaymentForm } from '@/components/payments/payment-form';
import { usePayments } from '@/hooks/use-payments';
import { useInvoices } from '@/hooks/use-invoices';
import { useToast } from '@/components/ui/use-toast';
import type { PaymentCreate } from '@/types/payment';
import { Lightbulb } from 'lucide-react';

export default function NewPaymentPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const { create } = usePayments();
  const { invoices } = useInvoices();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Chargement...
      </div>
    );
  }

  const handleSubmit = (data: PaymentCreate) => {
    create.mutate(data, {
      onSuccess: () => {
        toast.success('Paiement créé');
        router.push('/payments');
      },
      onError: () => toast.error('Échec de la création du paiement'),
    });
  };

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div>
          <h2 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Nouveau paiement</h2>
          <p className="text-sm text-muted-foreground mt-1">Enregistrer un paiement reçu sur une facture</p>
        </div>
        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Enregistrez l’argent reçu pour une facture précise : sélectionnez la facture, ajustez le montant si le paiement est partiel, puis choisissez le mode. Le récapitulatif affiche le total dû avant l’enregistrement.
          </p>
        </div>
        <PaymentForm
          onSubmit={handleSubmit}
          onCancel={() => router.push('/payments')}
          invoices={invoices}
          isSubmitting={create.isPending}
        />
      </div>
    </DashboardLayout>
  );
}