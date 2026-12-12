'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/settings/profile', label: 'Profil', description: 'Nom, email, téléphone et avatar' },
  { href: '/settings/organization', label: 'Entreprise', description: 'Informations légales et adresse' },
  { href: '/settings/notifications', label: 'Notifications', description: 'Canaux et types de notifications' },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Paramètres" className="flex flex-row flex-wrap gap-2 lg:flex-col lg:flex-nowrap">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-2xl border px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2',
              active
                ? 'border-primary/80 bg-primary/10 shadow-sm'
                : 'border-border bg-white shadow-sm hover:border-primary/30 hover:bg-primary/10 hover:shadow-md'
            )}
          >
            <span className={cn('block text-sm font-semibold', active ? 'text-primary' : 'text-slate-900')}>
              {item.label}
            </span>
            <span className="mt-0.5 hidden text-xs text-slate-500 lg:block">{item.description}</span>
          </Link>
        );
      })}
    </nav>
  );
}
