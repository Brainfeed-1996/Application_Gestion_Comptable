'use client';

import { useMemo } from 'react';
import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency } from '@/lib/formatters';
import BarChart from '@/components/charts/bar-chart';

interface IncomeExpenseMiniProps {
  data?: { label: string; income: number; expense: number }[];
  title?: string;
}

const DEFAULT_DATA: { label: string; income: number; expense: number }[] = [
  { label: 'Jan', income: 42000, expense: 28000 },
  { label: 'Fév', income: 38000, expense: 31000 },
  { label: 'Mar', income: 45000, expense: 29500 },
  { label: 'Avr', income: 51000, expense: 33000 },
  { label: 'Mai', income: 47000, expense: 30500 },
  { label: 'Jun', income: 54000, expense: 32000 },
];

export function IncomeExpenseMini({
  data = DEFAULT_DATA,
  title = 'Revenus vs Dépenses',
}: IncomeExpenseMiniProps) {
  const chartData = useMemo(
    () =>
      data.flatMap((d) => [
        { label: d.label, value: d.income },
        { label: d.label, value: -d.expense },
      ]),
    [data]
  );

  const totalIncome = useMemo(
    () => data.reduce((s, d) => s + d.income, 0),
    [data]
  );
  const totalExpense = useMemo(
    () => data.reduce((s, d) => s + d.expense, 0),
    [data]
  );
  const net = totalIncome - totalExpense;

  return (
    <Card className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md">
      <CardHeader>
        <CardTitle className="text-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-4 grid grid-cols-3 gap-4">
          <div className="rounded-xl bg-muted/50 p-3">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Revenus</p>
            </div>
            <p className="mt-1 text-sm font-bold tabular-nums text-emerald-600">
              {formatFrenchCurrency(totalIncome)}
            </p>
          </div>
          <div className="rounded-xl bg-muted/50 p-3">
            <div className="flex items-center gap-1.5">
              <TrendingDown className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Dépenses</p>
            </div>
            <p className="mt-1 text-sm font-bold tabular-nums text-rose-600">
              {formatFrenchCurrency(totalExpense)}
            </p>
          </div>
          <div className="rounded-xl bg-muted/50 p-3">
            <div className="flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Net</p>
            </div>
            <p
              className={cn(
                'mt-1 text-sm font-bold tabular-nums',
                net >= 0 ? 'text-emerald-600' : 'text-rose-600'
              )}
            >
              {formatFrenchCurrency(net)}
            </p>
          </div>
        </div>

        <BarChart
          data={chartData}
          height={220}
          showValues={false}
          orientation="horizontal"
        />

        <div className="mt-4 flex items-center justify-center gap-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-primary/100" aria-hidden="true" />
            Revenus
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-rose-500" aria-hidden="true" />
            Dépenses
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default IncomeExpenseMini;
