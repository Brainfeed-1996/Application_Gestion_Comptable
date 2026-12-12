'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { InvoicesTable } from '@/components/invoices/InvoicesTable';
import { QuoteEditor } from '@/components/invoices/QuoteEditor';
import { Button } from '@/components/ui/button';
import { Lightbulb } from 'lucide-react';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle } from '@/components/ui/modal';

export default function QuotesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Devis</h2>
            <p className="text-sm text-muted-foreground mt-1">Gérez vos devis et propositions</p>
          </div>
          <Modal>
            <ModalTrigger asChild>
              <Button>Nouveau devis</Button>
            </ModalTrigger>
            <ModalContent className="max-w-3xl max-h-[90vh] overflow-auto">
              <ModalHeader><ModalTitle>Nouveau devis</ModalTitle></ModalHeader>
              <QuoteEditor onSubmit={() => {}} onCancel={() => {}} />
            </ModalContent>
          </Modal>
        </div>

        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Préparez vos propositions chiffrées ligne par ligne : client, prestations, quantités et prix — les totaux se calculent au fur et à mesure. Cliquez sur « Nouveau devis » pour commencer.
          </p>
        </div>

        <InvoicesTable invoices={[]} isLoading={false} />

        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h3 className="font-display font-semibold tracking-tight text-foreground mb-4">Conversion devis → facture</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Zone prévue pour transformer un devis accepté par votre client en facture.
          </p>
          <Button variant="outline">Convertir en facture</Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
