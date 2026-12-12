'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { formatFrenchCurrency, formatFrenchDate } from '@/lib/formatters';
import { Plus, Users } from 'lucide-react';
import type { ClientFull } from '@/services/clients.service';

interface ClientsTableProps {
  clients: ClientFull[];
  isLoading?: boolean;
  onCreate?: () => void;
  onView?: (client: ClientFull) => void;
}

export function ClientsTable({ clients, isLoading, onCreate, onView }: ClientsTableProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [clients, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
        <Input
          placeholder="Rechercher un client..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
          aria-label="Rechercher un client"
        />
        <Button onClick={onCreate}>
          <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Ajouter un client
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-soft">
        <table className="w-full text-sm" role="table" aria-label="Clients">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Nom</th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Email</th>
              <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Solde</th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Statut</th>
              <th className="px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col">Créé</th>
              <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-slate-500" scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 bg-white">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Chargement...</td></tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  <div className="flex flex-col items-center gap-3 py-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                      <Users className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p>Aucun client</p>
                    {onCreate && (
                      <Button onClick={onCreate}>
                        <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                        Ajouter un client
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((client) => (
                <tr
                  key={client.id}
                  className="cursor-pointer transition-colors hover:bg-indigo-50/40"
                  onClick={() => onView?.(client)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => { if (e.key === 'Enter') onView?.(client); }}
                  aria-label={`Voir ${client.name}`}
                >
                  <td className="px-4 py-3 font-medium text-slate-900">{client.name}</td>
                  <td className="px-4 py-3 text-slate-700">{client.email}</td>
                  <td className={cn('px-4 py-3 text-right font-medium tabular-nums', client.balance >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                    {formatFrenchCurrency(client.balance)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={client.status === 'active' ? 'success' : 'secondary'} className="gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      {client.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{formatFrenchDate(client.createdAt)}</td>
                  <td className="px-4 py-3"></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
