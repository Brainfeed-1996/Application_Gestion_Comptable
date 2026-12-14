"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  Download,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react";
import BarChart, { type BarGroup } from "@/components/charts/bar-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getCashflowProjection,
  getCashflowSummary,
  getOpenDueInvoices,
  getRecurringOutflows,
  type DueInvoice,
  type ProjectionScenario,
} from "@/components/echeancier/echeancier-api";
import { downloadEcheancesCsv } from "@/components/echeancier/echeancier-export";
import { formatFrenchCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const HORIZONS = [
  { jours: 30, label: "30 jours" },
  { jours: 60, label: "60 jours" },
  { jours: 90, label: "90 jours" },
  { jours: 365, label: "12 mois" },
] as const;

type Horizon = (typeof HORIZONS)[number]["jours"];

const SCENARIO_META: Record<ProjectionScenario, { label: string; color: string }> = {
  pessimiste: { label: "Pessimiste (−20 %)", color: "#DC2626" },
  realiste: { label: "Réaliste", color: "#0E7A5F" },
  optimiste: { label: "Optimiste (+20 %)", color: "#2563EB" },
};

const STATUS_LABELS: Record<string, string> = {
  sent: "Envoyée",
  partially_paid: "Partiellement payée",
  overdue: "Échue impayée",
  viewed: "Consultée",
  draft: "Brouillon",
};

const FREQUENCY_LABELS: Record<string, string> = {
  daily: "Quotidienne",
  weekly: "Hebdomadaire",
  biweekly: "Bimensuelle",
  monthly: "Mensuelle",
  quarterly: "Trimestrielle",
  yearly: "Annuelle",
};

function todayIso(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1) + days * 86_400_000);
  return date.toISOString().slice(0, 10);
}

/** Jours avant échéance (négatif = retard), null si date absente. */
function daysUntil(iso: string, today: string): number | null {
  if (!iso) return null;
  const parse = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, (m ?? 1) - 1, d ?? 1);
  };
  return Math.round((parse(iso) - parse(today)) / 86_400_000);
}

function fmtDate(iso: string): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-muted", className)} aria-hidden="true" />;
}

function KpiCard({
  titre,
  valeur,
  sousTitre,
  danger,
  icon,
}: {
  titre: string;
  valeur: string;
  sousTitre?: string;
  danger?: boolean;
  icon: ReactNode;
}) {
  return (
    <Card className={cn(danger && "border-rose-300 bg-rose-50/60 dark:bg-rose-950/20")}>
      <CardContent className="flex items-start justify-between gap-3 pt-4 md:pt-5">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{titre}</p>
          <p
            className={cn(
              "mt-1 truncate font-display text-xl font-semibold md:text-2xl",
              danger ? "text-rose-700 dark:text-rose-300" : "text-foreground",
            )}
          >
            {valeur}
          </p>
          {sousTitre ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{sousTitre}</p> : null}
        </div>
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            danger ? "bg-rose-100 text-rose-600 dark:bg-rose-900/40" : "bg-primary/10 text-primary",
          )}
        >
          {icon}
        </span>
      </CardContent>
    </Card>
  );
}

