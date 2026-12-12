'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export type ChartKind = 'line' | 'bar' | 'pie' | 'doughnut';

export interface ChartDataset {
  label?: string;
  data?: Array<number | string | null>;
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  [key: string]: unknown;
}

export interface ChartDataLike {
  labels?: string[];
  datasets?: ChartDataset[];
  [key: string]: unknown;
}

export interface ChartProps {
  type: ChartKind;
  data: ChartDataLike;
  options?: Record<string, unknown>;
  loading?: boolean;
  height?: number | string;
  className?: string;
  ariaLabel?: string;
}

export function Chart({ type, data, loading = false, height = 320, className, ariaLabel = 'Graphique' }: ChartProps) {
  const labels = data?.labels ?? [];
  const dataset = data?.datasets?.[0];
  const values = dataset?.data ?? [];
  const numeric = values.map((v) => (typeof v === 'number' ? v : Number(v ?? 0)) || 0);
  const max = Math.max(...numeric.map((v) => Math.abs(v)), 1);
  const color =
    typeof dataset?.backgroundColor === 'string'
      ? dataset.backgroundColor
      : typeof dataset?.borderColor === 'string'
        ? dataset.borderColor
        : '#0E7A5F';

  return (
    <div
      className={cn('relative w-full rounded-xl border border-border bg-card p-2 shadow-warm', className)}
      aria-busy={loading || undefined}
      aria-label={ariaLabel}
      role="img"
    >
      {loading ? (
        <div
          role="status"
          aria-label="Chargement du graphique"
          className="flex h-full min-h-[12rem] items-center justify-center rounded-lg bg-muted"
        >
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent text-primary" />
        </div>
      ) : (
        <div
          style={{ height: typeof height === 'number' ? `${height}px` : height }}
          className="flex w-full flex-col justify-end gap-2 overflow-hidden"
        >
          {dataset?.label ? <p className="text-sm font-medium text-muted-foreground">{dataset.label}</p> : null}
          <div className="flex flex-1 items-end gap-2">
            {numeric.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune donnée</p>
            ) : (
              numeric.map((value, i) => (
                <div key={i} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${labels[i] ?? i} : ${value}`}>
                  <span className="text-xs text-muted-foreground">{value}</span>
                  <div
                    className="w-full rounded-t"
                    style={{
                      backgroundColor: color,
                      height: `${Math.max(2, (Math.abs(value) / max) * 100)}%`,
                      minHeight: 4,
                    }}
                  />
                  <span className="w-full truncate text-center text-xs text-muted-foreground">{labels[i] ?? i}</span>
                </div>
              ))
            )}
          </div>
          <span className="sr-only">{`Graphique de type ${type}`}</span>
        </div>
      )}
    </div>
  );
}
