'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDownCircle, Scale, Wallet, Download, FileText } from 'lucide-react';
import { CashFlowChart } from '@/components/dashboard/CashFlowChart';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency } from '@/lib/formatters';
import { useCashFlow } from '@/components/cashflow/use-cashflow';

const PERIODS = [
  { value: 'week', label: 'Cette semaine' },
  { value: 'month', label: 'Ce mois' },
  { value: 'quarter', label: 'Ce trimestre' },
  { value: 'year', label: 'Cette année' },
];

function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn('animate-pulse bg-muted rounded', className)}
      aria-hidden="true"
    />
  );
}

function KPICard({
  label,
  value,
  Icon,
  pastille,
  valueClass,
  isLoading = false,
}: {
  label: string;
  value: string;
  Icon: React.ComponentType<{ className?: string }>;
  pastille: string;
  valueClass: string;
  isLoading?: boolean;
}) {
  return (
    <Card className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-lifted">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-full', pastille)}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className={cn('font-display text-3xl font-bold tabular-nums tracking-tight', valueClass)}>
          {isLoading ? <Skeleton className="h-8 w-32" /> : value}
        </p>
      </CardContent>
    </Card>
  );
}

function CashFlowTableSkeleton() {
  return (
    <Card className="rounded-2xl border border-border bg-card shadow-soft">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Prochaines échéances</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-36">Facture</TableHead>
              <TableHead>Client</TableHead>
              <TableHead className="text-right w-40">Échéance</TableHead>
              <TableHead className="text-right w-48">Reste dû</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                <TableCell className="text-right"><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell className="text-right font-mono"><Skeleton className="h-4 w-28" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function NextDueInvoicesTable({ invoices }: { invoices: Array<{ id: string; number: string; customer_name: string; due_date: string; remaining: number }> }) {
  if (invoices.length === 0) {
    return (
      <Card className="rounded-2xl border border-border bg-card shadow-soft">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Prochaines échéances</CardTitle>
        </CardHeader>
        <CardContent className="py-8 text-center text-muted-foreground">
          Aucune facture en attente
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border border-border bg-card shadow-soft">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Prochaines échéances</CardTitle>
      </CardHeader>
      <CardContent>
        <Table className="table-dense">
          <TableHeader>
            <TableRow>
              <TableHead className="w-36">Facture</TableHead>
              <TableHead>Client</TableHead>
              <TableHead className="text-right w-40">Échéance</TableHead>
              <TableHead className="text-right w-48">Reste dû</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell className="font-mono text-sm">{inv.number}</TableCell>
                <TableCell>{inv.customer_name || 'Client inconnu'}</TableCell>
                <TableCell className="text-right text-sm text-muted-foreground">
                  {inv.due_date ? new Date(inv.due_date).toLocaleDateString('fr-FR') : '—'}
                </TableCell>
                <TableCell className="text-right font-mono font-medium tabular-nums text-[#8F6B1F]">
                  {formatFrenchCurrency(inv.remaining)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function escapeCell(value: string | number): string {
  const s = String(value);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function moneyCell(value: unknown): string {
  const n = Number(value);
  return Number.isFinite(n) ? n.toFixed(2).replace('.', ',') : '0,00';
}

function buildCashFlowCsv(
  history: Array<{ period: string; inflow: number; outflow: number; net: number }>,
  nextDue: Array<{ number: string; customer_name: string; due_date: string; remaining: number }>,
): string {
  const lines: string[] = [];
  lines.push('Période;Entrées (EUR);Sorties (EUR);Net (EUR)');
  for (const h of history) {
    lines.push([
      escapeCell(h.period),
      moneyCell(h.inflow),
      moneyCell(h.outflow),
      moneyCell(h.net),
    ].join(';'));
  }
  if (nextDue.length > 0) {
    lines.push('');
    lines.push('Facture;Client;Échéance (AAAA-MM-JJ);Reste dû (EUR)');
    for (const inv of nextDue) {
      lines.push([
        escapeCell(inv.number),
        escapeCell(inv.customer_name),
        escapeCell(inv.due_date),
        moneyCell(inv.remaining),
      ].join(';'));
    }
  }
  return lines.join('\r\n');
}

function downloadCashFlowCsv(
  history: Array<{ period: string; inflow: number; outflow: number; net: number }>,
  nextDue: Array<{ number: string; customer_name: string; due_date: string; remaining: number }>,
): void {
  const csv = buildCashFlowCsv(history, nextDue);
  const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `cash-flow-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function CashFlowPage() {
  const [period, setPeriod] = useState('month');
  const { data: cashFlow, isLoading, error } = useCashFlow();
  const router = useRouter();

  const currentBalance = cashFlow?.current_balance ?? 0;
  const projectedInflow = cashFlow?.projected_inflow_30d ?? 0;
  const netProjected = currentBalance + projectedInflow;
  const history = cashFlow?.history_6m ?? [];
  const nextDueInvoices = cashFlow?.next_due_invoices ?? [];

  const chartData = history.map((h) => ({
    label: h.period ? new Date(h.period + '-01').toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }) : '',
    inflows: h.inflow,
    outflows: h.outflow,
  }));

  const handleExport = () => {
    if (isLoading || history.length === 0) return;
    downloadCashFlowCsv(history, nextDueInvoices);
  };

  const handleViewDetail = () => {
    router.push('/echeancier');
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-foreground">
                Flux de trésorerie
              </h1>
              <p className="text-sm text-muted-foreground">
                Suivez vos entrants et sortants de trésorerie
              </p>
            </div>
          </div>
          <div className="w-44 sm:w-52">
            <Select
              value={period}
              onValueChange={setPeriod}
              aria-label="Période"
              className="border-border bg-white focus-visible:ring-primary"
            >
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </Select>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-border bg-muted/50 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Erreur de chargement des données de trésorerie. Veuillez réessayer plus tard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight text-foreground">
              Flux de trésorerie
            </h1>
            <p className="text-sm text-muted-foreground">
              Suivez vos entrants et sortants de trésorerie
            </p>
          </div>
        </div>
        <div className="w-44 sm:w-52">
          <Select
            value={period}
            onValueChange={setPeriod}
            aria-label="Période"
            className="border-border bg-white focus-visible:ring-primary"
          >
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="rounded-2xl border border-border border-l-4 border-l-[#C9973F] bg-card p-4 text-sm text-muted-foreground shadow-soft sm:p-5">
        Cette page montre ce qui entre et ce qui sort de vos comptes sur la
        période choisie, pour anticiper vos échéances et garder une trésorerie
        saine.
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <KPICard
          label="Solde actuel"
          value={formatFrenchCurrency(currentBalance)}
          Icon={Wallet}
          pastille="bg-primary/10 text-primary"
          valueClass={cn('text-primary', currentBalance < 0 && 'text-rose-600')}
          isLoading={isLoading}
        />
        <KPICard
          label="Encaissements prévus (30j)"
          value={formatFrenchCurrency(projectedInflow)}
          Icon={ArrowDownCircle}
          pastille="bg-emerald-50 text-emerald-600"
          valueClass="text-emerald-600"
          isLoading={isLoading}
        />
        <KPICard
          label="Solde net projeté (30j)"
          value={formatFrenchCurrency(netProjected)}
          Icon={Scale}
          pastille="bg-primary/10 text-primary"
          valueClass={cn('text-primary', netProjected < 0 && 'text-rose-600')}
          isLoading={isLoading}
        />
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-6">
        <CashFlowChart period={period} data={chartData} />
      </div>

      {isLoading ? (
        <CashFlowTableSkeleton />
      ) : (
        <NextDueInvoicesTable invoices={nextDueInvoices} />
      )}

      <div className="flex gap-2">
        <Button
          variant="outline"
          className="gap-2 focus-visible:ring-primary"
          disabled={isLoading || history.length === 0}
          title={
            isLoading
              ? "Chargement en cours, export indisponible"
              : history.length === 0
                ? "Aucune donnée d'historique à exporter"
                : undefined
          }
          onClick={handleExport}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Exporter
        </Button>
        <Button
          variant="outline"
          className="gap-2 focus-visible:ring-primary"
          onClick={handleViewDetail}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Voir le détail
        </Button>
      </div>
    </div>
  );
}