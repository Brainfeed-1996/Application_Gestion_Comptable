import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  ArrowDownUp,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Calculator,
  ClipboardList,
  CreditCard,
  Database,
  FileText,
  HardDrive,
  LayoutDashboard,
  Lightbulb,
  Receipt,
  Scale,
  Settings,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';

export const metadata = {
  title: 'Guide d’utilisation — Comptable',
  description:
    'Guide complet d’utilisation de Comptable : premiers pas, modules, glossaire comptable et questions fréquentes. Aucun compte requis, vos données restent sur votre ordinateur.',
};

type IconType = typeof BookOpen;

const SOMMAIRE: { id: string; label: string }[] = [
  { id: 'essentiel', label: 'L’essentiel en 30 secondes' },
  { id: 'premiers-pas', label: 'Premiers pas' },
  { id: 'tableau-de-bord', label: 'Tableau de bord' },
  { id: 'factures', label: 'Factures' },
  { id: 'paiements', label: 'Paiements' },
  { id: 'devis', label: 'Devis' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'clients', label: 'Clients' },
  { id: 'bilan', label: 'Bilan' },
  { id: 'rapports', label: 'Rapports' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'parametres', label: 'Paramètres' },
  { id: 'glossaire', label: 'Glossaire comptable' },
  { id: 'faq', label: 'Questions fréquentes' },
];

const ETAPES: { titre: string; texte: string; href: string; lien: string }[] = [
  {
    titre: 'Renseignez votre organisation',
    texte:
      'Nom de l’entreprise, informations légales et adresse : ces informations identifient votre activité dans l’application et sur vos documents.',
    href: '/settings/organization',
    lien: 'Ouvrir les paramètres de l’entreprise',
  },
  {
    titre: 'Créez vos clients et saisissez vos transactions',
    texte:
      'Ajoutez vos clients dans le module Clients, puis saisissez vos recettes et vos dépenses au fur et à mesure dans Transactions : ce sont elles qui alimentent vos rapports et votre bilan.',
    href: '/client',
    lien: 'Créer un client',
  },
  {
    titre: 'Émettez votre première facture',
    texte:
      'Créez une facture pour un client, transmettez-la-lui en statut Envoyée, puis suivez son règlement jusqu’au statut Payée.',
    href: '/invoices',
    lien: 'Créer une facture',
  },
  {
    titre: 'Enregistrez le premier paiement',
    texte:
      'Quand votre client règle, enregistrez le paiement en le rattachant à la facture correspondante. En passant au statut Complété, il s’applique à la facture.',
    href: '/payments',
    lien: 'Enregistrer un paiement',
  },
  {
    titre: 'Consultez vos rapports',
    texte:
      'Suivez votre compte de résultat, votre TVA et préparez votre bilan dans le module Bilan : modèle, brouillon, calcul, puis finalisation.',
    href: '/compte-rendu',
    lien: 'Voir le compte de résultat',
  },
];

const STATUTS_FACTURE: { libelle: string; texte: string }[] = [
  {
    libelle: 'Brouillon',
    texte: 'La facture est en préparation. Elle n’a pas encore été transmise au client.',
  },
  {
    libelle: 'Envoyée',
    texte: 'La facture a été transmise au client et attend son règlement.',
  },
  {
    libelle: 'Consultée',
    texte: 'Votre client a pris connaissance de la facture.',
  },
  {
    libelle: 'Partiellement payée',
    texte: 'Une partie seulement du montant a été réglée. Le reste reste dû.',
  },
  {
    libelle: 'Payée',
    texte: 'Le montant total a été réglé. La facture est soldée.',
  },
  {
    libelle: 'En retard',
    texte: 'L’échéance est dépassée et la facture n’est pas encore entièrement réglée.',
  },
  {
    libelle: 'Annulée',
    texte: 'La facture a été annulée et ne doit plus être réglée.',
  },
  {
    libelle: 'Remboursée',
    texte: 'Le montant a été remboursé à votre client.',
  },
];

