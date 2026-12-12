'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PaymentForm } from '@/components/payments/payment-form';
import { usePayments } from '@/hooks/use-payments';
import { useInvoices } from '@/hooks/use-invoices';
import type { PaymentCreate } from '@/types/payment';

export default function NewPaymentPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const { create } = usePayments();
  const { invoices } = useInvoices();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        Chargement...
      </div>
    );
  }

  const handleSubmit = (data: PaymentCreate) => {
    create.mutate(data, {
      onSuccess: () => {
        router.push('/payments');
      },
    });
  };

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div>
          <h2 className="text-[28px] font-bold tracking-tight text-slate-900">Nouveau paiement</h2>
          <p className="text-sm text-slate-500 mt-1">Enregistrer un paiement reçu sur une facture</p>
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