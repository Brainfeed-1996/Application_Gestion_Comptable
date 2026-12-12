"use client";

import Link from "next/link";
import {
  AlertCircle,
  ChevronRight,
  FileText,
  FolderOpen,
  LayoutTemplate,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import {
  useBalanceSheetTemplates,
  useBalanceSheetDrafts,
  type BalanceSheetDraft,
} from "@/hooks/use-balance-sheet";

const STATUS_LABELS: Record<BalanceSheetDraft["status"], string> = {
  draft: "Brouillon",
  calculated: "Calculé",
  finalized: "Finalisé",
};

const STATUS_COLORS: Record<BalanceSheetDraft["status"], string> = {
  draft: "bg-slate-100 text-slate-700",
  calculated: "bg-indigo-50 text-indigo-700",
  finalized: "bg-emerald-50 text-emerald-700",
};

const STATUS_DOTS: Record<BalanceSheetDraft["status"], string> = {
  draft: "bg-slate-400",
  calculated: "bg-indigo-500",
  finalized: "bg-emerald-500",
};

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function Avatar({ name, avatar }: { name: string; avatar?: string }) {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        className="h-12 w-12 rounded-full object-cover ring-2 ring-white shadow-sm"
      />
    );
  }
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 text-sm font-semibold ring-2 ring-white shadow-sm">
      {initials || "U"}
    </div>
  );
}

function SectionSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-label="Chargement">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-14 animate-pulse rounded-xl bg-slate-100"
        />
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
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-rose-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 shadow-sm transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        Réessayer
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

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

  const templateCount = templates?.length ?? 0;
  const draftCount = drafts?.length ?? 0;
  const recentDrafts = (drafts ?? []).slice().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <nav className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="rounded-lg text-lg font-bold text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                Application Comptable
              </Link>
              <Link
                href="/bilan"
                className="rounded-lg text-sm font-medium text-slate-600 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                Gestion des bilans
              </Link>
            </nav>
            <div>
              <span className="mr-4 text-sm text-slate-600">
                {user?.name || user?.email}
              </span>
              <span className="text-xs text-slate-400">
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 flex flex-wrap items-center gap-6">
          <Avatar name={user?.name ?? "Utilisateur"} avatar={user?.avatar} />
          <div className="min-w-0 flex-1">
            <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
              {user?.name}
            </h1>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <p className="text-sm text-slate-500">Rôle : {user?.role}</p>
          </div>
          <Link
            href="/bilan"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
          >
            Gestion des bilans
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Modèles de bilan
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <LayoutTemplate className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            {templatesLoading ? (
              <div className="mt-3 h-9 w-16 animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-slate-900">
                {templateCount}
              </p>
            )}
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Brouillons de bilan
              </p>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            {draftsLoading ? (
              <div className="mt-3 h-9 w-16 animate-pulse rounded-lg bg-slate-100" />
            ) : (
              <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-slate-900">
                {draftCount}
              </p>
            )}
          </div>
        </section>

        <section className="mb-8">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Modèles de bilan
            </h2>
          </div>
          {templatesLoading ? (
            <SectionSkeleton />
          ) : templatesError ? (
            <ErrorCard
              message="Impossible de charger les modèles."
              onRetry={() => void refetchTemplates()}
            />
          ) : templateCount === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <LayoutTemplate className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="text-sm text-slate-500">Aucun modèle disponible.</p>
              <Link
                href="/bilan/templates/create"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Créer un modèle
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                      Nom
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                      Sections
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                      Créé le
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(templates ?? []).map((template) => (
                    <tr key={template.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">
                        {template.name}
                      </td>
                      <td className="px-4 py-3 text-sm tabular-nums text-slate-600">
                        {template.sections?.length ?? 0}
                      </td>
                      <td className="px-4 py-3 text-sm tabular-nums text-slate-600">
                        {formatDate(template.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 text-violet-600">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Brouillons de bilan récents
            </h2>
          </div>
          {draftsLoading ? (
            <SectionSkeleton />
          ) : draftsError ? (
            <ErrorCard
              message="Impossible de charger les brouillons."
              onRetry={() => void refetchDrafts()}
            />
          ) : draftCount === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                <FolderOpen className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="text-sm text-slate-500">Aucun brouillon disponible.</p>
              <Link
                href="/bilan/new"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nouveau bilan
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {recentDrafts.map((draft) => (
                <li key={draft.id}>
                  <Link
                    href={`/bilan/${draft.id}`}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900 group-hover:text-indigo-700">
                        {draft.name}
                      </p>
                      <p className="text-sm tabular-nums text-slate-500">
                        Modifié le {formatDate(draft.updatedAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[draft.status]}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[draft.status]}`}
                          aria-hidden="true"
                        />
                        {STATUS_LABELS[draft.status]}
                      </span>
                      <ChevronRight
                        className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