const STATUTS_PAIEMENT: { libelle: string; texte: string }[] = [
  {
    libelle: 'En attente',
    texte: 'Le paiement est enregistré, mais pas encore appliqué à la facture.',
  },
  {
    libelle: 'Complété',
    texte: 'Le paiement est validé : son montant est appliqué à la facture rattachée.',
  },
  {
    libelle: 'Échoué',
    texte: 'Le paiement n’a pas abouti. Il ne solde rien du tout.',
  },
  {
    libelle: 'Remboursé',
    texte: 'Le montant a été restitué au payeur.',
  },
];

const GLOSSAIRE: { terme: string; definition: string }[] = [
  {
    terme: 'Actif',
    definition:
      'Ce que votre entreprise possède : trésorerie en banque ou en caisse, créances clients, matériel, stocks…',
  },
  {
    terme: 'Passif',
    definition:
      'Ce que votre entreprise doit : dettes envers les fournisseurs, emprunts, et capitaux propres (apports et résultat accumulé).',
  },
  {
    terme: 'Équilibre du bilan',
    definition:
      'Le total de l’actif est égal au total du passif. Si ce n’est pas le cas, le bilan est dit déséquilibré : il faut retrouver l’erreur de saisie.',
  },
  {
    terme: 'TVA collectée',
    definition:
      'La TVA que vous facturez à vos clients sur vos ventes. Vous la reversez ensuite à l’administration.',
  },
  {
    terme: 'TVA déductible',
    definition:
      'La TVA payée sur vos achats professionnels, que vous pouvez déduire de la TVA collectée.',
  },
  {
    terme: 'TVA due',
    definition:
      'Le solde net à payer : TVA collectée moins TVA déductible, sur la période déclarée.',
  },
  {
    terme: 'Écriture comptable',
    definition:
      'L’enregistrement d’un mouvement : une recette, une dépense, un paiement… avec sa date, son montant et sa catégorie.',
  },
  {
    terme: 'FEC',
    definition:
      'Fichier des écritures comptables : le fichier normalisé de vos écritures, destiné à l’administration fiscale.',
  },
  {
    terme: 'Rattachement',
    definition:
      'Le lien entre un paiement et la facture qu’il règle. C’est ce rattachement qui permet de solder la facture.',
  },
  {
    terme: 'Bénéfice (résultat net)',
    definition:
      'Ce qu’il reste lorsque les dépenses sont soustraites des revenus sur une période. Résultat positif : bénéfice ; négatif : perte.',
  },
  {
    terme: 'Trésorerie',
    definition:
      'L’argent réellement disponible sur vos comptes (banque, caisse…), à un instant donné.',
  },
  {
    terme: 'Facture d’avoir',
    definition:
      'Document qui corrige ou annule tout ou partie d’une facture déjà émise, par exemple après un retour ou une erreur de prix.',
  },
  {
    terme: 'Brouillon',
    definition:
      'Document en cours de préparation (facture ou bilan), modifiable librement avant validation définitive.',
  },
  {
    terme: 'Échéance',
    definition: 'La date limite à laquelle une facture doit être réglée par votre client.',
  },
];

