'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CategoryManager } from '@/components/transactions/CategoryManager';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Category } from '@/types/transaction';
import { Lightbulb } from 'lucide-react';

export default function CategoriesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Chargement...
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-[28px] font-semibold tracking-tight text-foreground">Catégories</h2>
          <p className="text-sm text-muted-foreground mt-1">Organisez vos catégories de transactions</p>
        </div>
        <div className="flex gap-3 rounded-xl border border-border border-l-4 border-l-accent bg-secondary/50 px-4 py-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-foreground/80">
            Classez vos recettes et dépenses pour y voir clair ensuite : créez une catégorie (nom, parent, couleur, icône), puis réordonnez-la par glisser-déposer. Commencez par le nom de votre première catégorie.
          </p>
        </div>
        <CategoryManager
          categories={categories}
          onCategoriesChange={setCategories}
        />
        <Card className="rounded-2xl border-border shadow-soft">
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
