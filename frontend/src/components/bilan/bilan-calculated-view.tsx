'use client';

import { useMemo } from 'react';
import {
  CATEGORY_LABELS,
  type BalanceSheetCategory,
} from '@/lib/constants/balance-sheet';

interface BilanCalculatedViewProps {
  calculatedTotals: Record<string, number>;
  currency?: string;
  className?: string;
}

interface CategoryRowProps {
  label: string;
  amount: number;
  currency: string;
  highlight?: boolean;
  isTotal?: boolean;
  isPositive?: boolean;
  isNegative?: boolean;
}

function formatAmount(amount: number, currency: string): string {
  const formatted = Math.abs(amount).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} ${currency}`;
}

function CategoryRow({
  label,
  amount,
  currency,
  highlight = false,
  isTotal = false,
  isPositive = false,
  isNegative = false,
}: CategoryRowProps) {
  const baseClasses = 'flex items-center justify-between gap-3 py-2.5 px-4';
  const totalClasses = isTotal ? 'font-bold border-t border-border mt-1 bg-slate-50/70' : '';
  const highlightClasses = highlight ? '!bg-primary/10 font-semibold' : '';

  let amountColor = 'text-slate-900';
  if (isPositive) amountColor = 'text-emerald-600';
  if (isNegative) amountColor = 'text-rose-600';

  return (
    <div className={`${baseClasses} ${totalClasses} ${highlightClasses}`}>
      <span className={isTotal ? 'font-bold text-slate-900' : 'text-slate-700'}>{label}</span>
      <span className={`${amountColor} shrink-0 tabular-nums ${isTotal ? 'font-bold' : 'font-medium'}`}>
        {formatAmount(amount, currency)}
      </span>
    </div>
  );
}

export function BilanCalculatedView({
  calculatedTotals,
  currency = 'EUR',
  className = '',
}: BilanCalculatedViewProps) {
  const assets = useMemo(
    () => (calculatedTotals['actif'] as number | undefined) ?? 0,
    [calculatedTotals],
  );
  const liabilities = useMemo(
    () => (calculatedTotals['passif'] as number | undefined) ?? 0,
    [calculatedTotals],
  );
  const equity = useMemo(
    () => (calculatedTotals['capitaux_propres'] as number | undefined) ?? 0,
    [calculatedTotals],
  );

  const netWorth = useMemo(() => assets - liabilities, [assets, liabilities]);
  const totalPassif = useMemo(() => liabilities + equity, [liabilities, equity]);
  const isBalanced = useMemo(
    () => Math.abs(assets - totalPassif) < 0.01,
    [assets, totalPassif],
  );

  const categories = useMemo(() => {
    return (Object.keys(calculatedTotals) as BalanceSheetCategory[]).filter(
      (key) =>
        key !== 'actif' &&
        key !== 'passif' &&
        key !== 'capitaux_propres',
    );
  }, [calculatedTotals]);

  return (
    <div className={`w-full ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Actif column */}
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md">
          <div className="bg-primary px-4 py-3 text-white">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">
              Actif
            </h3>
          </div>
          <div className="divide-y divide-border">
            <CategoryRow
              label={CATEGORY_LABELS.actif}
              amount={assets}
              currency={currency}
              highlight
              isTotal
              isPositive={assets >= 0}
            />
            {categories.map((cat) => {
              const value = calculatedTotals[cat] as number | undefined;
              if (value === undefined) return null;
              return (
                <CategoryRow
                  key={cat}
                  label={cat}
                  amount={value}
                  currency={currency}
                />
              );
            })}
          </div>
        </div>

        {/* Passif column */}
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md">
          <div className="bg-[#C9973F] px-4 py-3 text-white">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">
              Passif
            </h3>
          </div>
          <div className="divide-y divide-border">
            <CategoryRow
              label={CATEGORY_LABELS.passif}
              amount={liabilities}
              currency={currency}
              highlight
              isTotal
            />
            <CategoryRow
              label={CATEGORY_LABELS.capitaux_propres}
              amount={equity}
              currency={currency}
            />
            <CategoryRow
              label="Total passif"
              amount={totalPassif}
              currency={currency}
              isTotal
              isPositive={totalPassif >= 0}
            />
          </div>
        </div>

        {/* Net worth / balance column */}
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md">
          <div
            className={`px-4 py-3 text-white ${
              isBalanced ? 'bg-emerald-600' : 'bg-rose-600'
            }`}
          >
            <h3 className="text-[11px] font-semibold uppercase tracking-wider">
              Bilan
            </h3>
          </div>
          <div className="divide-y divide-border">
            <CategoryRow
              label="Actif total"
              amount={assets}
              currency={currency}
            />
            <CategoryRow
              label="Passif total"
              amount={totalPassif}
              currency={currency}
            />
            <CategoryRow
              label="Résultat net"
              amount={netWorth}
              currency={currency}
              isTotal
              isPositive={netWorth >= 0}
              isNegative={netWorth < 0}
            />
            <div
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold ${
                isBalanced
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              <span aria-hidden="true">{isBalanced ? '✓' : '✗'}</span>
              {isBalanced ? 'Bilan équilibré' : 'Bilan déséquilibré'}
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-slate-500">
        Lecture rapide : l&apos;actif est ce que votre entreprise possède, le passif ce qu&apos;elle doit, et les capitaux propres ce qui lui appartient. Quand le bilan est équilibré, actif et passif + capitaux propres sont égaux.
      </p>
    </div>
  );
}

export default BilanCalculatedView;