export default function EcheancierPage() {
  const [horizon, setHorizon] = useState<Horizon>(30);
  const today = useMemo(() => todayIso(), []);
  const horizonEnd = useMemo(() => addDaysIso(today, horizon), [today, horizon]);

  const cashflowQuery = useQuery({
    queryKey: ["echeancier", "cashflow"],
    queryFn: getCashflowSummary,
    retry: false,
    staleTime: 30_000,
  });
  const projectionQuery = useQuery({
    queryKey: ["echeancier", "projection"],
    queryFn: getCashflowProjection,
    retry: false,
    staleTime: 30_000,
  });
  const invoicesQuery = useQuery({
    queryKey: ["echeancier", "invoices-ouvertes"],
    queryFn: getOpenDueInvoices,
    retry: false,
    staleTime: 30_000,
  });
  const recurrentsQuery = useQuery({
    queryKey: ["echeancier", "recurrents"],
    queryFn: getRecurringOutflows,
    retry: false,
    staleTime: 30_000,
  });

  const cashflow = cashflowQuery.data;
  const projection = projectionQuery.data;
  const isLoading =
    cashflowQuery.isLoading || projectionQuery.isLoading || invoicesQuery.isLoading;
  const allMainFailed =
    cashflowQuery.isError && projectionQuery.isError && invoicesQuery.isError;

  const refetchAll = () => {
    void cashflowQuery.refetch();
    void projectionQuery.refetch();
    void invoicesQuery.refetch();
    void recurrentsQuery.refetch();
  };

  // Liste principale : /invoices ; repli /reports/cashflow.next_due_invoices (10 max).
  const usingCashflowFallback = !invoicesQuery.data && !!cashflow;
  const sourceRows: DueInvoice[] = useMemo(
    () => invoicesQuery.data ?? cashflow?.nextDueInvoices ?? [],
    [invoicesQuery.data, cashflow],
  );

  const { displayedRows, undatedCount, overdueCount, overdueSum, displayedSum } = useMemo(() => {
    const withStatus = sourceRows.map((row) => ({
      ...row,
      status:
        row.status ||
        (row.dueDate && row.dueDate < today ? "overdue" : "sent"),
    }));
    const overdue = withStatus.filter((r) => r.dueDate && r.dueDate < today);
    const displayed = withStatus
      .filter((r) => r.dueDate && r.dueDate <= horizonEnd)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    return {
      displayedRows: displayed,
      undatedCount: withStatus.filter((r) => !r.dueDate).length,
      overdueCount: overdue.length,
      overdueSum: overdue.reduce((s, r) => s + r.reste, 0),
      displayedSum: displayed.reduce((s, r) => s + r.reste, 0),
    };
  }, [sourceRows, today, horizonEnd]);

  const projectionAt = (scenario: ProjectionScenario, jours: number) => {
    const rows = projection?.scenarios[scenario] ?? [];
    return rows.find((r) => r.horizonJours === jours) ?? [...rows].reverse().find((r) => r.horizonJours <= jours);
  };

  const chartGroups: BarGroup[] = useMemo(() => {
    if (!projection) return [];
    const horizons = Array.from(new Set(
      (Object.keys(projection.scenarios) as ProjectionScenario[]).flatMap((s) =>
        projection.scenarios[s].map((r) => r.horizonJours),
      ),
    ))
      .filter((h) => h <= horizon)
      .sort((a, b) => a - b);
    return horizons.map((h) => ({
      label: h === 365 ? "12 mois" : `${h} j`,
      values: (Object.keys(SCENARIO_META) as ProjectionScenario[])
        .map((s) => {
          const row = projection.scenarios[s].find((r) => r.horizonJours === h);
          return row
            ? { value: row.soldeProjete, color: SCENARIO_META[s].color, label: SCENARIO_META[s].label }
            : null;
        })
        .filter((v): v is NonNullable<typeof v> => v !== null),
    }));
  }, [projection, horizon]);

  const scenarioRows = useMemo(() => {
    const rows = projection?.scenarios.realiste ?? [];
    return rows.filter((r) => r.horizonJours <= horizon);
  }, [projection, horizon]);

  const soldeActuel = cashflow?.currentBalance ?? projection?.soldeActuel ?? null;
  const encaissements30 =
    cashflow?.projectedInflow30d ?? projectionAt("realiste", 30)?.encaissementsPrevus ?? null;
  const projSelected = projectionAt("realiste", horizon);
  const nbOuvertes = cashflow?.openInvoicesCount ?? projection?.nbFacturesOuvertes ?? null;

  const horizonLabel = horizon === 365 ? "12 mois" : `${horizon} jours`;
  const recurrents = useMemo(() => {
    const list = recurrentsQuery.data ?? [];
    return list
      .filter((r) => r.isActive && r.nextRunDate && r.nextRunDate <= horizonEnd)
      .sort((a, b) => a.nextRunDate.localeCompare(b.nextRunDate));
  }, [recurrentsQuery.data, horizonEnd]);
  const recurrentsSum = recurrents.reduce((s, r) => s + r.amount, 0);

  const handleExport = () => {
    downloadEcheancesCsv(displayedRows, horizon, (due) => daysUntil(due, today));
  };

  return (
    <div className="space-y-4 p-4 md:p-6">
      {/* En-tête + sélecteur d'horizon + actions */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight">
            <CalendarClock className="h-6 w-6 text-primary" aria-hidden="true" />
            Échéancier de trésorerie
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Encaissements attendus et sorties récurrentes sur {horizonLabel.toLowerCase()} — au {fmtDate(today)}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-border bg-card p-1" role="group" aria-label="Horizon">
            {HORIZONS.map((option) => (
              <button
                key={option.jours}
                type="button"
                aria-pressed={horizon === option.jours}
                onClick={() => setHorizon(option.jours)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  horizon === option.jours
                    ? "bg-primary text-primary-foreground shadow-warm"
                    : "text-muted-foreground hover:bg-brand-50 hover:text-brand-800 dark:hover:bg-brand-900/40",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={isLoading || displayedRows.length === 0}
            icon={<Download className="h-4 w-4" aria-hidden="true" />}
          >
            Export CSV
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={refetchAll}
            disabled={isLoading}
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            Actualiser
          </Button>
        </div>
      </div>

      {allMainFailed ? (
        <Card className="border-rose-300 bg-rose-50/60 dark:bg-rose-950/20">
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center" role="alert">
            <AlertTriangle className="h-8 w-8 text-rose-600" aria-hidden="true" />
            <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
              Impossible de charger l’échéancier (trésorerie, projection et factures indisponibles).
            </p>
            <Button variant="outline" size="sm" onClick={refetchAll}>
              Réessayer
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Bandeau erreurs partielles */}
          {(cashflowQuery.isError || projectionQuery.isError || invoicesQuery.isError) && (
            <div
              className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
              role="alert"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Données partielles :{" "}
                {[
                  cashflowQuery.isError ? "trésorerie (/reports/cashflow)" : null,
                  projectionQuery.isError ? "projection (/roadmap/cashflow/projection)" : null,
                  invoicesQuery.isError ? "factures (/invoices)" : null,
                ]
                  .filter(Boolean)
                  .join(", ")}
                {" "}indisponible(s) — les sections concernées affichent « — ».
              </span>
              <Button variant="ghost" size="sm" className="ml-auto shrink-0" onClick={refetchAll}>
                Réessayer
              </Button>
            </div>
          )}

          {/* KPI strip */}
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Chargement des indicateurs">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <KpiCard
                titre="Solde actuel"
                valeur={soldeActuel !== null ? formatFrenchCurrency(soldeActuel) : "—"}
                sousTitre="Somme des comptes (/reports/cashflow)"
                icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
              />
              <KpiCard
                titre="Encaissements attendus (30 j)"
                valeur={encaissements30 !== null ? formatFrenchCurrency(encaissements30) : "—"}
                sousTitre={
                  nbOuvertes !== null
                    ? `${nbOuvertes} facture(s) ouverte(s)`
                    : "projected_inflow_30d (/reports/cashflow)"
                }
                icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
              />
              <KpiCard
                titre="Factures échues impayées"
                valeur={
                  invoicesQuery.isError && !usingCashflowFallback
                    ? "—"
                    : formatFrenchCurrency(overdueSum)
                }
                sousTitre={`${overdueCount} facture(s) échue(s)`}
                danger={overdueSum > 0}
                icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
              />
              <KpiCard
                titre={`Solde projeté réaliste (${horizonLabel})`}
                valeur={
                  projSelected ? formatFrenchCurrency(projSelected.soldeProjete) : "—"
                }
                sousTitre={
                  projSelected
                    ? `Encaiss. ${formatFrenchCurrency(projSelected.encaissementsPrevus)} · Décaiss. ${formatFrenchCurrency(projSelected.decaissementsPrevus)}`
                    : "Projection indisponible"
                }
                danger={!!projSelected && projSelected.soldeProjete < 0}
                icon={<CalendarClock className="h-5 w-5" aria-hidden="true" />}
              />
            </div>
          )}

          {/* Graphique projection (série API, non recalculée) */}
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
              <div>
                <CardTitle className="text-base">Solde projeté par scénario</CardTitle>
                <CardDescription>
                  Série <code>solde_projete</code> de GET /roadmap/cashflow/projection (horizons ≤ {horizonLabel}).
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                {(Object.keys(SCENARIO_META) as ProjectionScenario[]).map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: SCENARIO_META[s].color }} />
                    {SCENARIO_META[s].label}
                  </span>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              {projectionQuery.isLoading ? (
                <Skeleton className="h-[280px]" />
              ) : projectionQuery.isError || !projection ? (
                <p className="py-8 text-center text-sm text-muted-foreground" role="status">
                  Projection indisponible — aucune série à afficher.
                </p>
              ) : (
                <>
                  <BarChart
                    groups={chartGroups}
                    height={280}
                    formatValue={(v) => formatFrenchCurrency(v)}
                    emptyMessage="Aucune projection sur cet horizon."
                  />
                  {projection.alerteNegative && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300" role="alert">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      Alerte API (<code>alerte_negative</code>) : solde projeté négatif sur au moins un scénario/horizon.
                    </p>
                  )}
                  {scenarioRows.length > 0 && (
                    <div className="mt-3 overflow-x-auto">
                      <table className="table-dense w-full text-sm">
                        <thead>
                          <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                            <th className="py-1.5 pr-3 font-medium">Horizon</th>
                            <th className="py-1.5 pr-3 text-right font-medium">Encaissements prévus (réal.)</th>
                            <th className="py-1.5 pr-3 text-right font-medium">Décaissements prévus (réal.)</th>
                            <th className="py-1.5 pr-3 text-right font-medium">Solde pessimiste</th>
                            <th className="py-1.5 pr-3 text-right font-medium">Solde réaliste</th>
                            <th className="py-1.5 text-right font-medium">Solde optimiste</th>
                          </tr>
                        </thead>
                        <tbody>
                          {scenarioRows.map((row) => (
                            <tr key={row.horizonJours} className="border-b last:border-0">
                              <td className="py-1.5 pr-3 font-medium">
                                {row.horizonJours === 365 ? "12 mois" : `${row.horizonJours} jours`}
                                <span className="ml-2 text-xs font-normal text-muted-foreground">
                                  au {fmtDate(row.dateCible)}
                                </span>
                              </td>
                              <td className="py-1.5 pr-3 text-right tabular-nums">{formatFrenchCurrency(row.encaissementsPrevus)}</td>
                              <td className="py-1.5 pr-3 text-right tabular-nums">{formatFrenchCurrency(row.decaissementsPrevus)}</td>
                              {(["pessimiste", "realiste", "optimiste"] as ProjectionScenario[]).map((s) => {
                                const cell = projectionAt(s, row.horizonJours);
                                return (
                                  <td
                                    key={s}
                                    className={cn(
                                      "py-1.5 text-right font-medium tabular-nums",
                                      s !== "optimiste" && "pr-3",
                                      cell && cell.soldeProjete < 0 && "text-rose-700 dark:text-rose-300",
                                    )}
                                  >
                                    {cell ? formatFrenchCurrency(cell.soldeProjete) : "—"}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {projection.note && (
                    <p className="mt-2 text-xs text-muted-foreground">{projection.note}</p>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Échéances entrantes */}
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
              <div>
                <CardTitle className="text-base">Échéances entrantes</CardTitle>
                <CardDescription>
                  Factures ouvertes (envoyée / partiellement payée / échue) avec reste dû = total − total_paid,
                  échéance ≤ {fmtDate(horizonEnd)}.
                  {usingCashflowFallback
                    ? " Source de repli : prochaines échéances /reports/cashflow (10 max)."
                    : ""}
                </CardDescription>
              </div>
              <Badge variant={displayedRows.length > 0 ? "info" : "secondary"}>
                {displayedRows.length} facture(s) · {formatFrenchCurrency(displayedSum)}
              </Badge>
            </CardHeader>
            <CardContent>
              {invoicesQuery.isLoading && cashflowQuery.isLoading ? (
                <div className="space-y-2" aria-label="Chargement des échéances">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-10" />
                  ))}
                </div>
              ) : displayedRows.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground" role="status">
                  {sourceRows.length === 0
                    ? "Aucune facture ouverte à échéance."
                    : `Aucune échéance dans les ${horizonLabel.toLowerCase()} (hors ${fmtDate(horizonEnd)}).`}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table-dense w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="py-1.5 pr-3 font-medium">Client</th>
                        <th className="py-1.5 pr-3 font-medium">Facture</th>
                        <th className="py-1.5 pr-3 font-medium">Échéance</th>
                        <th className="py-1.5 pr-3 font-medium">Statut</th>
                        <th className="py-1.5 pr-3 text-right font-medium">Total</th>
                        <th className="py-1.5 pr-3 text-right font-medium">Payé</th>
                        <th className="py-1.5 text-right font-medium">Reste dû</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedRows.map((row) => {
                        const delta = daysUntil(row.dueDate, today);
                        const isOverdue = delta !== null && delta < 0;
                        return (
                          <tr
                            key={row.id || `${row.number}-${row.dueDate}-${row.customerName}`}
                            className={cn(
                              "border-b last:border-0",
                              isOverdue && "bg-rose-50/70 dark:bg-rose-950/20",
                            )}
                          >
                            <td className="max-w-[220px] truncate py-1.5 pr-3 font-medium">{row.customerName}</td>
                            <td className="py-1.5 pr-3 tabular-nums">
                              {row.id ? (
                                <Link href={`/invoices/${row.id}`} className="text-primary underline-offset-2 hover:underline">
                                  {row.number || "—"}
                                </Link>
                              ) : (
                                row.number || "—"
                              )}
                            </td>
                            <td className={cn("whitespace-nowrap py-1.5 pr-3 tabular-nums", isOverdue && "font-semibold text-rose-700 dark:text-rose-300")}>
                              {fmtDate(row.dueDate)}
                              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                                {delta === null
                                  ? ""
                                  : delta < 0
                                    ? `(retard ${-delta} j)`
                                    : delta === 0
                                      ? "(aujourd’hui)"
                                      : `(dans ${delta} j)`}
                              </span>
                            </td>
                            <td className="py-1.5 pr-3">
                              <Badge variant={row.status === "overdue" || isOverdue ? "error" : row.status === "partially_paid" ? "warning" : "info"}>
                                {STATUS_LABELS[row.status] ?? row.status ?? "Ouverte"}
                              </Badge>
                            </td>
                            <td className="py-1.5 pr-3 text-right tabular-nums">
                              {row.total !== null ? formatFrenchCurrency(row.total) : "—"}
                            </td>
                            <td className="py-1.5 pr-3 text-right tabular-nums">
                              {row.totalPaid !== null ? formatFrenchCurrency(row.totalPaid) : "—"}
                            </td>
                            <td
                              className={cn(
                                "py-1.5 text-right font-semibold tabular-nums",
                                isOverdue && "text-rose-700 dark:text-rose-300",
                              )}
                            >
                              {formatFrenchCurrency(row.reste)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t font-semibold">
                        <td className="py-2 pr-3" colSpan={6}>
                          Total du reste dû affiché
                        </td>
                        <td className="py-2 text-right tabular-nums">{formatFrenchCurrency(displayedSum)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
              {undatedCount > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {undatedCount} facture(s) ouverte(s) sans échéance — exclue(s) de l’horizon.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Sorties attendues : opérations récurrentes (API) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sorties attendues — opérations récurrentes</CardTitle>
              <CardDescription>
                Prochaine occurrence des opérations actives (GET /roadmap/recurring) — les décaissements de la
                projection incluent récurrences et moyenne historique des sorties. Aucun champ « prochaine taxe »
                n’est exposé par ces APIs : rien n’est inventé ici.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recurrentsQuery.isLoading ? (
                <div className="space-y-2" aria-label="Chargement des opérations récurrentes">
                  <Skeleton className="h-10" />
                  <Skeleton className="h-10" />
                </div>
              ) : recurrentsQuery.isError ? (
                <p className="py-4 text-sm text-muted-foreground" role="status">
                  Opérations récurrentes indisponibles (API /roadmap/recurring).
                </p>
              ) : recurrents.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground" role="status">
                  Aucune opération récurrente active avec prochaine échéance ≤ {fmtDate(horizonEnd)}.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table-dense w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="py-1.5 pr-3 font-medium">Libellé</th>
                        <th className="py-1.5 pr-3 font-medium">Prochaine échéance</th>
                        <th className="py-1.5 pr-3 font-medium">Fréquence</th>
                        <th className="py-1.5 text-right font-medium">Montant</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recurrents.map((rec) => (
                        <tr key={rec.id || `${rec.name}-${rec.nextRunDate}`} className="border-b last:border-0">
                          <td className="max-w-[260px] truncate py-1.5 pr-3 font-medium">
                            {rec.name}
                            {rec.counterparty && (
                              <span className="ml-1.5 text-xs font-normal text-muted-foreground">({rec.counterparty})</span>
                            )}
                          </td>
                          <td className="whitespace-nowrap py-1.5 pr-3 tabular-nums">{fmtDate(rec.nextRunDate)}</td>
                          <td className="py-1.5 pr-3">
                            {FREQUENCY_LABELS[rec.frequency] ?? rec.frequency}
                            {rec.intervalCount > 1 ? ` ×${rec.intervalCount}` : ""}
                          </td>
                          <td className="py-1.5 text-right tabular-nums">−{formatFrenchCurrency(rec.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t font-semibold">
                        <td className="py-2 pr-3" colSpan={3}>
                          Total des prochaines occurrences affichées
                        </td>
                        <td className="py-2 text-right tabular-nums">−{formatFrenchCurrency(recurrentsSum)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground">
            Sources : GET /reports/cashflow (<code>current_balance</code>, <code>projected_inflow_30d</code>) ·
            GET /invoices (<code>total</code>, <code>total_paid</code>, <code>status</code>, <code>due_date</code>) ·
            GET /roadmap/cashflow/projection (3 scénarios ±20 %) · GET /roadmap/recurring. Solde actuel =
            <code> current_balance</code> (somme des comptes) plutôt que /stats/overview.balance (flux cumulés
            transactions, sémantique différente). Graphique = série projection API, non recalculée côté client.
          </p>
        </>
      )}
    </div>
  );
}
