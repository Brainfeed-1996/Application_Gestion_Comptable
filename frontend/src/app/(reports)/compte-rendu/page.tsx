'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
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
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [period, setPeriod] = useState('q3');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-3 text-slate-500">
        <span className="h-6 w-6 animate-spin rounded-full border-b-2 border-indigo-600" aria-hidden="true" />
        Chargement...
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900">Compte de résultat</h2>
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
        <CRReport />
      </div>
    </DashboardLayout>
  );
}
