'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { UsersManager } from '@/components/settings/UsersManager';

export default function UsersPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">Comptes locaux — page informative</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Application locale mono-utilisateur : cette page est informative ; aucun compte n&apos;est requis pour utiliser l&apos;app. Le tableau ci-dessous montre, à titre d&apos;exemple local, comment des rôles (administrateur, comptable, lecture seule, client) et un statut d&apos;activation se présenteraient.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> rien à faire pour utiliser l&apos;application — poursuivez directement dans le tableau de bord.
            </p>
          </div>
        </div>
        <UsersManager />
      </div>
    </DashboardLayout>
  );
}
