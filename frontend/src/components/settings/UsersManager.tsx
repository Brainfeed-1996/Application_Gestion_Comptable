'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Avatar } from '@/components/ui/avatar';
import type { User, UserRole } from '@/types/user';
import { cn } from '@/lib/utils';

interface UsersManagerProps {
  users?: User[];
}

const ROLES: UserRole[] = ['admin', 'accountant', 'viewer', 'client'];
const MOCK_USERS: User[] = [
  { id: '1', email: 'admin@company.com', name: 'Admin', role: 'admin', isActive: true, createdAt: '2026-01-01' },
  { id: '2', email: 'acc@company.com', name: 'Comptable', role: 'accountant', isActive: true, createdAt: '2026-02-01' },
  { id: '3', email: 'view@company.com', name: 'Vue', role: 'viewer', isActive: true, createdAt: '2026-03-01' },
];

export function UsersManager({ users }: UsersManagerProps) {
  const [search, setSearch] = useState('');
  const [userList, setUserList] = useState<User[]>(users || MOCK_USERS);
  const [showInvite, setShowInvite] = useState(false);

  const filtered = userList.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleRoleChange = (id: string, role: UserRole) => {
    setUserList((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role } : u))
    );
  };

  const toggleActive = (id: string) => {
    setUserList((prev) =>
      prev.map((u) => (u.id === id ? { ...u, isActive: !u.isActive } : u))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Comptes locaux</h2>
          <p className="mt-1 text-sm text-slate-500">
            <span className="tabular-nums">{userList.length}</span> compte{userList.length > 1 ? 's' : ''} local(aux) — rôles et statut d&apos;activation (liste informative, application locale sans compte).
          </p>
        </div>
        <Button onClick={() => setShowInvite(true)}>Inviter</Button>
      </div>

      {showInvite && (
        <Card className="border-border shadow-sm">
          <CardHeader><CardTitle className="tracking-tight text-slate-900">Inviter un utilisateur</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <InviteForm onClose={() => setShowInvite(false)} />
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        <Input
          placeholder="Rechercher..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm rounded-xl"
          aria-label="Rechercher un utilisateur"
        />
        <Select aria-label="Filtrer par rôle" className="rounded-xl">
          <option value="all">Tous rôles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
      </div>

      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm" role="table" aria-label="Liste des utilisateurs">
              <thead className="border-b border-border bg-slate-50">
                <tr>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500" scope="col">Utilisateur</th>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500" scope="col">Email</th>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500" scope="col">Rôle</th>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500" scope="col">Statut</th>
                  <th className="px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500" scope="col">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar fallback={user.name.charAt(0)} size="sm" />
                        <span className="font-medium text-slate-900">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-700">{user.email}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium',
                            user.role === 'admin' && 'border-primary/30 bg-primary/10 text-primary',
                            user.role === 'accountant' && 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
                            user.role === 'viewer' && 'border-border bg-slate-50 text-slate-600',
                            user.role === 'client' && 'border-amber-200/80 bg-amber-50 text-amber-700'
                          )}
                        >
                          {user.role}
                        </span>
                        <Select
                          value={user.role}
                          onValueChange={(v) => handleRoleChange(user.id, v as UserRole)}
                          aria-label={`Rôle de ${user.name}`}
                          className="w-36 rounded-xl"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </Select>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant={user.isActive ? 'success' : 'secondary'} className="gap-1.5">
                        <span className={cn('h-1.5 w-1.5 rounded-full', user.isActive ? 'bg-emerald-600' : 'bg-slate-400')} aria-hidden="true" />
                        {user.isActive ? 'Actif' : 'Inactif'}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleActive(user.id)}
                        aria-label={user.isActive ? `Désactiver ${user.name}` : `Activer ${user.name}`}
                      >
                        {user.isActive ? 'Désactiver' : 'Activer'}
                      </Button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-slate-500">
                      Aucun utilisateur ne correspond à la recherche.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function InviteForm({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('viewer');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="invite-email">Email *</Label>
        <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="invite-role">Rôle</Label>
        <Select value={role} onValueChange={(v) => setRole(v as UserRole)} aria-label="Rôle">
          <option value="admin">Admin</option>
          <option value="accountant">Comptable</option>
          <option value="viewer">Vue</option>
          <option value="client">Client</option>
        </Select>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
        <Button type="submit">Envoyer l&apos;invitation</Button>
      </div>
    </form>
  );
}
