'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getTheme } from '@/lib/theme';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { SettingsNav } from '@/components/settings/settings-nav';

const SETTINGS_ITEMS = [
  {
    href: '/settings/profile',
    title: 'Profil',
    description: 'Nom, email, téléphone et avatar',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    href: '/settings/organization',
    title: 'Entreprise',
    description: 'Informations légales et adresse',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14m14 0v2m0 0h2m-2 0h-5m-9 0h3m2 0h5m-3 0v-5a1 1 0 00-1-1H9a1 1 0 00-1 1v5m-3 0h.01" />
      </svg>
    ),
  },
  {
    href: '/settings/notifications',
    title: 'Notifications',
    description: 'Préférences de notification',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14V11a6.002 6.002 0 00-5-5.917V5a2 2 0 10-4 0v.083A6.002 6.002 0 007 11v3a2 2 0 01-.595 3.595L5 17h5m7 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
  },
  {
    href: '/settings/billing',
    title: 'Abonnement & Facturation',
    description: 'Gérer votre abonnement et paiement',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h.01M15 12h.01M9 15a3 3 0 106 0 3 3 0 00-6 0z" />
      </svg>
    ),
  },
];

export default function SettingsPage() {
  const [theme, setTheme] = useState<"light" | "dark">(() => getTheme());

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', theme);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Paramètres</h1>
          <p className="mt-1 text-sm text-slate-500">Gérez les paramètres de votre compte et entreprise</p>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              C&apos;est le point d&apos;entrée de vos réglages : profil, informations de l&apos;entreprise (nom, SIREN, adresse — à renseigner dans la rubrique Entreprise), préférences de notifications et apparence claire ou sombre de l&apos;application.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> commencez par la rubrique Entreprise pour vérifier l&apos;identité légale de votre organisation.
            </p>
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
          <SettingsNav />

          <div className="space-y-6">
        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardHeader>
            <CardTitle className="tracking-tight text-slate-900">Thème</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-medium text-slate-900">Apparence</p>
                <p className="text-sm text-slate-500">
                  {theme === 'dark' ? 'Sombre' : 'Clair'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">Clair</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={theme === 'dark'}
                  aria-label="Basculer le thème"
                  onClick={toggleTheme}
                  className={cn(
                    'relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2',
                    theme === 'dark' ? 'bg-primary' : 'bg-slate-300'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform',
                      theme === 'dark' ? 'translate-x-4' : 'translate-x-0'
                    )}
                  />
                </button>
                <span className="text-sm text-slate-500">Sombre</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {SETTINGS_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2">
              <Card className="h-full border-border shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg tracking-tight text-slate-900">{item.title}</CardTitle>
                      <p className="mt-0.5 text-sm text-slate-500">{item.description}</p>
                    </div>
                    <span className="text-slate-300" aria-hidden="true">→</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
