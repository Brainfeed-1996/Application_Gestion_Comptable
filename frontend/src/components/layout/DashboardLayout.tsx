'use client';

import Sidebar from './sidebar';
import Header from './header';
import { Footer } from './footer';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div className="flex min-h-dvh bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 p-4 md:p-6" role="main" aria-label="Contenu principal">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}
