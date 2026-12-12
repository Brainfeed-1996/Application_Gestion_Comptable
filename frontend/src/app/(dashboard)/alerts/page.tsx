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
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <BellRing className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900">
                Alertes
              </h1>
              <p className="text-sm text-slate-500">Gérez et surveillez vos alertes</p>
            </div>
          </div>
          <Button variant="outline" className="focus-visible:ring-indigo-600">
            Marquer tout lu
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              placeholder="Rechercher une alerte..."
              className="border-slate-200 bg-white pl-9 focus-visible:ring-indigo-600"
              aria-label="Rechercher"
            />
          </div>
          <Badge variant="default" className="gap-1.5 bg-amber-50 text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
            5 ouvertes
          </Badge>
          <Badge variant="secondary" className="gap-1.5 bg-emerald-50 text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            2 résolues
          </Badge>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
          <AlertsList />
        </div>
      </div>
    </DashboardLayout>
  );
}
