'use client';

import { BellRing, Search } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AlertsList } from '@/components/dashboard/AlertsList';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function AlertsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C9973F]/10 text-[#8F6B1F]">
              <BellRing className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-foreground">
                Alertes
              </h1>
              <p className="text-sm text-muted-foreground">Gérez et surveillez vos alertes</p>
            </div>
          </div>
          <Button variant="outline" className="focus-visible:ring-primary">
            Marquer tout lu
          </Button>
        </div>

        <div className="rounded-2xl border border-border border-l-4 border-l-[#C9973F] bg-card p-4 text-sm text-muted-foreground shadow-soft sm:p-5">
          Cette page rassemble les points d’attention de votre comptabilité
          (factures en retard, soldes faibles, échéances à venir) pour que vous
          puissiez les traiter rapidement.
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              placeholder="Rechercher une alerte..."
              className="border-border bg-white pl-9 focus-visible:ring-primary"
              aria-label="Rechercher"
            />
          </div>
          <Badge variant="default" className="gap-1.5 bg-[#C9973F]/10 text-[#8F6B1F]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C9973F]" aria-hidden="true" />
            5 ouvertes
          </Badge>
          <Badge variant="secondary" className="gap-1.5 bg-emerald-50 text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            2 résolues
          </Badge>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-6">
          <AlertsList />
        </div>
      </div>
    </DashboardLayout>
  );
}
