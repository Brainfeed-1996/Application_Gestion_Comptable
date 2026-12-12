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
    pastille: 'bg-emerald-50 text-emerald-600',
    valueClass: 'text-emerald-600',
  },
  {
    label: 'Sortants',
    value: '28 750,00 €',
    icon: ArrowUpCircle,
    pastille: 'bg-rose-50 text-rose-600',
    valueClass: 'text-rose-600',
  },
  {
    label: 'Solde net',
    value: '16 450,00 €',
    icon: Scale,
    pastille: 'bg-indigo-50 text-indigo-600',
    valueClass: 'text-indigo-600',
  },
];

export default function CashFlowPage() {
  const [period, setPeriod] = useState('month');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Scale className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900">
                Flux de trésorerie
              </h1>
              <p className="text-sm text-slate-500">
                Suivez vos entrants et sortants de trésorerie
              </p>
            </div>
          </div>
          <div className="w-44 sm:w-52">
            <Select
              value={period}
              onValueChange={setPeriod}
              aria-label="Période"
              className="border-slate-200 bg-white focus-visible:ring-indigo-600"
            >
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SUMMARY_CARDS.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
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
                  'mt-2 text-3xl font-bold tabular-nums tracking-tight',
                  card.valueClass,
                )}
              >
                {card.value}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
          <CashFlowChart period={period} />
        </div>

        <Button variant="outline" className="gap-2 focus-visible:ring-indigo-600">
          <Download className="h-4 w-4" aria-hidden="true" />
          Exporter
        </Button>
      </div>
    </DashboardLayout>
  );
}
