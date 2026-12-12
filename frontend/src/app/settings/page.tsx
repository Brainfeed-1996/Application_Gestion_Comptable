'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useLocalStorage } from '@/hooks/use-local-storage';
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
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900">Paramètres</h1>
          <p className="mt-1 text-sm text-slate-500">Gérez les paramètres de votre compte et entreprise</p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
          <SettingsNav />

          <div className="space-y-6">
        <Card className="border-slate-200/80 shadow-sm transition-shadow hover:shadow-md">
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
                    'relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-600/40 focus:ring-offset-2',
                    theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300'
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
            <Link key={item.href} href={item.href} className="rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-600/40 focus:ring-offset-2">
              <Card className="h-full border-slate-200/80 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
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
