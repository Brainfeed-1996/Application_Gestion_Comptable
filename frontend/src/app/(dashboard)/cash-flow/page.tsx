'use client';

import { useState } from 'react';
import { ArrowDownCircle, ArrowUpCircle, Download, Scale } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CashFlowChart } from '@/components/dashboard/CashFlowChart';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';

const PERIODS = [
  { value: 'week', label: 'Cette semaine' },
  { value: 'month', label: 'Ce mois' },
  { value: 'quarter', label: 'Ce trimestre' },
  { value: 'year', label: 'Cette année' },
];

const SUMMARY_CARDS = [
  {
    label: 'Entrants',
    value: '45 200,00 €',
    icon: ArrowDownCircle,
    pastille: 'bg-primary/10 text-primary',
    valueClass: 'text-primary',
  },
  {
    label: 'Sortants',
    value: '28 750,00 €',
    icon: ArrowUpCircle,
    pastille: 'bg-[#C9973F]/10 text-[#8F6B1F]',
    valueClass: 'text-[#8F6B1F]',
  },
  {
    label: 'Solde net',
    value: '16 450,00 €',
    icon: Scale,
    pastille: 'bg-primary/10 text-primary',
    valueClass: 'text-primary',
  },
];

export default function CashFlowPage() {
  const [period, setPeriod] = useState('month');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Scale className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-foreground">
                Flux de trésorerie
              </h1>
              <p className="text-sm text-muted-foreground">
                Suivez vos entrants et sortants de trésorerie
              </p>
            </div>
          </div>
          <div className="w-44 sm:w-52">
            <Select
              value={period}
              onValueChange={setPeriod}
              aria-label="Période"
              className="border-border bg-white focus-visible:ring-primary"
            >
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="rounded-2xl border border-border border-l-4 border-l-[#C9973F] bg-card p-4 text-sm text-muted-foreground shadow-soft sm:p-5">
          Cette page montre ce qui entre et ce qui sort de vos comptes sur la
          période choisie, pour anticiper vos échéances et garder une trésorerie
          saine.
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SUMMARY_CARDS.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-lifted"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                <span
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full',
                    card.pastille,
                  )}
                >
                  <card.icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p
                className={cn(
                  'mt-2 font-display text-3xl font-bold tabular-nums tracking-tight',
                  card.valueClass,
                )}
              >
                {card.value}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-6">
          <CashFlowChart period={period} />
        </div>

        <Button variant="outline" className="gap-2 focus-visible:ring-primary">
          <Download className="h-4 w-4" aria-hidden="true" />
          Exporter
        </Button>
      </div>
    </DashboardLayout>
  );
}
