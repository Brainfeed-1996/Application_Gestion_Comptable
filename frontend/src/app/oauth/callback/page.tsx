'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Calculator } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export default function OAuthCallbackPage() {
  const router = useRouter();
  const { oauthCallback } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const token = searchParams.get('token') || searchParams.get('code');

      if (!token) {
        setError('Token OAuth non reçu');
        return;
      }

      try {
        await oauthCallback.mutateAsync(token, {
          onSuccess: () => {
            router.push('/dashboard');
            router.refresh();
          },
        });
      } catch {
        setError('Erreur lors de la connexion OAuth');
      }
    };

    handleCallback();
  }, [oauthCallback, router]);

  if (error) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-950 to-slate-900 p-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.35),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(139,92,246,0.25),transparent_60%)]"
        />
        <div className="relative w-full max-w-md">
          <Card className="w-full rounded-3xl border-slate-200/80 bg-white shadow-2xl">
            <CardHeader className="text-center">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md"
                aria-label="Comptable"
              >
                <Calculator className="h-6 w-6" aria-hidden="true" />
              </div>
              <CardTitle>Erreur</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-destructive">{error}</p>
              <Button onClick={() => router.push('/login')} className="mt-4 w-full">
                Retour à la connexion
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-950 to-slate-900 p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.35),transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(139,92,246,0.25),transparent_60%)]"
      />
      <div className="relative">
        <Spinner aria-label="Connexion OAuth en cours" />
      </div>
    </div>
  );
}
