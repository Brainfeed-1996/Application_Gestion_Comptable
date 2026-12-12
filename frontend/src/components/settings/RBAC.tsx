'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/user';

interface PermissionCell {
  role: UserRole;
  permission: string;
  allowed: boolean;
}

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  admin: 'border-indigo-200/80 bg-indigo-50 text-indigo-700',
  accountant: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
  viewer: 'border-slate-200/80 bg-slate-50 text-slate-600',
  client: 'border-amber-200/80 bg-amber-50 text-amber-700',
};

const ROLES: UserRole[] = ['admin', 'accountant', 'viewer', 'client'];

const PERMISSIONS = [
  { key: 'transactions:read', label: 'Transactions - Lecture', category: 'transactions' },
  { key: 'transactions:create', label: 'Transactions - Création', category: 'transactions' },
  { key: 'transactions:update', label: 'Transactions - Modification', category: 'transactions' },
  { key: 'transactions:delete', label: 'Transactions - Suppression', category: 'transactions' },
  { key: 'invoices:read', label: 'Factures - Lecture', category: 'invoices' },
  { key: 'invoices:create', label: 'Factures - Création', category: 'invoices' },
  { key: 'invoices:update', label: 'Factures - Modification', category: 'invoices' },
  { key: 'invoices:delete', label: 'Factures - Suppression', category: 'invoices' },
  { key: 'clients:read', label: 'Clients - Lecture', category: 'clients' },
  { key: 'clients:create', label: 'Clients - Création', category: 'clients' },
  { key: 'clients:update', label: 'Clients - Modification', category: 'clients' },
  { key: 'clients:delete', label: 'Clients - Suppression', category: 'clients' },
  { key: 'reports:read', label: 'Rapports - Lecture', category: 'reports' },
  { key: 'settings:read', label: 'Paramètres - Lecture', category: 'settings' },
  { key: 'settings:update', label: 'Paramètres - Modification', category: 'settings' },
  { key: 'users:manage', label: 'Utilisateurs - Gestion', category: 'users' },
  { key: 'rbac:manage', label: 'RBAC - Gestion', category: 'rbac' },
];

export function RBACMatrix() {
  const [cells, setCells] = useState<PermissionCell[]>(() => {
    const result: PermissionCell[] = [];
    ROLES.forEach((role) => {
      PERMISSIONS.forEach((p) => {
        const adminPerms = [
          'transactions:read', 'transactions:create', 'transactions:update', 'transactions:delete',
          'invoices:read', 'invoices:create', 'invoices:update', 'invoices:delete',
          'clients:read', 'clients:create', 'clients:update', 'clients:delete',
          'reports:read', 'settings:read', 'settings:update',
          'users:manage', 'rbac:manage',
        ];
        const accountantPerms = [
          'transactions:read', 'transactions:create', 'transactions:update',
          'invoices:read', 'invoices:create', 'invoices:update',
          'clients:read', 'clients:create', 'clients:update',
          'reports:read', 'settings:read',
        ];
        const viewerPerms = ['transactions:read', 'invoices:read', 'clients:read', 'reports:read'];
        const clientPerms = ['invoices:read', 'clients:read'];

        let allowed = false;
        if (role === 'admin') allowed = adminPerms.includes(p.key);
        else if (role === 'accountant') allowed = accountantPerms.includes(p.key);
        else if (role === 'viewer') allowed = viewerPerms.includes(p.key);
        else if (role === 'client') allowed = clientPerms.includes(p.key);

        result.push({ role, permission: p.key, allowed });
      });
    });
    return result;
  });

  const [saved, setSaved] = useState(false);

  const toggleCell = (role: UserRole, permission: string) => {
    setCells((prev) =>
      prev.map((c) =>
        c.role === role && c.permission === permission ? { ...c, allowed: !c.allowed } : c
      )
    );
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
  };

  const categories = Array.from(new Set(PERMISSIONS.map((p) => p.category)));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[28px] font-bold leading-tight tracking-tight text-slate-900">Matrice RBAC</h2>
          <p className="mt-1 text-sm text-slate-500">Permissions accordées à chaque rôle, par catégorie.</p>
        </div>
        <div className="flex items-center gap-2">
          {saved && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700" role="status">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
              Enregistré
            </span>
          )}
          <Button onClick={handleSave}>Enregistrer</Button>
        </div>
      </div>

      {categories.map((category) => {
        const perms = PERMISSIONS.filter((p) => p.category === category);
        return (
          <Card key={category} className="border-slate-200/80 shadow-sm transition-shadow hover:shadow-md">
            <CardHeader><CardTitle className="tracking-tight text-slate-900">{category.charAt(0).toUpperCase() + category.slice(1)}</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm" role="table" aria-label={`Permissions ${category}`}>
                  <thead className="border-b border-slate-200/80 bg-slate-50">
                    <tr>
                      <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500" scope="col">Permission</th>
                      {ROLES.map((role) => (
                        <th key={role} className="px-3 py-3 text-center" scope="col">
                          <span className={cn('inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider', ROLE_BADGE_STYLES[role])}>
                            {role}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {perms.map((perm) => (
                      <tr key={perm.key} className="transition-colors hover:bg-slate-50">
                        <td className="px-3 py-2.5 text-slate-900">{perm.label}</td>
                        {ROLES.map((role) => {
                          const cell = cells.find((c) => c.role === role && c.permission === perm.key);
                          return (
                            <td key={role} className="px-3 py-2.5 text-center">
                              <button
                                onClick={() => toggleCell(role, perm.key)}
                                className={cn(
                                  'h-6 w-6 rounded-md border transition-all focus:outline-none focus:ring-2 focus:ring-indigo-600/40 focus:ring-offset-2',
                                  cell?.allowed
                                    ? 'border-indigo-600 bg-indigo-600 shadow-sm hover:bg-indigo-700'
                                    : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/60'
                                )}
                                role="checkbox"
                                aria-checked={cell?.allowed}
                                aria-label={`${role} - ${perm.label}`}
                              >
                                {cell?.allowed && (
                                  <svg className="mx-auto h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                    <polyline points="20 6 9 17 4 12" />
                                  </svg>
                                )}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
