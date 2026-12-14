'use client';

import { usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/sidebar';
import Header from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Providers } from '@/components/providers';
import { ToastProvider } from '@/components/ui/toast-provider';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();

  return (
    <Providers>
      <ToastProvider position="top-right">
        <div className="flex min-h-dvh bg-[#F7F5F0] text-foreground">
          <Sidebar pathname={pathname} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header title={getPageTitle(pathname)} />
            <main className="flex-1 p-4 md:p-6" role="main" aria-label="Contenu principal">
              {children}
            </main>
            <Footer />
          </div>
        </div>
      </ToastProvider>
    </Providers>
  );
}

function getPageTitle(pathname: string): string {
  if (pathname === '/dashboard') return 'Tableau de bord';
  if (pathname.includes('/transactions')) return 'Transactions';
  if (pathname.includes('/invoices')) return 'Factures';
  if (pathname.includes('/clients')) return 'Clients';
  if (pathname.includes('/reports')) return 'Rapports';
  if (pathname.includes('/settings')) return 'Paramètres';
  return 'Application Comptable';
}