const FAQ: { question: string; reponse: string }[] = [
  {
    question: 'Où sont mes données ?',
    reponse:
      'Sur votre ordinateur, dans une base de données locale SQLite. Avec la version .exe, le fichier se trouve dans %APPDATA%\\Application_Comptable\\comptable.db. Aucun compte n’est nécessaire et vos données ne sont pas stockées sur un serveur distant.',
  },
  {
    question: 'Comment sauvegarder mes données ?',
    reponse:
      'Fermez l’application, puis copiez le fichier de base de données (comptable.db) vers un autre dossier ou un support externe. Pour restaurer, recopiez ce fichier à son emplacement d’origine, application fermée. Conservez plusieurs copies datées si vous le pouvez.',
  },
  {
    question: 'Faut-il créer un compte pour utiliser l’application ?',
    reponse:
      'Non. L’application fonctionne en local, sans connexion : ouvrez-la et travaillez directement. C’est le mode prévu pour un usage mono-poste.',
  },
  {
    question: 'Plusieurs utilisateurs peuvent-ils travailler sur la même base ?',
    reponse:
      'Le mode local est mono-poste : une seule personne utilise la base à la fois. Évitez d’ouvrir le même fichier de base depuis plusieurs postes simultanément, au risque de l’endommager. Des écrans Utilisateurs et Rôles (RBAC) existent dans les paramètres, et un mode avec comptes peut être réactivé côté configuration en définissant AUTH_DISABLED=false.',
  },
  {
    question: 'Que faire si un montant est faux ?',
    reponse:
      'Corrigez à la source : rouvrez la transaction ou le paiement concerné et rectifiez le montant ou la catégorie. Si un bilan est déjà finalisé, ne réécrivez pas l’historique : conservez le document tel quel et enregistrez la correction dans les écritures suivantes. En cas de doute, demandez conseil à votre comptable.',
  },
  {
    question: 'Que faire si mon bilan n’est pas équilibré ?',
    reponse:
      'C’est le signe d’une erreur de saisie ou de catégorisation. Vérifiez vos dernières transactions, leurs montants et leurs catégories, puis recalculez le bilan. L’écran d’impression du bilan indique explicitement s’il est équilibré ou déséquilibré.',
  },
  {
    question: 'L’application fonctionne-t-elle sans connexion internet ?',
    reponse:
      'Oui, en usage local : toutes vos données restent sur votre ordinateur et les modules (factures, paiements, transactions, bilan, rapports) travaillent sur cette base locale.',
  },
];

function Tip({ children }: { children: ReactNode }) {
  return (
    <aside className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 text-sm leading-6 text-foreground sm:p-5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/15 text-[#8F6B1F]">
        <Lightbulb className="h-4 w-4" aria-hidden="true" />
      </span>
      <div>
        <p className="font-display font-semibold">Astuce</p>
        <div className="mt-1 text-muted-foreground">{children}</div>
      </div>
    </aside>
  );
}

function ModuleLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <p>
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
      >
        {children}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </p>
  );
}

function Section({
  id,
  icon: Icon,
  title,
  children,
}: {
  id: string;
  icon: IconType;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2
          id={`${id}-title`}
          className="pt-1.5 font-display text-2xl font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
      </div>
      <div className="mt-5 space-y-4 text-[15px] leading-7 text-muted-foreground">{children}</div>
    </section>
  );
}

