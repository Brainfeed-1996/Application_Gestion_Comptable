'use client';

import Link from 'next/link';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { SettingsNav } from '@/components/settings/settings-nav';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useOrganization } from '@/hooks/use-organization';

export default function BillingSettingsPage() {
  const { data: organization, isLoading } = useOrganization();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">
            Abonnement &amp; Facturation
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérer votre abonnement et paiement
          </p>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Elle centralise l&apos;abonnement de l&apos;application et vos paiements. À ce jour,
              l&apos;API n&apos;expose aucun endpoint d&apos;abonnement : aucun plan, échéance ou
              moyen de paiement métier n&apos;est donc affiché ici — plutôt que des données
              inventées, vous retrouvez ci-dessous votre organisation réelle et l&apos;accès à vos
              paiements clients.
            </p>
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
          <SettingsNav />

          <div className="space-y-6">
            <Card className="rounded-2xl border-border shadow-soft">
              <CardHeader>
                <CardTitle className="tracking-tight text-slate-900">Organisation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {isLoading ? (
                  <p className="text-slate-500">Chargement de l&apos;organisation…</p>
                ) : organization ? (
                  <>
                    <p className="text-slate-700">
                      <strong className="font-semibold">{organization.name}</strong>
                    </p>
                    {organization.email && (
                      <p className="text-slate-500">{organization.email}</p>
                    )}
                    {organization.currency && (
                      <p className="text-slate-500">Devise : {organization.currency}</p>
                    )}
                  </>
                ) : (
                  <p className="text-slate-500">
                    Organisation indisponible pour le moment (réponse API vide ou erreur).
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-border shadow-soft">
              <CardHeader>
                <CardTitle className="tracking-tight text-slate-900">Abonnement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-relaxed text-slate-600">
                  Aucun abonnement actif n&apos;est renvoyé par l&apos;API : la gestion des plans
                  et de la facturation de l&apos;application n&apos;est pas encore branchée côté
                  serveur. Vos paiements reçus sur vos factures, eux, sont suivis dans la
                  rubrique Paiements.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/payments">
                    <Button variant="outline">Voir les paiements</Button>
                  </Link>
                  <Link href="/settings/organization">
                    <Button variant="outline">Voir l&apos;entreprise</Button>
                  </Link>
                  <Link href="/settings">
                    <Button variant="ghost">Retour aux paramètres</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
