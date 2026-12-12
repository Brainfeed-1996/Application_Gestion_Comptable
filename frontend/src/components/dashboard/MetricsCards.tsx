'use client';

import type { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency } from '@/lib/formatters';

interface Metric {
  label: string;
  value: number;
  change?: number;
  icon: ReactNode;
  color: 'default' | 'success' | 'warning' | 'destructive' | 'info';
}

interface MetricsCardsProps {
  metrics: Metric[];
}

const PASTILLE_CLASSES: Record<Metric['color'], string> = {
  default: 'bg-primary/10 text-primary',
  success: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-amber-50 text-amber-600',
  destructive: 'bg-rose-50 text-rose-600',
  info: 'bg-[#C9973F]/10 text-[#8F6B1F]',
};

export function MetricsCards({ metrics }: MetricsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4" role="region" aria-label="Statistiques clés">
      {metrics.map((metric) => (
        <Card
          key={metric.label}
          className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md"
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {metric.label}
            </CardTitle>
            <span
              aria-hidden="true"
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full [&>svg]:h-4 [&>svg]:w-4',
                PASTILLE_CLASSES[metric.color],
              )}
            >
              {metric.icon}
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
              {formatFrenchCurrency(metric.value)}
            </div>
            {metric.change !== undefined && (
              <p className={cn('text-xs mt-1 tabular-nums', metric.change >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                {metric.change >= 0 ? '↑' : '↓'} {Math.abs(metric.change)}%
                <span className="text-muted-foreground ml-1">vs période précédente</span>
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
