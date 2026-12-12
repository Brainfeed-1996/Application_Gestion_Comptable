'use client';

import { useMemo } from 'react';
import { ArrowRight, Landmark, Scale, WalletCards } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency } from '@/lib/formatters';
import LineChart from '@/components/charts/line-chart';

interface BilanDashboardWidgetProps {
  actif?: number;
  passif?: number;
  netWorthTrend?: { label: string; value: number }[];
  href?: string;
}

const DEFAULT_TREND: { label: string; value: number }[] = [
  { label: 'Jan', value: 12500 },
  { label: 'Fév', value: 18200 },
  { label: 'Mar', value: 15400 },
  { label: 'Avr', value: 22100 },
  { label: 'Mai', value: 19800 },
  { label: 'Jun', value: 24300 },
];

export function BilanDashboardWidget({
  actif = 85420,
  passif = 61120,
  netWorthTrend = DEFAULT_TREND,
  href = '/bilan',
}: BilanDashboardWidgetProps) {
  const netWorth = useMemo(() => actif - passif, [actif, passif]);
  const isPositive = netWorth >= 0;

  return (
    <Card className="rounded-2xl border-slate-200/80 shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <Landmark className="h-4 w-4" aria-hidden="true" />
          </span>
          <CardTitle className="text-slate-900">Bilan</CardTitle>
        </div>
        <Badge
          variant={isPositive ? 'success' : 'error'}
          className={cn(
            'gap-1.5 text-xs',
            isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700',
          )}
        >
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              isPositive ? 'bg-emerald-500' : 'bg-rose-500',
            )}
            aria-hidden="true"
          />
          {isPositive ? 'Équilibré' : 'Déséquilibré'}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center gap-1.5">
              <WalletCards className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              <p className="text-xs text-slate-500">Actif</p>
            </div>
            <p className="mt-1 text-sm font-bold tabular-nums text-indigo-600">
              {formatFrenchCurrency(actif)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center gap-1.5">
              <Landmark className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
              <p className="text-xs text-slate-500">Passif</p>
            </div>
            <p className="mt-1 text-sm font-bold tabular-nums text-violet-600">
              {formatFrenchCurrency(passif)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <p className="text-xs text-slate-500">Net</p>
            </div>
            <p
              className={cn(
                'mt-1 text-sm font-bold tabular-nums',
                isPositive ? 'text-emerald-600' : 'text-rose-600'
              )}
            >
              {formatFrenchCurrency(netWorth)}
            </p>
          </div>
        </div>

        <LineChart
          data={netWorthTrend}
          height={160}
          showArea={true}
          color={isPositive ? '#10b981' : '#f43f5e'}
          showPoints={false}
        />

        <a
          href={href}
          aria-label="Voir le bilan complet"
          className={cn(
            'mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2'
          )}
        >
          Voir le bilan complet
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </CardContent>
    </Card>
  );
}

export default BilanDashboardWidget;
