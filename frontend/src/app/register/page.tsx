'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calculator } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { registerSchema } from '@/lib/validators';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isAuthenticated, isLoading } = useAuth();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isLoading, isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      confirmPassword: formData.get('confirmPassword') as string,
    };

    const validation = registerSchema.safeParse(data);
    if (!validation.success) {
      const newErrors: Record<string, string> = {};
      validation.error.errors.forEach((err) => {
        const path = err.path[0] as string;
        newErrors[path] = err.message;
      });
      setErrors(newErrors);
      setServerError('');
      return;
    }

    try {
      setServerError('');
      await register.mutateAsync(data, {
        onSuccess: () => {
          router.push('/login');
          router.refresh();
        },
      });
    } catch {
      setServerError('Erreur lors de l\'inscription.');
    }
  };

  if (isLoading || isAuthenticated) {
    return null;
  }

  return (
    <Card className="w-full max-w-md rounded-3xl border-slate-200/80 bg-white shadow-2xl">
      <CardHeader className="text-center">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md"
          aria-label="Comptable"
        >
          <Calculator className="h-6 w-6" aria-hidden="true" />
        </div>
        <CardTitle className="text-2xl">Créer un compte</CardTitle>
        <p className="text-sm text-muted-foreground">Rejoignez l&apos;application comptable</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {serverError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
              {serverError}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="name">Nom complet</Label>
            <Input
              id="name"
              name="name"
              type="text"
              required
              autoComplete="name"
              aria-invalid={!!errors.name}
              className="border-slate-200 focus-visible:ring-indigo-600"
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="reg-email">Email</Label>
            <Input
              id="reg-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              aria-invalid={!!errors.email}
              className="border-slate-200 focus-visible:ring-indigo-600"
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="reg-password">Mot de passe</Label>
            <Input
              id="reg-password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              className="border-slate-200 focus-visible:ring-indigo-600"
            />
            {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              className="border-slate-200 focus-visible:ring-indigo-600"
            />
            {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
          </div>
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500"
            disabled={register.isPending}
          >
            {register.isPending ? 'Création...' : 'Créer mon compte'}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Déjà inscrit ?{' '}
            <Link href="/login" className="underline underline-offset-2 hover:text-primary">
              Se connecter
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
