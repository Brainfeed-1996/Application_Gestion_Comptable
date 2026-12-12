"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowDownUp,
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronRight,
  CreditCard,
  FileText,
  FolderOpen,
  LayoutTemplate,
  Plus,
  Receipt,
  RefreshCw,
  Scale,
  Users,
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
  draft: "bg-muted text-foreground",
  calculated: "bg-primary/10 text-primary",
  finalized: "bg-emerald-50 text-emerald-700",
};

const STATUS_DOTS: Record<BalanceSheetDraft["status"], string> = {
  draft: "bg-[#C9973F]",
  calculated: "bg-primary",
  finalized: "bg-emerald-500",
};

interface ModuleCard {
  title: string;
  description: string;
  href: string;
  icon: typeof Receipt;
  accent: string;
}

/* Liens vérifiés dans src/app : /invoices, /payments, /transactions, /client,
   /quotes, /bilan, /compte-rendu (rapport réel, /reports n’existe pas), /aide. */
const MODULES: ModuleCard[] = [
  {
    title: "Factures",
    description: "Créez et suivez vos factures clients jusqu’au paiement.",
    href: "/invoices",
    icon: Receipt,
    accent: "bg-primary/10 text-primary",
  },
  {
    title: "Paiements",
    description: "Enregistrez les règlements reçus et rapprochez-les de vos factures.",
    href: "/payments",
    icon: CreditCard,
    accent: "bg-[#C9973F]/10 text-[#8F6B1F]",
  },
  {
    title: "Transactions",
    description: "Suivez vos recettes et vos dépenses au quotidien.",
    href: "/transactions",
    icon: ArrowDownUp,
    accent: "bg-primary/10 text-primary",
  },
  {
    title: "Clients",
    description: "Retrouvez les coordonnées et l’historique de vos clients.",
    href: "/client",
    icon: Users,
    accent: "bg-[#C9973F]/10 text-[#8F6B1F]",
  },
  {
    title: "Devis",
    description: "Préparez vos devis, puis transformez-les en factures quand ils sont acceptés.",
    href: "/quotes",
    icon: FileText,
    accent: "bg-primary/10 text-primary",
  },
  {
    title: "Bilan",
    description: "Préparez votre bilan pas à pas, vérifiez son équilibre et exportez-le.",
    href: "/bilan",
    icon: Scale,
    accent: "bg-[#C9973F]/10 text-[#8F6B1F]",
  },
  {
    title: "Rapports",
    description: "Consultez votre compte de résultat et préparez vos déclarations (TVA, FEC).",
    href: "/compte-rendu",
    icon: BarChart3,
    accent: "bg-primary/10 text-primary",
  },
  {
    title: "Guide d’utilisation",
    description: "Pas encore sûr de vous ? Suivez nos conseils pour bien démarrer.",
    href: "/aide",
    icon: BookOpen,
    accent: "bg-[#C9973F]/10 text-[#8F6B1F]",
  },
];

