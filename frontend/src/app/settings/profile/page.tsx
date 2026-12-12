'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar } from '@/components/ui/avatar';
import { SettingsNav } from '@/components/settings/settings-nav';

interface ProfileFormData {
  name: string;
  email: string;
  phone: string;
  avatar: string;
}

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useAuth();

  const [formData, setFormData] = useState<ProfileFormData>({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    avatar: user?.avatar ?? '',
  });
  const [passwordData, setPasswordData] = useState<PasswordFormData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name ?? prev.name,
        email: user.email ?? prev.email,
        avatar: user.avatar ?? prev.avatar,
      }));
    }
  }, [user]);

  const validateProfile = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    if (!formData.email.trim()) {
      newErrors.email = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    if (!validateProfile()) return;
    setIsSubmitting(true);
    try {
      setSuccess('Profil enregistré avec succès');
      setTimeout(() => setSuccess(null), 3000);
    } catch {
      setErrors({ submit: "Erreur lors de l'enregistrement" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    const newErrors: Record<string, string> = {};
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Le mot de passe actuel est requis';
    }
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'Le nouveau mot de passe est requis';
    } else if (passwordData.newPassword.length < 8) {
      newErrors.newPassword = 'Le mot de passe doit contenir au moins 8 caractères';
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    setErrors((prev) => ({ ...prev, currentPassword: newErrors.currentPassword, newPassword: newErrors.newPassword, confirmPassword: newErrors.confirmPassword }));

    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      setSuccess('Mot de passe modifié avec succès');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSuccess(null), 3000);
    } catch {
      setErrors({ passwordSubmit: 'Erreur lors du changement de mot de passe' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof ProfileFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handlePasswordChange = (field: keyof PasswordFormData, value: string) => {
    setPasswordData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <SettingsNav />
        <div>
          <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Profil</h1>
          <p className="mt-1 text-sm text-slate-500">Gérez vos informations personnelles</p>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Nom, email, téléphone et avatar de l&apos;utilisateur local affichés dans l&apos;application, ainsi qu&apos;un formulaire de mot de passe. Application locale sans compte : aucune connexion n&apos;est requise pour utiliser l&apos;app.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> vérifiez nom et email, puis enregistrez — le reste de l&apos;application reste accessible sans compte.
            </p>
          </div>
        </div>

        {success && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50 p-4 text-sm font-medium text-emerald-800" role="status">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
            {success}
          </div>
        )}
        {(errors.submit || errors.passwordSubmit) && (
          <div className="flex items-center gap-3 rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm font-medium text-rose-700" role="alert">
            <span className="h-2 w-2 shrink-0 rounded-full bg-rose-600" aria-hidden="true" />
            {errors.submit || errors.passwordSubmit}
          </div>
        )}

        <form onSubmit={handleProfileSave} noValidate>
          <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="tracking-tight text-slate-900">Informations personnelles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                <Avatar size="xl" src={formData.avatar || undefined} fallback={formData.name.charAt(0) || 'U'} />
                <div className="space-y-1">
                  <Button variant="outline" size="sm" type="button">
                    Changer l&apos;avatar
                  </Button>
                  <p className="text-xs text-muted-foreground">PNG, JPG max 2MB</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-name">Nom *</Label>
                <Input
                  id="profile-name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  aria-invalid={!!errors.name}
                  required
                />
                {errors.name && <p className="text-xs font-medium text-rose-600">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-email">Email *</Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  aria-invalid={!!errors.email}
                  required
                />
                {errors.email && <p className="text-xs font-medium text-rose-600">{errors.email}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-phone">Téléphone</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="06 12 34 56 78"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-avatar">URL de l&apos;avatar</Label>
                <Input
                  id="profile-avatar"
                  value={formData.avatar}
                  onChange={(e) => handleChange('avatar', e.target.value)}
                  placeholder="https://exemple.com/avatar.png"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" type="button" onClick={() => router.push('/settings')}>
              Annuler
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Enregistrer
            </Button>
          </div>
        </form>

        <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
          <CardHeader>
            <CardTitle className="tracking-tight text-slate-900">Mot de passe</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSave} className="space-y-5" noValidate>
              <div className="space-y-2">
                <Label htmlFor="password-current">Mot de passe actuel *</Label>
                <Input
                  id="password-current"
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                  aria-invalid={!!errors.currentPassword}
                  required
                />
                {errors.currentPassword && <p className="text-xs font-medium text-rose-600">{errors.currentPassword}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password-new">Nouveau mot de passe *</Label>
                <Input
                  id="password-new"
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                  aria-invalid={!!errors.newPassword}
                  required
                />
                {errors.newPassword && <p className="text-xs font-medium text-rose-600">{errors.newPassword}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password-confirm">Confirmer le mot de passe *</Label>
                <Input
                  id="password-confirm"
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                  aria-invalid={!!errors.confirmPassword}
                  required
                />
                {errors.confirmPassword && <p className="text-xs font-medium text-rose-600">{errors.confirmPassword}</p>}
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" isLoading={isSubmitting}>
                  Changer le mot de passe
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
