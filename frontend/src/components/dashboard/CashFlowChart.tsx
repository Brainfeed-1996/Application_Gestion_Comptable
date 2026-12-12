'use client';

import { TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency } from '@/lib/formatters';

const PERIODS = [
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'quarter', label: 'Trimestre' },
  { value: 'year', label: 'Année' },
];

interface CashFlowChartProps {
  period?: string;
  data?: { label: string; inflows: number; outflows: number }[];
}

export function CashFlowChart({ period = 'month', data }: CashFlowChartProps) {
  const chartData = data ?? [];

  if (chartData.length === 0) {
    return (
      <Card className="rounded-2xl border-dashed border-border bg-muted/50 shadow-none">
        <CardContent className="flex flex-col items-center gap-3 px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">
            Aucune donnée de flux chargée. Branchement à l’endpoint cash-flow en cours.
          </p>
        </CardContent>
      </Card>
    );
  }

  const maxValue = Math.max(
    ...chartData.map((d) => Math.max(d.inflows, d.outflows))
  );
  const chartHeight = 200;
  const chartWidth = 600;
  const padding = 40;
  const barWidth = chartData.length > 7 ? 20 : 40;
  const gap =
    (chartWidth - padding * 2 - barWidth * chartData.length) / (chartData.length + 1);

  const totalInflows = chartData.reduce((s, d) => s + d.inflows, 0);
  const totalOutflows = chartData.reduce((s, d) => s + d.outflows, 0);

  return (
    <div className="space-y-4" role="region" aria-label="Graphique flux de trésorerie">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-40 sm:w-48">
          <Select
            value={period}
            aria-label="Sélectionner la période du graphique"
            className="border-border bg-white focus-visible:ring-primary"
          >
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex gap-4 text-sm text-foreground">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-[#0E7A5F]" aria-hidden="true" />
            <span>Entrants</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded bg-[#C9973F]" aria-hidden="true" />
            <span>Sortants</span>
          </div>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="w-full"
        role="img"
        aria-label={`Graphique des flux: entrants ${formatFrenchCurrency(totalInflows)}, sortants ${formatFrenchCurrency(totalOutflows)}`}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padding + (chartHeight - padding * 2) * ratio;
          return (
            <g key={ratio}>
              <line
                x1={padding}
                y1={y}
                x2={chartWidth - padding}
                y2={y}
                stroke="#E7E0D2"
                strokeWidth="1"
              />
              <text x={padding - 5} y={y + 4} textAnchor="end" fontSize="10" fill="#78716C">
                {formatFrenchCurrency(maxValue * ratio)}
              </text>
            </g>
          );
        })}

        {chartData.map((d, i) => {
          const x = padding + gap + i * (barWidth + gap);
          const inflowHeight = (d.inflows / maxValue) * (chartHeight - padding * 2);
          const outflowHeight = (d.outflows / maxValue) * (chartHeight - padding * 2);

          return (
            <g key={d.label}>
              <rect
                x={x}
                y={padding + (chartHeight - padding * 2) - inflowHeight}
                width={barWidth / 2 - 2}
                height={inflowHeight}
                fill="#0E7A5F"
                rx="3"
              />
              <rect
                x={x + barWidth / 2 + 2}
                y={padding + (chartHeight - padding * 2) - outflowHeight}
                width={barWidth / 2 - 2}
                height={outflowHeight}
                fill="#C9973F"
                rx="3"
              />
              <text
                x={x + barWidth / 2}
                y={chartHeight - 10}
                textAnchor="middle"
                fontSize="10"
                fill="#78716C"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="grid grid-cols-3 gap-4">
        <Card className="rounded-2xl border-border shadow-sm">
          <CardContent className="pt-4">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Total Entrants</p>
            </div>
            <p className="text-lg font-bold tabular-nums text-emerald-600">{formatFrenchCurrency(totalInflows)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-sm">
          <CardContent className="pt-4">
            <div className="flex items-center gap-1.5">
              <TrendingDown className="h-3.5 w-3.5 text-[#8F6B1F]" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Total Sortants</p>
            </div>
            <p className="text-lg font-bold tabular-nums text-[#8F6B1F]">{formatFrenchCurrency(totalOutflows)}</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-sm">
          <CardContent className="pt-4">
            <div className="flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <p className="text-xs text-muted-foreground">Net</p>
            </div>
            <p
              className={cn(
                'text-lg font-bold tabular-nums',
                totalInflows - totalOutflows >= 0 ? 'text-emerald-600' : 'text-rose-600'
              )}
            >
              {formatFrenchCurrency(totalInflows - totalOutflows)}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