const FIRST_STEPS = [
  {
    title: "Renseignez votre organisation dans Paramètres",
    description:
      "Le nom et les coordonnées de votre organisation apparaîtront sur vos factures et vos bilans.",
    href: "/settings/organization",
  },
  {
    title: "Créez vos clients et comptes",
    description:
      "Ajoutez d’abord vos clients : vous pourrez ensuite leur adresser des devis et des factures.",
    href: "/client",
  },
  {
    title: "Émettez votre première facture",
    description:
      "Créez une facture, envoyez-la à votre client, puis suivez son paiement jusqu’à l’équilibre.",
    href: "/invoices",
  },
];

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
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-rose-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 shadow-sm transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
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
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="rounded-lg font-display text-lg font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Application Comptable
              </Link>
              <Link
                href="/bilan"
                className="rounded-lg text-sm font-medium text-muted-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                Gestion des bilans
              </Link>
            </nav>
            <div className="text-right">
              <span className="mr-4 text-sm text-muted-foreground">
                {user?.name || user?.email}
              </span>
              <span className="text-xs text-muted-foreground">
                {user?.role}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero / bienvenue */}
        <section className="rounded-3xl border border-border border-l-4 border-l-[#C9973F] bg-card p-6 shadow-soft sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8F6B1F]">
            Votre espace comptable
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Bienvenue dans Comptable
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            Gérez vos factures, paiements, transactions et votre bilan depuis
            un seul endroit — vos données restent sur votre ordinateur.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/bilan/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Créer un bilan
            </Link>
            <Link
              href="/aide"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground shadow-sm transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Lire le guide d’utilisation
            </Link>
          </div>
        </section>

        {/* Que voulez-vous faire ? */}
        <section aria-labelledby="modules-title">
          <h2
            id="modules-title"
            className="font-display text-2xl font-semibold tracking-tight text-foreground"
          >
            Que voulez-vous faire&nbsp;?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Chaque module correspond à une tâche&nbsp;: choisissez celui qui
            correspond à ce que vous souhaitez accomplir.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MODULES.map((module) => (
              <Link
                key={module.href}
                href={module.href}
                className="group rounded-2xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${module.accent}`}
                >
                  <module.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-foreground group-hover:text-primary">
                  {module.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {module.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Ouvrir
                  <ArrowRight
                    className="h-4 w-4 transition group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Premiers pas */}
        <section
          aria-labelledby="first-steps-title"
          className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
        >
          <h2
            id="first-steps-title"
            className="font-display text-2xl font-semibold tracking-tight text-foreground"
          >
            Premiers pas
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Trois étapes pour être prêt à travailler&nbsp;: votre organisation,
            vos clients, puis votre première facture.
          </p>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {FIRST_STEPS.map((step, index) => (
              <li key={step.title}>
                <Link
                  href={step.href}
                  className="group flex h-full gap-4 rounded-2xl border border-border bg-white p-5 transition hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-display text-base font-bold text-primary-foreground"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                  <span>
                    <span className="block font-display font-semibold text-foreground group-hover:text-primary">
                      {step.title}
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {step.description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {/* Votre activité récente */}
        <section aria-labelledby="recent-title">
          <h2
            id="recent-title"
            className="font-display text-2xl font-semibold tracking-tight text-foreground"
          >
            Votre activité récente
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Vos modèles et vos brouillons de bilan, tels que vous les avez
            laissés la dernière fois.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-lifted">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  Modèles de bilan
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <LayoutTemplate className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              {templatesLoading ? (
                <div className="mt-3 h-9 w-16 animate-pulse rounded-lg bg-muted" />
              ) : (
                <p className="mt-1 font-display text-3xl font-bold tabular-nums tracking-tight text-foreground">
                  {templateCount}
                </p>
              )}
              <p className="mt-2 text-sm text-muted-foreground">
                Des modèles réutilisables pour préparer vos prochains bilans
                sans repartir de zéro.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-lifted">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  Brouillons de bilan
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C9973F]/10 text-[#8F6B1F]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              {draftsLoading ? (
                <div className="mt-3 h-9 w-16 animate-pulse rounded-lg bg-muted" />
              ) : (
                <p className="mt-1 font-display text-3xl font-bold tabular-nums tracking-tight text-foreground">
                  {draftCount}
                </p>
              )}
              <p className="mt-2 text-sm text-muted-foreground">
                Vos bilans en cours de préparation, prêts à être repris à tout
                moment.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C9973F]/10 text-[#8F6B1F]">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                Brouillons de bilan récents
              </h3>
            </div>
            {draftsLoading ? (
              <SectionSkeleton />
            ) : draftsError ? (
              <ErrorCard
                message="Impossible de charger les brouillons."
                onRetry={() => void refetchDrafts()}
              />
            ) : draftCount === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C9973F]/10 text-[#8F6B1F]">
                  <FolderOpen className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="font-display text-lg font-semibold text-foreground">
                  Créez votre premier bilan…
                </p>
                <p className="max-w-md text-sm text-muted-foreground">
                  Un brouillon vous permet de préparer votre bilan étape par
                  étape, de vérifier son équilibre, puis de l’exporter.
                </p>
                <Link
                  href="/bilan"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Créer mon premier bilan
                </Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {recentDrafts.map((draft) => (
                  <li key={draft.id}>
                    <Link
                      href={`/bilan/${draft.id}`}
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-3 shadow-soft transition hover:shadow-lifted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground group-hover:text-primary">
                          {draft.name}
                        </p>
                        <p className="text-sm tabular-nums text-muted-foreground">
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
                          className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-8">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
                Modèles de bilan
              </h3>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              Un modèle est une structure réutilisable&nbsp;: créez-en un pour
              aller plus vite lors de vos prochains bilans.
            </p>
            {templatesLoading ? (
              <SectionSkeleton />
            ) : templatesError ? (
              <ErrorCard
                message="Impossible de charger les modèles."
                onRetry={() => void refetchTemplates()}
              />
            ) : templateCount === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <LayoutTemplate className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="font-display text-lg font-semibold text-foreground">
                  Aucun modèle pour le moment
                </p>
                <p className="max-w-md text-sm text-muted-foreground">
                  Créez votre premier modèle pour réutiliser la même structure
                  d’une année sur l’autre.
                </p>
                <Link
                  href="/bilan/templates/create"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Créer un modèle
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
                <table className="min-w-full divide-y divide-border">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Nom
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Sections
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Créé le
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(templates ?? []).map((template) => (
                      <tr key={template.id} className="transition-colors hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm font-medium text-foreground">
                          {template.name}
                        </td>
                        <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">
                          {template.sections?.length ?? 0}
                        </td>
                        <td className="px-4 py-3 text-sm tabular-nums text-muted-foreground">
                          {formatDate(template.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
