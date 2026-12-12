'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CategoryManager } from '@/components/transactions/CategoryManager';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Category } from '@/types/transaction';

export default function CategoriesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500">
        Chargement...
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-[28px] font-bold tracking-tight text-slate-900">Catégories</h2>
          <p className="text-sm text-slate-500 mt-1">Organisez vos catégories de transactions</p>
        </div>
        <CategoryManager
          categories={categories}
          onCategoriesChange={setCategories}
        />
        <Card className="rounded-2xl border-slate-200/80 shadow-soft">
          <CardContent className="pt-6">
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => router.push('/transactions')}>Retour aux transactions</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
