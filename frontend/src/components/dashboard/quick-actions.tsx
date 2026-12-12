'use client';

import { ArrowDownUp, BarChart3, FileText, Scale } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuickAction {
  label: string;
  href: string;
  icon: typeof ArrowDownUp;
  color: 'primary' | 'emerald' | 'gold' | 'amber';
}

/* Liens vérifiés dans src/app : /transactions/new, /invoices, /bilan/new,
   /compte-rendu (route rapports réelle ; /reports n’existe pas). */
const ACTIONS: QuickAction[] = [
  {
    label: 'Ajouter transaction',
    href: '/transactions/new',
    color: 'primary',
    icon: ArrowDownUp,
  },
  {
    label: 'Créer facture',
    href: '/invoices',
    color: 'emerald',
    icon: FileText,
  },
  {
    label: 'Nouveau bilan',
    href: '/bilan/new',
    color: 'gold',
    icon: Scale,
  },
  {
    label: 'Voir rapports',
    href: '/compte-rendu',
    color: 'amber',
    icon: BarChart3,
  },
];

const COLOR_CLASSES: Record<QuickAction['color'], string> = {
  primary: 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white',
  emerald: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
  gold: 'bg-[#C9973F]/10 text-[#8F6B1F] group-hover:bg-[#C9973F] group-hover:text-white',
  amber: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
};

export function QuickActions() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="region" aria-label="Actions rapides">
      {ACTIONS.map((action) => (
        <a
          key={action.label}
          href={action.href}
          aria-label={action.label}
          className={cn(
            'group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center shadow-soft transition hover:shadow-lifted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2'
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-full transition-colors',
              COLOR_CLASSES[action.color]
            )}
          >
            <action.icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-sm font-medium text-foreground/80 group-hover:text-foreground">
            {action.label}
          </span>
        </a>
      ))}
    </div>
  );
}

export default QuickActions;
