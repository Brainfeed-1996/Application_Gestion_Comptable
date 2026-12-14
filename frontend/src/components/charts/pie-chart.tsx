"use client";

import { getChartColor, safeNumber } from "@/lib/utils/charts";

interface PieChartProps {
  data: { label: string; value: number }[];
  height?: number;
  showLabels?: boolean;
  showPercent?: boolean;
  innerRadius?: number;
  /** Couleurs explicites par tranche (défaut: palette cabinet). */
  colors?: string[];
  /** Libellé au centre (donut uniquement, innerRadius > 0). */
  centerLabel?: string;
  /** Valeur pré-formatée au centre ; sinon `formatValue(total)` si centerLabel fourni. */
  centerValue?: string;
  formatValue?: (value: number) => string;
  showLegend?: boolean;
  emptyMessage?: string;
}

const MIN_LABEL_PERCENT = 4;

export default function PieChart({
  data,
  height = 320,
  showLabels = true,
  showPercent = true,
  innerRadius = 0,
  colors,
  centerLabel,
  centerValue,
  formatValue,
  showLegend = true,
  emptyMessage = "Aucune donnée",
}: PieChartProps) {
  const clean = (Array.isArray(data) ? data : [])
    .map((d) => ({ label: String(d?.label ?? "—"), value: safeNumber(d?.value) }))
    .filter((d) => d.value > 0);

  const total = clean.reduce((sum, d) => sum + d.value, 0);

  if (clean.length === 0 || total <= 0) {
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

  const fmt = formatValue ?? ((v: number) => v.toLocaleString("fr-FR", { maximumFractionDigits: 2 }));
  const cx = 300;
  const cy = height / 2;
  const radius = Math.max(10, Math.min(cx, cy) - 20);
  const inner = Math.min(radius - 2, Math.max(0, (radius * innerRadius) / 100));

  let angle = -Math.PI / 2;

  const slices = clean.map((d, i) => {
    const fraction = d.value / total;
    const sliceAngle = fraction * Math.PI * 2;
    const startAngle = angle;
    const endAngle = angle + sliceAngle;
    const largeArc = sliceAngle > Math.PI ? 1 : 0;
    const isFull = fraction >= 0.999999;

    let path: string;
    if (isFull && inner > 0) {
      const ox1 = cx - radius;
      const ox2 = cx + radius;
      const ix1 = cx - inner;
      const ix2 = cx + inner;
      path =
        `M ${ox1} ${cy} A ${radius} ${radius} 0 1 0 ${ox2} ${cy} A ${radius} ${radius} 0 1 0 ${ox1} ${cy} Z ` +
        `M ${ix1} ${cy} A ${inner} ${inner} 0 1 1 ${ix2} ${cy} A ${inner} ${inner} 0 1 1 ${ix1} ${cy} Z`;
    } else {
      const x2 = cx + Math.cos(startAngle) * radius;
      const y2 = cy + Math.sin(startAngle) * radius;
      const x3 = cx + Math.cos(endAngle) * radius;
      const y3 = cy + Math.sin(endAngle) * radius;
      if (inner > 0) {
        const x1 = cx + Math.cos(startAngle) * inner;
        const y1 = cy + Math.sin(startAngle) * inner;
        const x4 = cx + Math.cos(endAngle) * inner;
        const y4 = cy + Math.sin(endAngle) * inner;
        path = `M ${x1} ${y1} L ${x2} ${y2} A ${radius} ${radius} 0 ${largeArc} 1 ${x3} ${y3} L ${x4} ${y4} A ${inner} ${inner} 0 ${largeArc} 0 ${x1} ${y1} Z`;
      } else if (isFull) {
        path = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 1 0 ${cx + radius} ${cy} A ${radius} ${radius} 0 1 0 ${cx - radius} ${cy} Z`;
      } else {
        path = `M ${x2} ${y2} A ${radius} ${radius} 0 ${largeArc} 1 ${x3} ${y3} L ${cx} ${cy} Z`;
      }
    }

    const midAngle = startAngle + sliceAngle / 2;
    const labelR = inner > 0 ? (radius + inner) / 2 : radius * 0.62;
    angle = endAngle;

    return {
      path,
      label: d.label,
      value: d.value,
      percent: fraction * 100,
      lx: cx + Math.cos(midAngle) * labelR,
      ly: cy + Math.sin(midAngle) * labelR,
      color: colors?.[i] ?? getChartColor(i),
    };
  });

  const showCenter = inner > 0 && (centerLabel !== undefined || centerValue !== undefined);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${cx * 2} ${height}`}
        className="w-full"
        style={{ height }}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={slices.map((s) => `${s.label} : ${fmt(s.value)} (${s.percent.toFixed(1)}%)`).join(", ")}
      >
        {slices.map((s, i) => (
          <g key={`${s.label}-${i}`}>
            <path
              d={s.path}
              fill={s.color}
              fillRule="evenodd"
              stroke="#fff"
              strokeWidth={2}
              className="transition-all duration-300 hover:opacity-80"
            >
              <title>{`${s.label} : ${fmt(s.value)} (${s.percent.toFixed(1).replace(".", ",")}%)`}</title>
            </path>
            {showLabels && s.percent >= MIN_LABEL_PERCENT && slices.length > 1 && (
              <text
                x={s.lx}
                y={s.ly}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-white"
                style={{ fontSize: 11, fontWeight: 600, pointerEvents: "none" }}
              >
                {showPercent ? `${s.percent.toFixed(1).replace(".", ",")}%` : s.label}
              </text>
            )}
          </g>
        ))}
        {showCenter && (
          <g style={{ pointerEvents: "none" }}>
            {centerLabel && (
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                className="fill-muted-foreground"
                style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.4 }}
              >
                {centerLabel}
              </text>
            )}
            <text
              x={cx}
              y={cy + 12}
              textAnchor="middle"
              className="fill-foreground"
              style={{ fontSize: 16, fontWeight: 700 }}
            >
              {centerValue ?? fmt(total)}
            </text>
          </g>
        )}
      </svg>
      {showLegend && (
        <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2">
          {slices.map((s, i) => (
            <li key={`${s.label}-${i}`} className="flex items-center gap-1.5 text-xs text-foreground">
              <span
                className="inline-block h-3 w-3 shrink-0 rounded-[4px]"
                style={{ backgroundColor: s.color }}
                aria-hidden="true"
              />
              <span className="max-w-[180px] truncate" title={s.label}>{s.label}</span>
              <span className="tabular-nums text-muted-foreground">
                ({fmt(s.value)} - {s.percent.toFixed(1).replace(".", ",")}%)
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
