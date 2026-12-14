"use client";

import { safeNumber } from "@/lib/utils/charts";

export interface BarSeriesValue {
  value: number;
  color?: string;
  label?: string;
}

export interface BarGroup {
  label: string;
  values: BarSeriesValue[];
}

interface BarChartProps {
  data?: { label: string; value: number }[];
  /** Grouped bars: one group per x label, several coloured bars inside. */
  groups?: BarGroup[];
  /** Optional line overlaid on the same scale (e.g. net par mois). */
  netSeries?: { label: string; value: number }[];
  height?: number;
  showValues?: boolean;
  color?: string;
  orientation?: "vertical" | "horizontal";
  formatValue?: (value: number) => string;
  emptyMessage?: string;
}

export default function BarChart({
  data,
  groups,
  netSeries,
  height = 320,
  showValues = true,
  color = "#0E7A5F",
  orientation = "vertical",
  formatValue,
  emptyMessage = "Aucune donnée",
}: BarChartProps) {
  void orientation;
  const fmt = formatValue ?? ((v: number) => v.toLocaleString("fr-FR", { maximumFractionDigits: 0 }));

  const rows: BarGroup[] = groups && groups.length > 0
    ? groups.map((g) => ({
        label: String(g.label ?? "—"),
        values: (g.values ?? []).map((v) => ({ value: safeNumber(v.value), color: v.color, label: v.label })),
      }))
    : (Array.isArray(data) ? data : []).map((d) => ({
        label: String(d?.label ?? "—"),
        values: [{ value: safeNumber(d?.value), color }],
      }));

  const allValues = rows.flatMap((r) => r.values.map((v) => v.value));
  const netValues = (netSeries ?? []).map((n) => safeNumber(n.value));
  const hasAny = allValues.some((v) => v !== 0) || netValues.some((v) => v !== 0);

  if (rows.length === 0 || !hasAny) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-dashed border-border bg-muted/50 px-4 text-center text-sm text-muted-foreground"
        style={{ height }}
        role="status"
      >
        {emptyMessage}
      </div>
    );
  }

  const min = Math.min(0, ...allValues, ...netValues);
  const max = Math.max(0, ...allValues, ...netValues);
  const range = max - min || 1;

  const padding = { top: 24, bottom: 34 };
  const plotH = Math.max(40, height - padding.top - padding.bottom);
  const baselineY = padding.top + plotH;
  const zeroY = padding.top + plotH - ((0 - min) / range) * plotH;
  const yFor = (v: number) => padding.top + plotH - ((v - min) / range) * plotH;

  const maxBars = Math.max(1, ...rows.map((r) => r.values.length));
  const slotW = maxBars > 1 ? 76 : 64;
  const gap = 14;
  const innerGap = 3;
  const barW = Math.max(8, (slotW - innerGap * (maxBars - 1)) / maxBars);
  const totalWidth = rows.length * slotW + gap * 2 + (rows.length - 1) * gap;

  const netPoints = (netSeries ?? []).map((n, i) => {
    const cx = gap + i * (slotW + gap) + slotW / 2;
    return { x: cx, y: yFor(safeNumber(n.value)), label: n.label, value: safeNumber(n.value) };
  });

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${totalWidth} ${height}`}
        className="w-full"
        style={{ height, minWidth: Math.min(totalWidth, 560) }}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={rows.map((r) => `${r.label} : ${r.values.map((v) => fmt(v.value)).join(", ")}`).join(" | ")}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((f) => {
          const y = padding.top + f * plotH;
          const isZero = Math.abs(y - zeroY) < 0.5;
          return (
            <line
              key={f}
              x1={0}
              y1={y}
              x2={totalWidth}
              y2={y}
              stroke={isZero ? "currentColor" : "#E7E0D2"}
              strokeWidth={isZero ? 1.4 : 1}
              opacity={isZero ? 0.45 : 1}
              className={isZero ? "text-foreground" : undefined}
            />
          );
        })}

        {rows.map((row, i) => {
          const groupX = gap + i * (slotW + gap);
          return (
            <g key={`${row.label}-${i}`}>
              {row.values.map((v, j) => {
                const x = groupX + j * (barW + innerGap);
                const yTop = yFor(Math.max(v.value, 0));
                const yBot = yFor(Math.min(v.value, 0));
                const barH = Math.max(1, Math.abs(yBot - yTop));
                const labelY = v.value >= 0 ? yTop - 5 : yBot + 14;
                return (
                  <g key={j}>
                    <rect
                      x={x}
                      y={yTop}
                      width={barW}
                      height={barH}
                      fill={v.color ?? color}
                      rx={3}
                      className="transition-all duration-300 hover:opacity-80"
                    >
                      <title>{`${row.label}${v.label ? ` — ${v.label}` : ""} : ${fmt(v.value)}`}</title>
                    </rect>
                    {showValues && (
                      <text
                        x={x + barW / 2}
                        y={labelY}
                        textAnchor="middle"
                        className="fill-foreground"
                        style={{ fontSize: 11, pointerEvents: "none" }}
                      >
                        {fmt(v.value)}
                      </text>
                    )}
                  </g>
                );
              })}
              <text
                x={groupX + slotW / 2}
                y={baselineY + 18}
                textAnchor="middle"
                className="fill-muted-foreground"
                style={{ fontSize: 11 }}
              >
                {row.label}
              </text>
            </g>
          );
        })}

        {netPoints.length > 1 && (
          <g>
            <polyline
              points={netPoints.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke="#C9973F"
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {netPoints.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={3.5} fill="#fff" stroke="#C9973F" strokeWidth={2}>
                <title>{`${p.label} — Net : ${fmt(p.value)}`}</title>
              </circle>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