export default function AidePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-3 rounded">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E7A5F] text-white">
              <Calculator className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">Comptable</span>
            <span className="hidden text-sm text-muted-foreground sm:inline">Guide d’utilisation</span>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Tableau de bord
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          <aside className="mb-8 lg:mb-0">
            <nav aria-label="Sommaire du guide" className="lg:sticky lg:top-24">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                <BookOpen className="h-4 w-4 text-[#8F6B1F]" aria-hidden="true" />
                Sommaire
              </p>
              <ul className="mt-3 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                {SOMMAIRE.map((item) => (
                  <li key={item.id} className="shrink-0 lg:shrink">
                    <a
                      href={`#${item.id}`}
                      className="block whitespace-nowrap rounded-full border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition hover:border-[#C9973F]/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:rounded-lg lg:px-3 lg:py-2 lg:whitespace-normal"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <main className="min-w-0 max-w-4xl space-y-6">
            <div className="rounded-3xl border border-border border-l-4 border-l-[#C9973F] bg-card p-6 shadow-soft sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8F6B1F]">
                Guide d’utilisation
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Bienvenue dans Comptable
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted-foreground">
                Ce guide explique, module par module, à quoi sert chaque partie de l’application
                et dans quel ordre l’utiliser au quotidien. Il présente aussi les mots de la
                comptabilité en langage simple, et répond aux questions les plus fréquentes.
              </p>
              <div className="mt-5 flex flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E7A5F]/10 px-3 py-1.5 font-medium text-[#0E7A5F]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Aucun compte nécessaire
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E7A5F]/10 px-3 py-1.5 font-medium text-[#0E7A5F]">
                  <Database className="h-4 w-4" aria-hidden="true" />
                  Vos données restent sur votre ordinateur
                </span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Commencer par le tableau de bord
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#premiers-pas"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  Aller aux premiers pas
                </a>
              </div>
            </div>

            <Section id="essentiel" icon={ShieldCheck} title="L’essentiel en 30 secondes">
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-semibold text-foreground">Aucun compte.</strong> Vous
                  ouvrez l’application et vous travaillez directement, sans inscription ni mot de
                  passe.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">
                    Tout reste sur votre ordinateur.
                  </strong>{' '}
                  Vos factures, paiements et transactions sont conservés dans une base locale,
                  pas sur un serveur distant.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">Par où commencer ?</strong>{' '}
                  Renseignez votre organisation dans les <a href="#parametres" className="font-medium text-primary underline-offset-4 hover:underline">Paramètres</a>, créez vos clients, émettez votre première facture, puis enregistrez le premier paiement.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">Le fil conducteur.</strong>{' '}
                  Les transactions alimentent vos rapports et votre bilan ; les paiements
                  rattachés soldent vos factures.
                </li>
              </ul>
              <Tip>
                <p>
                  Si vous découvrez l’application, suivez simplement les étapes numérotées des
                  Premiers pas ci-dessous : elles vous mènent de l’organisation à votre premier
                  rapport.
                </p>
              </Tip>
            </Section>

            <Section id="premiers-pas" icon={ClipboardList} title="Premiers pas">
              <p>
                Cinq étapes suffisent pour être opérationnel. Chacune mène directement au bon
                écran de l’application.
              </p>
              <ol className="space-y-4">
                {ETAPES.map((etape, index) => (
                  <li
                    key={etape.titre}
                    className="flex gap-4 rounded-2xl border border-border bg-background/60 p-4 sm:p-5"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-display text-base font-bold text-primary-foreground"
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-display font-semibold text-foreground">{etape.titre}</h3>
                      <p className="mt-1">{etape.texte}</p>
                      <Link
                        href={etape.href}
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
                      >
                        {etape.lien}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ol>
              <Tip>
                <p>
                  Saisissez vos transactions au fur et à mesure, plutôt qu’en fin de mois&nbsp;:
                  vos rapports et votre bilan n’en seront que plus fiables.
                </p>
              </Tip>
            </Section>

            <Section id="tableau-de-bord" icon={LayoutDashboard} title="Tableau de bord">
              <p>
                Le tableau de bord est votre page d’accueil : il rassemble l’accès à tous les
                modules et vous montre où vous en êtes. Vous y retrouvez notamment vos modèles
                et vos brouillons de bilan tels que vous les avez laissés, pour reprendre votre
                travail là où vous l’aviez interrompu.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Reprendre un brouillon de bilan en cours ou créer un nouveau bilan.</li>
                <li>Accéder en un clic aux factures, paiements, transactions, devis et rapports.</li>
                <li>Retrouver ce guide d’utilisation à tout moment.</li>
              </ul>
              <ModuleLink href="/dashboard">Ouvrir le tableau de bord</ModuleLink>
            </Section>

            <Section id="factures" icon={Receipt} title="Factures">
              <p>
                Le module Factures sert à créer et suivre vos factures clients, de leur
                préparation jusqu’à leur règlement complet. Vous pouvez y rechercher une facture
                et la filtrer par statut et par période de dates.
              </p>
              <h3 className="font-display text-lg font-semibold text-foreground">
                Le cycle de vie d’une facture
              </h3>
              <p>
                Une facture commence en brouillon. Une fois transmise à votre client, elle passe
                aux statuts Envoyée puis Consultée. Chaque paiement rattaché la fait progresser&nbsp;:
                elle devient Partiellement payée tant qu’il reste un montant dû, puis Payée
                lorsque le total est réglé.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {STATUTS_FACTURE.map((statut) => (
                  <div key={statut.libelle} className="rounded-xl border border-border p-4">
                    <p className="font-display font-semibold text-foreground">{statut.libelle}</p>
                    <p className="mt-1 text-sm leading-6">{statut.texte}</p>
                  </div>
                ))}
              </div>
              <Tip>
                <p>
                  Une facture En retard mérite d’être relancée rapidement&nbsp;: filtrez vos
                  factures par statut pour ne laisser passer aucune échéance.
                </p>
              </Tip>
              <ModuleLink href="/invoices">Ouvrir les factures</ModuleLink>
            </Section>

            <Section id="paiements" icon={CreditCard} title="Paiements">
              <p>
                Le module Paiements enregistre les règlements que vous recevez de vos clients
                (espèces, carte bancaire, virement ou chèque). Chaque paiement peut être{' '}
                <strong className="font-semibold text-foreground">rattaché à une facture</strong>{' '}
                existante, afin de savoir précisément quelle facture il règle.
              </p>
              <p>
                Tant que le paiement est En attente, il n’a aucun effet sur la facture. Lorsqu’il
                passe au statut <strong className="font-semibold text-foreground">Complété</strong>,
                son montant est appliqué à la facture rattachée : elle passe à Partiellement
                payée, puis à Payée quand le reste dû est soldé. Un montant supérieur au reste dû
                est refusé, pour éviter les erreurs de saisie.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {STATUTS_PAIEMENT.map((statut) => (
                  <div key={statut.libelle} className="rounded-xl border border-border p-4">
                    <p className="font-display font-semibold text-foreground">{statut.libelle}</p>
                    <p className="mt-1 text-sm leading-6">{statut.texte}</p>
                  </div>
                ))}
              </div>
              <ModuleLink href="/payments">Ouvrir les paiements</ModuleLink>
            </Section>

            <Section id="devis" icon={FileText} title="Devis">
              <p>
                Le module Devis sert à préparer vos propositions commerciales avant de les
                facturer. Vous y créez un devis pour un client, avec le détail de vos prestations.
              </p>
              <p>
                Lorsqu’un devis est accepté par votre client, l’écran Devis propose de le{' '}
                <strong className="font-semibold text-foreground">
                  convertir en facture
                </strong>
                , pour ne pas ressaisir les lignes à la main : la facture reprend le contenu du
                devis accepté et entre ensuite dans le cycle de vie décrit dans la section{' '}
                <a href="#factures" className="font-medium text-primary underline-offset-4 hover:underline">Factures</a>.
              </p>
              <ModuleLink href="/quotes">Ouvrir les devis</ModuleLink>
            </Section>

            <Section id="transactions" icon={ArrowDownUp} title="Transactions">
              <p>
                Les transactions sont le journal de vos mouvements d’argent au quotidien : ce que
                vous encaissez et ce que vous dépensez. Chaque transaction porte un libellé, un
                montant, une date et une catégorie (par exemple une dépense de fournitures ou une
                recette client).
              </p>
              <p>
                L’application peut{' '}
                <strong className="font-semibold text-foreground">
                  proposer une catégorie automatiquement
                </strong>{' '}
                à partir de mots-clés présents dans le libellé — un libellé évoquant l’électricité,
                un loyer ou un opérateur télécom est ainsi orienté vers la catégorie
                correspondante. Cette proposition reste indicative&nbsp;: si elle ne convient pas,
                corrigez la catégorie manuellement en modifiant la transaction. Les catégories
                elles-mêmes se gèrent dans l’écran des catégories de transactions.
              </p>
              <Tip>
                <p>
                  Formulez des libellés explicites (fournisseur, objet de la dépense) dès la
                  saisie&nbsp;: la catégorisation automatique en sera plus juste, et vos rapports
                  aussi.
                </p>
              </Tip>
              <ModuleLink href="/transactions">Ouvrir les transactions</ModuleLink>
            </Section>

            <Section id="clients" icon={Users} title="Clients">
              <p>
                Le module Clients conserve les coordonnées de vos clients et leur fiche
                individuelle. Vous pouvez filtrer la liste entre clients actifs et clients
                inactifs, et ouvrir la fiche d’un client pour retrouver ses informations.
              </p>
              <p>
                Créez vos clients dès le départ&nbsp;: ils sont ensuite sélectionnables pour vos
                devis et vos factures, sans avoir à ressaisir leurs coordonnées à chaque document.
              </p>
              <ModuleLink href="/client">Ouvrir les clients</ModuleLink>
            </Section>

            <Section id="bilan" icon={Scale} title="Bilan">
              <p>
                Le bilan est la photographie de votre entreprise à un instant donné : ce qu’elle{' '}
                <strong className="font-semibold text-foreground">possède</strong> (l’actif :
                trésorerie, créances clients, matériel…) et ce qu’elle{' '}
                <strong className="font-semibold text-foreground">doit</strong> (le passif :
                dettes, emprunts et capitaux propres). Dans un bilan correct, le total de l’actif
                est égal au total du passif : on dit qu’il est{' '}
                <strong className="font-semibold text-foreground">équilibré</strong>.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-semibold text-foreground">Modèles.</strong> Partez d’un
                  modèle de structure de bilan, conforme au Plan Comptable Général, ou créez vos
                  propres modèles dans l’écran des modèles.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">Brouillon.</strong> Vous
                  préparez votre bilan pas à pas&nbsp;: il est conservé au statut Brouillon et
                  vous pouvez le reprendre quand vous voulez.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">Calcul et équilibre.</strong>{' '}
                  L’application calcule les totaux par section (actif, passif, capitaux propres)
                  et signale si le bilan est équilibré ou déséquilibré.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">Finalisé.</strong> Une fois
                  vérifié, le brouillon est finalisé : c’est la version de référence de votre
                  bilan pour la période.
                </li>
              </ul>
              <p>
                L’assistant de création vous guide dans le choix du modèle, et l’écran du bilan
                permet de l’imprimer ou de l’exporter.
              </p>
              <Tip>
                <p>
                  Préparez votre bilan en plusieurs brouillons au fil de l’année&nbsp;: vous
                  n’aurez plus qu’à les vérifier et les finaliser en fin de période.
                </p>
              </Tip>
              <ModuleLink href="/bilan">Ouvrir le bilan</ModuleLink>
            </Section>

            <Section id="rapports" icon={BarChart3} title="Rapports">
              <p>
                Les rapports transforment vos saisies en documents de synthèse, par période.
                Trois écrans se complètent :
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-semibold text-foreground">Compte de résultat</strong>{' '}
                  (<Link href="/compte-rendu" className="font-medium text-primary underline-offset-4 hover:underline">/compte-rendu</Link>)
                  : vos revenus, vos dépenses et le résultat net de la période sélectionnée —
                  le bénéfice ou la perte dégagée.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">TVA</strong> (
                  <Link href="/tva" className="font-medium text-primary underline-offset-4 hover:underline">/tva</Link>)
                  : la TVA collectée sur vos ventes, la TVA déductible sur vos achats, et la TVA
                  due — le solde net à payer sur la période choisie.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">FEC</strong> (
                  <Link href="/fec" className="font-medium text-primary underline-offset-4 hover:underline">/fec</Link>)
                  : le fichier des écritures comptables, au format attendu par l’administration
                  fiscale, à partir de vos écritures enregistrées.
                </li>
              </ul>
              <Tip>
                <p>
                  Avant une déclaration, vérifiez que toutes vos transactions de la période sont
                  saisies et correctement catégorisées&nbsp;: vos rapports ne valent que ce que
                  valent vos saisies.
                </p>
              </Tip>
            </Section>

            <Section id="notifications" icon={Bell} title="Notifications">
              <p>
                Le module Notifications rassemble les messages que l’application vous signale
                pendant votre utilisation. Vous pouvez consulter le détail d’une notification,
                la marquer comme lue ou la supprimer. Vos préférences d’affichage se règlent
                dans les Paramètres, à la rubrique Notifications.
              </p>
              <ModuleLink href="/notifications">Ouvrir les notifications</ModuleLink>
            </Section>

            <Section id="parametres" icon={Settings} title="Paramètres">
              <p>
                Les Paramètres regroupent la configuration de votre espace de travail :
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="font-semibold text-foreground">Entreprise</strong> (“
                  <Link href="/settings/organization" className="font-medium text-primary underline-offset-4 hover:underline">/settings/organization</Link>
                  ”) : le nom de votre entreprise — requis —, ses informations légales et son
                  adresse.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">Profil</strong> (
                  <Link href="/settings/profile" className="font-medium text-primary underline-offset-4 hover:underline">/settings/profile</Link>
                  ) : nom, e-mail, téléphone et avatar de l’utilisateur.
                </li>
                <li>
                  <strong className="font-semibold text-foreground">Notifications</strong> (
                  <Link href="/settings/notifications" className="font-medium text-primary underline-offset-4 hover:underline">/settings/notifications</Link>
                  ) : vos préférences de notification.
                </li>
              </ul>
              <p>
                En mode local sans compte, l’application est mono-utilisateur : il n’y a ni
                connexion ni mot de passe à gérer, et vous travaillez directement sur votre base
                locale. Des écrans <strong className="font-semibold text-foreground">Utilisateurs</strong>{' '}
                (<Link href="/users" className="font-medium text-primary underline-offset-4 hover:underline">/users</Link>)
                et <strong className="font-semibold text-foreground">Rôles et permissions</strong>{' '}
                (<Link href="/rbac" className="font-medium text-primary underline-offset-4 hover:underline">/rbac</Link>)
                existent pour un usage multi-utilisateurs avec comptes&nbsp;: ce mode peut être
                réactivé côté configuration en définissant{' '}
                <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground">
                  AUTH_DISABLED=false
                </code>
                .
              </p>
              <ModuleLink href="/settings">Ouvrir les paramètres</ModuleLink>
            </Section>

            <Section id="glossaire" icon={BookOpen} title="Glossaire comptable">
              <p>
                Les mots essentiels de la comptabilité, définis simplement. Gardez cette page
                sous la main lors de vos premières saisies.
              </p>
              <dl className="grid gap-3 sm:grid-cols-2">
                {GLOSSAIRE.map((item) => (
                  <div key={item.terme} className="rounded-xl border border-border p-4">
                    <dt className="font-display font-semibold text-foreground">{item.terme}</dt>
                    <dd className="mt-1 text-sm leading-6">{item.definition}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section id="faq" icon={TrendingUp} title="Questions fréquentes">
              <div className="space-y-5">
                {FAQ.map((item) => (
                  <div key={item.question}>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {item.question}
                    </h3>
                    <p className="mt-1">{item.reponse}</p>
                  </div>
                ))}
              </div>
              <Tip>
                <p>
                  En cas de doute sur une écriture ou un montant, la règle d’or est de ne jamais
                  réécrire l’historique&nbsp;: corrigez à la source lorsque c’est encore possible,
                  et conservez la trace de vos corrections.
                </p>
              </Tip>
              <p className="flex items-start gap-2 text-sm">
                <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6B1F]" aria-hidden="true" />
                <span>
                  Sauvegarde : pensez à copier régulièrement votre fichier{' '}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[13px] text-foreground">
                    comptable.db
                  </code>{' '}
                  vers un autre emplacement que votre dossier d’application.
                </span>
              </p>
            </Section>

            <footer className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-border border-l-4 border-l-[#C9973F] bg-card p-6 shadow-soft sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="font-display text-lg font-semibold text-foreground">
                  Prêt à travailler&nbsp;?
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Repartez de votre page d’accueil et suivez les premiers pas du guide.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Retour au tableau de bord
              </Link>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
