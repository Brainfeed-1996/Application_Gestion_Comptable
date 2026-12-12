'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CRReport } from '@/components/reports/CRReport';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';

const PERIODS = [
  { value: 'q1', label: 'T1 2026' },
  { value: 'q2', label: 'T2 2026' },
  { value: 'q3', label: 'T3 2026' },
  { value: 'q4', label: 'T4 2026' },
];

export default function CompteRenduPage() {
  const [period, setPeriod] = useState('q3');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Compte de résultat</h2>
            <p className="mt-1 text-sm text-slate-500">Revenus, dépenses et résultat net de la période sélectionnée.</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={period} onValueChange={setPeriod} aria-label="Période">
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </Select>
            <Button variant="outline">📄 PDF</Button>
            <Button variant="outline">📊 Excel</Button>
          </div>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Le compte de résultat résume une période : revenus moins dépenses égale bénéfice (ou perte). Il répond à la question simple : « ai-je gagné de l&apos;argent sur cette période ? »
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> choisissez la période, puis lisez les revenus, les dépenses et le résultat net dans le détail par catégorie.
            </p>
          </div>
        </div>

        <CRReport />
      </div>
    </DashboardLayout>
  );
}
