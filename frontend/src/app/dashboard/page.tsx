"use client";

import { LayoutTemplate, FileText as FileTextIcon, Plus } from "lucide-react";
import {
  useBalanceSheetTemplates,
  useBalanceSheetDrafts,
  type BalanceSheetDraft,
} from "@/hooks/use-balance-sheet";
import {
  useStatsOverview,
  useTransactionsByMonth,
  useTransactionsByCategory,
  useInvoicesByStatus,
} from "@/hooks/use-stats";
import { KPICards } from "@/components/dashboard/KPICards";
import { CashFlowChartData } from "@/components/dashboard/CashFlowChartData";
import { ExpensesByCategoryDonut } from "@/components/dashboard/ExpensesByCategoryDonut";
import { InvoicesStatusList } from "@/components/dashboard/InvoicesStatusList";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const STATUS_LABELS: Record<BalanceSheetDraft["status"], string> = {
  draft: "Brouillon",
  calculated: "Calculé",
  finalized: "Finalisé",
  completed: "Terminé",
};

const STATUS_COLORS: Record<BalanceSheetDraft["status"], string> = {
  draft: "bg-muted text-foreground",
  calculated: "bg-primary/10 text-primary",
  finalized: "bg-emerald-50 text-emerald-700",
  completed: "bg-emerald-50 text-emerald-700",
};

const STATUS_DOTS: Record<BalanceSheetDraft["status"], string> = {
  draft: "bg-[#C9973F]",
  calculated: "bg-primary",
  finalized: "bg-emerald-500",
  completed: "bg-emerald-500",
};

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function SectionSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-label="Chargement">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-14 animate-pulse rounded-xl bg-muted" />
      ))}
    </div>
  );
}

function ErrorCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600">
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </span>
      <p className="text-sm font-medium text-rose-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 shadow-sm transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Réessayer
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const {
    data: templates,
    isLoading: templatesLoading,
    error: templatesError,
    refetch: refetchTemplates,
  } = useBalanceSheetTemplates();

  const {
    data: drafts,
    isLoading: draftsLoading,
    error: draftsError,
    refetch: refetchDrafts,
  } = useBalanceSheetDrafts();

  const {
    data: overview,
    isLoading: overviewLoading,
    error: overviewError,
    refetch: refetchOverview,
  } = useStatsOverview();

  const {
    data: transactionsByMonth,
    isLoading: transactionsByMonthLoading,
  } = useTransactionsByMonth(6);

  const {
    data: transactionsByCategory,
    isLoading: transactionsByCategoryLoading,
  } = useTransactionsByCategory();

  const {
    data: invoicesByStatus,
    isLoading: invoicesByStatusLoading,
  } = useInvoicesByStatus();

  const templateCount = templates?.length ?? 0;
  const draftCount = drafts?.length ?? 0;
  const recentDrafts = (drafts ?? []).slice().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  const hasStatsError = overviewError;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="p-4 md:p-6" role="main" aria-label="Tableau de bord">
        {/* KPI Row */}
        <section aria-labelledby="kpi-title" className="mb-6">
          <h2 id="kpi-title" className="sr-only">Indicateurs clés</h2>
          <KPICards overview={overview ?? {
            balance: 0,
            total_income: 0,
            total_expense: 0,
            invoices_unpaid_amount: 0,
            invoices_paid_count: 0,
            invoices_count: 0,
          }} isLoading={overviewLoading} />
        </section>

        {/* Charts Row */}
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
          <CashFlowChartData
            data={transactionsByMonth ?? []}
            isLoading={transactionsByMonthLoading}
          />
          <ExpensesByCategoryDonut
            data={transactionsByCategory ?? []}
            isLoading={transactionsByCategoryLoading}
            topN={6}
          />
          <InvoicesStatusList
            data={invoicesByStatus ?? []}
            isLoading={invoicesByStatusLoading}
          />
        </section>

        {/* Quick Actions */}
        <section aria-labelledby="quick-actions-title" className="mb-6">
          <h2 id="quick-actions-title" className="font-display text-xl font-semibold tracking-tight text-foreground mb-4">
            Actions rapides
          </h2>
          <QuickActions />
        </section>

        {/* Recent Activity + Bilan Drafts */}
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
          <RecentActivity limit={5} />
          <Card className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md md:col-span-2 lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-foreground">Brouillons de bilan récents</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {draftsLoading ? (
                <SectionSkeleton rows={3} />
              ) : draftsError ? (
                <ErrorCard
                  message="Impossible de charger les brouillons."
                  onRetry={() => void refetchDrafts()}
                />
              ) : draftCount === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-8 text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C9973F]/10 text-[#8F6B1F]">
                    <LayoutTemplate className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="font-display text-base font-semibold text-foreground">
                    Aucun brouillon pour le moment
                  </p>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Créez votre premier bilan pour commencer.
                  </p>
                  <a
                    href="/bilan/new"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Créer un bilan
                  </a>
                </div>
              ) : (
                <ul className="space-y-2">
                  {recentDrafts.slice(0, 5).map((draft) => (
                    <li key={draft.id}>
                      <a
                        href={`/bilan/${draft.id}`}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-3 transition hover:bg-muted/50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground group-hover:text-primary">
                            {draft.name}
                          </p>
                          <p className="text-xs tabular-nums text-muted-foreground">
                            Modifié le {formatDate(draft.updatedAt)}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium shrink-0 ${STATUS_COLORS[draft.status]}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[draft.status]}`}
                            aria-hidden="true"
                          />
                          {STATUS_LABELS[draft.status]}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Bilan Templates Summary */}
        <section className="grid gap-4 md:grid-cols-2 mb-6">
          <Card className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-foreground">Modèles de bilan</CardTitle>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
              </span>
            </CardHeader>
            <CardContent className="pt-0">
              {templatesLoading ? (
                <div className="h-16 animate-pulse rounded bg-muted" />
              ) : templatesError ? (
                <ErrorCard
                  message="Impossible de charger les modèles."
                  onRetry={() => void refetchTemplates()}
                />
              ) : templateCount === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card p-6 text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <LayoutTemplate className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="font-display text-base font-semibold text-foreground">
                    Aucun modèle pour le moment
                  </p>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Créez un modèle pour réutiliser la même structure.
                  </p>
                  <a
                    href="/bilan/templates/create"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Créer un modèle
                  </a>
                </div>
              ) : (
                <div>
                  <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-foreground">
                    {templateCount}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Modèles réutilisables pour vos bilans
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-foreground">Brouillons en cours</CardTitle>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C9973F]/10 text-[#8F6B1F]">
                <FileTextIcon className="h-4 w-4" aria-hidden="true" />
              </span>
            </CardHeader>
            <CardContent className="pt-0">
              {draftsLoading ? (
                <div className="h-16 animate-pulse rounded bg-muted" />
              ) : (
                <div>
                  <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-foreground">
                    {draftCount}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Bilans en cours de préparation
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Stats Error Banner */}
        {hasStatsError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-medium text-rose-700">
                  Impossible de charger les statistiques du tableau de bord.
                </p>
                <p className="mt-1 text-xs text-rose-600">
                  Les données seront affichées dès que le service sera disponible.
                </p>
                <button
                  type="button"
                  onClick={() => void refetchOverview()}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 underline hover:text-rose-900"
                >
                  Réessayer
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}