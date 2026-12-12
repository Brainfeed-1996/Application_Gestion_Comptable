'use client';

import { ArrowDownUp, BarChart3, FileText, Scale } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuickAction {
  label: string;
  href: string;
  icon: typeof ArrowDownUp;
  color: 'indigo' | 'emerald' | 'violet' | 'amber';
}

const ACTIONS: QuickAction[] = [
  {
    label: 'Ajouter transaction',
    href: '/transactions/new',
    color: 'indigo',
    icon: ArrowDownUp,
  },
  {
    label: 'Créer facture',
    href: '/invoices/new',
    color: 'emerald',
    icon: FileText,
  },
  {
    label: 'Nouveau bilan',
    href: '/bilan/new',
    color: 'violet',
    icon: Scale,
  },
  {
    label: 'Voir rapports',
    href: '/reports',
    color: 'amber',
    icon: BarChart3,
  },
];

const COLOR_CLASSES: Record<QuickAction['color'], string> = {
  indigo: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
  emerald: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
  violet: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600 group-hover:text-white',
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
            'group flex flex-col items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-sm transition hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2'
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
          <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
            {action.label}
          </span>
        </a>
      ))}
    </div>
  );
}

export default QuickActions;
