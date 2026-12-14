"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, safeNumber } from "@/lib/utils/charts";

export interface WaterfallEntry {
  label: string;
  value: number;
}

export interface BilanWaterfallProps {
  data: WaterfallEntry[];
  currency?: string;
  height?: number;
  className?: string;
}

export default function BilanWaterfall({
  data,
  currency = "EUR",
  height = 350,
  className = "",
}: BilanWaterfallProps) {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return null;
    const clean = data.map((d) => ({ label: String(d?.label ?? "—"), value: safeNumber(d?.value) }));
    if (clean.every((d) => d.value === 0)) return null;

    let cumulative = 0;
    const entries = clean.map((d) => {
      const start = cumulative;
      cumulative += d.value;
      return {
        label: d.label,
        value: d.value,
        start,
        end: cumulative,
      };
    });

    const allValues = entries.flatMap((e) => [e.start, e.end]);
    const min = Math.min(...allValues, 0);
    const max = Math.max(...allValues, 0);
    const range = max - min || 1;

    return { entries, min, max, range };
  }, [data]);

  if (!chartData) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-slate-50 px-6 text-center text-sm text-slate-500`} style={{ height }}>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary shadow-sm" aria-hidden="true">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 20V10m8 10V4m8 16v-7" /></svg>
        </span>
        Aucune donnée
      </div>
    );
  }

  const { entries, min, range } = chartData;
  const chartH = height - 60;
  const chartW = 600;
  const padding = { top: 20, right: 20, bottom: 50, left: 60 };
  const plotW = chartW - padding.left - padding.right;
  const plotH = chartH - padding.top - padding.bottom;
  const barWidth = Math.min(60, (plotW / entries.length) * 0.6);
  const gap = (plotW - entries.length * barWidth) / (entries.length + 1);

  const getY = (v: number) =>
    padding.top + plotH - ((v - min) / range) * plotH;

  return (
    <div className={`w-full ${className}`}>
      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="text-slate-900">
            Évolution du Bilan
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full"
              style={{ height }}
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const y = padding.top + plotH - f * plotH;
                return (
                  <g key={f}>
                    <line
                      x1={padding.left}
                      y1={y}
                      x2={chartW - padding.right}
                      y2={y}
                      stroke="#e5e7eb"
                      strokeWidth={1}
                    />
                    <text
                      x={padding.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500"
                      style={{ fontSize: 10 }}
                    >
                      {((min + f * range) / 1000).toFixed(0)}k
                    </text>
                  </g>
                );
              })}

              {/* Bars and connectors */}
              {entries.map((entry, i) => {
                const x = padding.left + gap + i * (barWidth + gap);
                const isPositive = entry.value >= 0;
                const barColor = isPositive ? "#10b981" : "#f43f5e";
                const y1 = getY(entry.start);
                const y2 = getY(entry.end);
                const barH = Math.abs(y2 - y1);
                const baseY = isPositive ? y1 : y2;

                return (
                  <g key={entry.label}>
                    {/* Connector line from previous bar */}
                    {i > 0 && (
                      <line
                        x1={padding.left + gap + (i - 1) * (barWidth + gap) + barWidth}
                        y1={getY(entries[i - 1].end)}
                        x2={x}
                        y2={getY(entry.start)}
                        stroke="#9ca3af"
                        strokeWidth={1}
                        strokeDasharray="4 2"
                      />
                    )}
                    {/* Bar */}
                    <rect
                      x={x}
                      y={baseY}
                      width={barWidth}
                      height={Math.max(barH, 1)}
                      fill={barColor}
                      rx={3}
                      className="transition-all duration-300 hover:opacity-80"
                    />
                    {/* Value label */}
                    <text
                      x={x + barWidth / 2}
                      y={isPositive ? baseY - 6 : baseY + barH + 14}
                      textAnchor="middle"
                      className="fill-slate-700"
                      style={{ fontSize: 10, fontWeight: 600 }}
                    >
                      {formatCurrency(entry.value, currency)}
                    </text>
                    {/* X label */}
                    <text
                      x={x + barWidth / 2}
                      y={chartH - padding.bottom + 18}
                      textAnchor="end"
                      className="fill-slate-600"
                      style={{ fontSize: 10 }}
                      transform={`rotate(-30, ${x + barWidth / 2}, ${chartH - padding.bottom + 18})`}
                    >
                      {entry.label}
                    </text>
                  </g>
                );
              })}

              {/* Running total line */}
              {entries.length > 1 && (
                <path
                  d={entries
                    .map((entry, i) => {
                      const x = padding.left + gap + i * (barWidth + gap) + barWidth / 2;
                      const y = getY(entry.end);
                      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth={2}
                  strokeDasharray="6 3"
                  opacity={0.6}
                />
              )}
            </svg>
          </div>

          {/* Legend */}
          <div className="mt-2 flex justify-center gap-6 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-emerald-500" />
              Augmentation
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm bg-rose-500" />
              Diminution
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-6 bg-primary" style={{ borderTop: "2px dashed #6366f1" }} />
              Total cumulé
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
