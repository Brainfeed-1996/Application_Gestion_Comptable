'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Calculator } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { twoFactorSchema } from '@/lib/validators';

export default function TwoFactorPage() {
  const router = useRouter();
  const { verifyTwoFactor, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated && !localStorage.getItem('access_token')) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const handleVerify = async (code: string) => {
    try {
      await verifyTwoFactor.mutateAsync(code, {
        onSuccess: () => {
          router.push('/dashboard');
          router.refresh();
        },
      });
    } catch {
      // Error handled by mutation
    }
  };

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
            <CardTitle>Vérification en deux étapes</CardTitle>
            <p className="text-sm text-muted-foreground">Entrez le code reçu par SMS ou email</p>
          </CardHeader>
          <CardContent>
            <SixDigitInput onVerify={handleVerify} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SixDigitInput({ onVerify }: { onVerify: (code: string) => void }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''));
  const [error, setError] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const validate = (code: string) => {
    const result = twoFactorSchema.safeParse({ code });
    return result.success;
  };

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      const chars = value.slice(0, 6).split('');
      const newDigits = [...digits];
      chars.forEach((char, i) => {
        const pos = index + i;
        if (pos < 6) newDigits[pos] = char;
      });
      setDigits(newDigits);
    } else if (/^\d$/.test(value)) {
      const newDigits = [...digits];
      newDigits[index] = value;
      setDigits(newDigits);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (!validate(code)) {
      setError('Code invalide');
      return;
    }
    setError('');
    onVerify(code);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="flex justify-center gap-2" role="group" aria-label="Code de vérification">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => { inputRefs.current[index] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            className="h-14 w-12 text-center text-xl font-bold rounded-md border border-slate-200 bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            aria-label={`Chiffre ${index + 1} sur 6`}
          />
        ))}
      </div>
      {error && <p className="text-sm text-destructive text-center">{error}</p>}
      <Button type="submit" className="w-full" disabled={digits.join('').length !== 6}>
        Vérifier
      </Button>
    </form>
  );
}
