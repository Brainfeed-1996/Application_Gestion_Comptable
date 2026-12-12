'use client';

import { useState } from 'react';
import { AlertTriangle, BellRing, Info, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';

export type AlertType = 'warning' | 'critical' | 'info';
export type AlertStatus = 'open' | 'acknowledged' | 'resolved';

export interface Alert {
  id: string;
  title: string;
  description: string;
  type: AlertType;
  status: AlertStatus;
  date: string;
}

const MOCK_ALERTS: Alert[] = [
  {
    id: '1',
    title: 'Facture en retard',
    description: 'Facture #INV-0042 dépasse le délai de paiement',
    type: 'critical',
    status: 'open',
    date: '2026-09-12',
  },
  {
    id: '2',
    title: 'Solde faible',
    description: 'Compte courant: solde inférieur à 1 000 €',
    type: 'warning',
    status: 'open',
    date: '2026-09-11',
  },
  {
    id: '3',
    title: 'TVA à déclarer',
    description: 'Déclaration TVA du 3e trimestre à soumettre avant le 30 septembre',
    type: 'info',
    status: 'open',
    date: '2026-09-10',
  },
  {
    id: '4',
    title: 'Transaction non réconciliée',
    description: '3 transactions en attente de rapprochement',
    type: 'warning',
    status: 'acknowledged',
    date: '2026-09-09',
  },
  {
    id: '5',
    title: 'Budget dépassé',
    description: 'Catégorie marketing dépasse de 15% le budget alloué',
    type: 'critical',
    status: 'resolved',
    date: '2026-09-08',
  },
];

const TYPE_LABELS: Record<AlertType, string> = {
  critical: 'Critique',
  warning: 'Avertissement',
  info: 'Information',
};

const STATUS_LABELS: Record<AlertStatus, string> = {
  open: 'Ouvert',
  acknowledged: 'Reconnu',
  resolved: 'Résolu',
};

const SEVERITY_STYLES: Record<
  AlertType,
  { pastille: string; dot: string; icon: typeof ShieldAlert }
> = {
  critical: {
    pastille: 'bg-rose-50 text-rose-600',
    dot: 'bg-rose-500',
    icon: ShieldAlert,
  },
  warning: {
    pastille: 'bg-amber-50 text-amber-600',
    dot: 'bg-amber-500',
    icon: AlertTriangle,
  },
  info: {
    pastille: 'bg-indigo-50 text-indigo-600',
    dot: 'bg-indigo-500',
    icon: Info,
  },
};

interface AlertsListProps {
  limit?: number;
  filterType?: AlertType | 'all';
  filterStatus?: AlertStatus | 'all';
}

export function AlertsList({ limit, filterType = 'all', filterStatus = 'all' }: AlertsListProps) {
  const [typeFilter, setTypeFilter] = useState<AlertType | 'all'>(filterType);
  const [statusFilter, setStatusFilter] = useState<AlertStatus | 'all'>(filterStatus);

  const filtered = MOCK_ALERTS.filter((a) => {
    if (typeFilter !== 'all' && a.type !== typeFilter) return false;
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    return true;
  }).slice(0, limit);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <div className="min-w-40 flex-1 sm:max-w-52">
          <Select
            value={typeFilter}
            onValueChange={(v) => setTypeFilter(v as AlertType | 'all')}
            aria-label="Filtrer par type"
            className="border-slate-200 bg-white focus-visible:ring-indigo-600"
          >
            <option value="all">Tous types</option>
            <option value="critical">Critique</option>
            <option value="warning">Avertissement</option>
            <option value="info">Information</option>
          </Select>
        </div>
        <div className="min-w-40 flex-1 sm:max-w-52">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as AlertStatus | 'all')}
            aria-label="Filtrer par statut"
            className="border-slate-200 bg-white focus-visible:ring-indigo-600"
          >
            <option value="all">Tous statuts</option>
            <option value="open">Ouvert</option>
            <option value="acknowledged">Reconnu</option>
            <option value="resolved">Résolu</option>
          </Select>
        </div>
      </div>

      <ul className="space-y-2" aria-label="Liste des alertes">
        {filtered.map((alert) => {
          const severity = SEVERITY_STYLES[alert.type];
          const SeverityIcon = severity.icon;
          return (
            <li key={alert.id}>
              <div
                className={cn(
                  'flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 transition hover:bg-slate-50 hover:shadow-sm',
                  alert.status === 'resolved' && 'opacity-50'
                )}
                role="alert"
              >
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                    severity.pastille,
                  )}
                >
                  <SeverityIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="secondary"
                      className={cn('gap-1.5', severity.pastille)}
                    >
                      <span
                        className={cn('h-1.5 w-1.5 rounded-full', severity.dot)}
                        aria-hidden="true"
                      />
                      {TYPE_LABELS[alert.type]}
                    </Badge>
                    <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                      {STATUS_LABELS[alert.status]}
                    </Badge>
                  </div>
                  <h4 className="mt-1 text-sm font-medium text-slate-900">{alert.title}</h4>
                  <p className="text-xs text-slate-500">{alert.description}</p>
                  <time className="mt-2 block text-xs tabular-nums text-slate-500">
                    {alert.date}
                  </time>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {filtered.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <BellRing className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-sm text-slate-500">Aucune alerte</p>
        </div>
      )}

      <Button
        variant="outline"
        className="w-full border-slate-200 bg-white focus-visible:ring-indigo-600"
        aria-label="Voir toutes les alertes"
      >
        Voir toutes les alertes
      </Button>
    </div>
  );
}
