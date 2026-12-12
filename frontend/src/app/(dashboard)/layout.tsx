'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/sidebar';
import Header from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Providers } from '@/components/providers';
import { ToastProvider } from '@/components/ui/toast-provider';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <Providers>
      <ToastProvider position="top-right">
        <div className="min-h-screen bg-[#F7F5F0] text-foreground">
          <Sidebar pathname={pathname} />
          <div className={cn('transition-[margin] duration-200', sidebarOpen ? 'ml-0' : 'ml-64')}>
            <Header
              title={getPageTitle(pathname)}
              onMenuClick={() => setSidebarOpen(!sidebarOpen)}
            />
            <main className="p-6 pb-20" role="main" aria-label="Contenu principal">
              {children}
            </main>
            <div className="fixed bottom-0 right-0 left-64">
              <Footer />
            </div>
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
