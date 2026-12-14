"use client";

import { TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatFrenchCurrency } from "@/lib/formatters";

interface CashFlowChartDataProps {
  data: { month: string; income: number; expense: number; net: number }[];
  isLoading?: boolean;
}

const INCOME_COLOR = "#0E7A5F";
const EXPENSE_COLOR = "#C9973F";
const NET_COLOR = "#3B82F6";

function formatMonthLabel(month: string): string {
  if (!month) return "";
  const [year, monthNum] = month.split("-");
  if (!year || !monthNum) return month;
  const date = new Date(Number(year), Number(monthNum) - 1);
  return new Intl.DateTimeFormat("fr-FR", { month: "short", year: "2-digit" }).format(date);
}

export function CashFlowChartData({ data, isLoading }: CashFlowChartDataProps) {
  const chartData = data ?? [];

  if (isLoading) {
    return (
      <Card className="rounded-2xl border-border shadow-sm animate-pulse">
        <CardContent className="pt-4 pb-4">
          <div className="h-4 w-1/4 rounded bg-muted mb-6" />
          <div className="h-64 rounded bg-muted" />
          <div className="mt-4 grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="rounded-2xl border-border shadow-sm">
                <CardContent className="pt-4">
                  <div className="h-3 w-3/4 rounded bg-muted mb-2" />
                  <div className="h-6 w-1/2 rounded bg-muted" />
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (chartData.length === 0) {
    return (
      <Card className="rounded-2xl border-dashed border-border bg-muted/50 shadow-none">
        <CardContent className="flex flex-col items-center gap-3 px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Wallet className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">
            Aucune donnée de flux disponible pour la période sélectionnée.
          </p>
        </CardContent>
      </Card>
    );
  }

  const maxValue = Math.max(
    1,
    ...chartData.flatMap((d) => [d.income, d.expense, Math.abs(d.net)])
  );
  const totalInflows = chartData.reduce((s, d) => s + d.income, 0);
  const totalOutflows = chartData.reduce((s, d) => s + d.expense, 0);
  const totalNet = totalInflows - totalOutflows;

  const chartHeight = 220;
  const chartWidth = Math.max(600, chartData.length * 80);
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const plotWidth = chartWidth - padding.left - padding.right;
  const plotHeight = chartHeight - padding.top - padding.bottom;
  const barCount = chartData.length;
  const groupWidth = plotWidth / barCount;
  const barWidth = Math.min(24, groupWidth * 0.35);
  const barGap = (groupWidth - barWidth * 2) / 3;
  const netLineWidth = 2;

  const getY = (value: number) =>
    padding.top + plotHeight - (value / maxValue) * plotHeight;
  const getX = (index: number, barIndex: number) =>
    padding.left + index * groupWidth + barGap + barIndex * (barWidth + barGap);
  const getNetX = (index: number) =>
    padding.left + index * groupWidth + groupWidth / 2;

  const netPoints = chartData.map((d, i) => ({
    x: getNetX(i),
    y: getY(d.net),
  }));

  const netPath = netPoints.length > 1
    ? netPoints
        .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(" ")
    : "";

  return (
    <Card className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md md:col-span-2">
      <CardContent className="pt-4 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex gap-4 text-sm text-foreground">
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded" style={{ backgroundColor: INCOME_COLOR }} aria-hidden="true" />
              <span>Revenus</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded" style={{ backgroundColor: EXPENSE_COLOR }} aria-hidden="true" />
              <span>Dépenses</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-3 w-3 rounded" style={{ backgroundColor: NET_COLOR }} aria-hidden="true" />
              <span>Net</span>
            </div>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full"
          role="img"
          aria-label={`Graphique flux de trésorerie: entrants ${formatFrenchCurrency(totalInflows)}, sortants ${formatFrenchCurrency(totalOutflows)}, net ${formatFrenchCurrency(totalNet)}`}
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding.top + plotHeight * ratio;
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={chartWidth - padding.right}
                  y2={y}
                  stroke="#E7E0D2"
                  strokeWidth="1"
                />
                <text
                  x={padding.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#78716C"
                >
                  {formatFrenchCurrency(maxValue * (1 - ratio))}
                </text>
              </g>
            );
          })}

          {/* Zero line */}
          <line
            x1={padding.left}
            y1={getY(0)}
            x2={chartWidth - padding.right}
            y2={getY(0)}
            stroke="#C9973F"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.5"
          />

          {/* Bars */}
          {chartData.map((d, i) => (
            <g key={d.month}>
              {/* Income bar */}
              <rect
                x={getX(i, 0)}
                y={getY(d.income)}
                width={barWidth}
                height={Math.max(0, plotHeight - (getY(d.income) - padding.top))}
                fill={INCOME_COLOR}
                rx={3}
              />
              {/* Expense bar */}
              <rect
                x={getX(i, 1)}
                y={getY(-d.expense)}
                width={barWidth}
                height={Math.max(0, plotHeight - (getY(-d.expense) - padding.top))}
                fill={EXPENSE_COLOR}
                rx={3}
              />
              {/* Month label */}
              <text
                x={padding.left + i * groupWidth + groupWidth / 2}
                y={chartHeight - padding.bottom + 18}
                textAnchor="middle"
                fontSize="10"
                fill="#78716C"
              >
                {formatMonthLabel(d.month)}
              </text>
            </g>
          ))}

          {/* Net line */}
          {netPath && (
            <path
              d={netPath}
              fill="none"
              stroke={NET_COLOR}
              strokeWidth={netLineWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Net points */}
          {netPoints.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={4}
              fill="#fff"
              stroke={NET_COLOR}
              strokeWidth={2}
            />
          ))}
        </svg>

        <div className="mt-4 grid grid-cols-3 gap-4">
          <Card className="rounded-2xl border-border shadow-sm">
            <CardContent className="pt-4">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5" style={{ color: INCOME_COLOR }} aria-hidden="true" />
                <p className="text-xs text-muted-foreground">Total Revenus</p>
              </div>
              <p className="text-lg font-bold tabular-nums" style={{ color: INCOME_COLOR }}>
                {formatFrenchCurrency(totalInflows)}
              </p>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border shadow-sm">
            <CardContent className="pt-4">
              <div className="flex items-center gap-1.5">
                <TrendingDown className="h-3.5 w-3.5" style={{ color: EXPENSE_COLOR }} aria-hidden="true" />
                <p className="text-xs text-muted-foreground">Total Dépenses</p>
              </div>
              <p className="text-lg font-bold tabular-nums" style={{ color: EXPENSE_COLOR }}>
                {formatFrenchCurrency(totalOutflows)}
              </p>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border shadow-sm">
            <CardContent className="pt-4">
              <div className="flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5" style={{ color: NET_COLOR }} aria-hidden="true" />
                <p className="text-xs text-muted-foreground">Net</p>
              </div>
              <p
                className={cn(
                  "text-lg font-bold tabular-nums",
                  totalNet >= 0 ? "text-emerald-600" : "text-rose-600"
                )}
              >
                {formatFrenchCurrency(totalNet)}
              </p>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  );
}

export default CashFlowChartData;