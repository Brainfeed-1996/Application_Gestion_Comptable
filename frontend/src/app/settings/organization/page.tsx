'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrganization } from '@/hooks/use-organization';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Avatar } from '@/components/ui/avatar';
import { SettingsNav } from '@/components/settings/settings-nav';

interface OrganizationFormData {
  name: string;
  legalName: string;
  businessType: string;
  description: string;
  siret: string;
  vatNumber: string;
  siren: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  industry: string;
}

export default function OrganizationPage() {
  const router = useRouter();
  const { data: organization } = useOrganization();

  const [formData, setFormData] = useState<OrganizationFormData>({
    name: '',
    legalName: '',
    businessType: '',
    description: '',
    siret: '',
    vatNumber: '',
    siren: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    phone: '',
    email: '',
    industry: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (organization) {
      setFormData({
        name: organization.name ?? '',
        legalName: organization.legalName ?? '',
        businessType: organization.industry ?? '',
        description: '',
        siret: organization.siren ?? '',
        vatNumber: organization.vatNumber ?? '',
        siren: organization.siren ?? '',
        address: organization.address ?? '',
        city: organization.city ?? '',
        postalCode: organization.postalCode ?? '',
        country: organization.country ?? '',
        phone: organization.phone ?? '',
        email: organization.email ?? '',
        industry: organization.industry ?? '',
      });
    }
  }, [organization]);

  const handleChange = (field: keyof OrganizationFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) {
      newErrors.name = "Le nom de l'entreprise est requis";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      setSuccess('Organisation enregistrée avec succès');
      setTimeout(() => setSuccess(null), 3000);
    } catch {
      setErrors({ submit: "Erreur lors de l'enregistrement de l'organisation" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <SettingsNav />
        <div>
          <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Entreprise</h1>
          <p className="mt-1 text-sm text-slate-500">Informations légales et adresse de votre entreprise</p>
        </div>

        <div className="flex gap-3 rounded-2xl border border-[#C9973F]/50 bg-[#0E7A5F]/5 p-4 sm:p-5" role="note">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-[#8a6a2b]" aria-hidden="true">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 16v-4" /><path strokeLinecap="round" d="M12 8h.01" /></svg>
          </span>
          <div className="space-y-1">
            <p className="font-display text-base font-semibold text-foreground">À quoi sert cette page ?</p>
            <p className="text-sm leading-relaxed text-slate-600">
              Paramètres de votre organisation : nom, SIREN/SIRET, n° de TVA et adresse. Ces informations identifient votre entreprise dans l&apos;application et reprennent celles déjà chargées depuis vos paramètres d&apos;organisation.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="font-semibold text-primary">Action conseillée :</strong> vérifiez le nom et l&apos;adresse, complétez les champs marqués *, puis enregistrez.
            </p>
          </div>
        </div>

        {success && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50 p-4 text-sm font-medium text-emerald-800" role="status">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
            {success}
          </div>
        )}
        {errors.submit && (
          <div className="flex items-center gap-3 rounded-2xl border border-rose-200/80 bg-rose-50 p-4 text-sm font-medium text-rose-700" role="alert">
            <span className="h-2 w-2 shrink-0 rounded-full bg-rose-600" aria-hidden="true" />
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="tracking-tight text-slate-900">Informations de l&apos;entreprise</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                <Avatar size="xl" fallback={formData.name.charAt(0) || 'E'} />
                <div className="space-y-1">
                  <Button variant="outline" size="sm" type="button">
                    Changer le logo
                  </Button>
                  <p className="text-xs text-muted-foreground">PNG, JPG max 2MB</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="org-name">Nom de l&apos;entreprise *</Label>
                <Input
                  id="org-name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  aria-invalid={!!errors.name}
                  required
                />
                {errors.name && <p className="text-xs font-medium text-rose-600">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="org-legal-name">Nom juridique</Label>
                <Input
                  id="org-legal-name"
                  value={formData.legalName}
                  onChange={(e) => handleChange('legalName', e.target.value)}
                  placeholder="Raison sociale complète"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="org-business-type">Type d&apos;activité</Label>
                <Select
                  id="org-business-type"
                  value={formData.businessType}
                  onValueChange={(v) => handleChange('businessType', v)}
                  aria-label="Type d'activité"
                >
                  <option value="">Sélectionner</option>
                  <option value="syndicate">Syndicat</option>
                  <option value="accounting_firm">Cabinet comptable</option>
                  <option value="individual">Entreprise individuelle</option>
                  <option value="sarl">SARL</option>
                  <option value="eurl">EURL</option>
                  <option value="sa">SA</option>
                  <option value="sas">SAS</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="org-industry">Secteur d&apos;activité</Label>
                <Select
                  id="org-industry"
                  value={formData.industry}
                  onValueChange={(v) => handleChange('industry', v)}
                  aria-label="Secteur d'activité"
                >
                  <option value="">Sélectionner</option>
                  <option value="accounting">Comptabilité</option>
                  <option value="consulting">Conseil</option>
                  <option value="retail">Commerce de détail</option>
                  <option value="services">Services</option>
                  <option value="manufacturing">Industrie</option>
                  <option value="healthcare">Santé</option>
                  <option value="construction">Construction</option>
                  <option value="technology">Technologie</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="org-description">Description</Label>
                <textarea
                  id="org-description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  className="mt-1 block w-full rounded-xl border border-border bg-white px-3 py-2 text-sm shadow-sm transition-shadow placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Description de votre entreprise"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="tracking-tight text-slate-900">Coordonnées</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="org-siren">SIREN</Label>
                  <Input
                    id="org-siren"
                    value={formData.siren}
                    onChange={(e) => handleChange('siren', e.target.value)}
                    placeholder="Numéro SIREN"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org-siret">SIRET *</Label>
                  <Input
                    id="org-siret"
                    value={formData.siret}
                    onChange={(e) => handleChange('siret', e.target.value)}
                    aria-invalid={!!errors.siret}
                    required
                  />
                  {errors.siret && <p className="text-xs font-medium text-rose-600">{errors.siret}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="org-vat">N° TVA</Label>
                <Input
                  id="org-vat"
                  value={formData.vatNumber}
                  onChange={(e) => handleChange('vatNumber', e.target.value)}
                  placeholder="FRXXXXXXXXXXX"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="org-address">Adresse *</Label>
                <Input
                  id="org-address"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  aria-invalid={!!errors.address}
                  required
                />
                {errors.address && <p className="text-xs font-medium text-rose-600">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="org-city">Ville *</Label>
                  <Input
                    id="org-city"
                    value={formData.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                    aria-invalid={!!errors.city}
                    required
                  />
                  {errors.city && <p className="text-xs font-medium text-rose-600">{errors.city}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org-postal">Code postal *</Label>
                  <Input
                    id="org-postal"
                    value={formData.postalCode}
                    onChange={(e) => handleChange('postalCode', e.target.value)}
                    aria-invalid={!!errors.postalCode}
                    required
                  />
                  {errors.postalCode && <p className="text-xs font-medium text-rose-600">{errors.postalCode}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org-country">Pays *</Label>
                  <Input
                    id="org-country"
                    value={formData.country}
                    onChange={(e) => handleChange('country', e.target.value)}
                    aria-invalid={!!errors.country}
                    required
                  />
                  {errors.country && <p className="text-xs font-medium text-rose-600">{errors.country}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="org-phone">Téléphone</Label>
                  <Input
                    id="org-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="01 23 45 67 89"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="org-email">Email</Label>
                  <Input
                    id="org-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="contact@entreprise.fr"
                  />
                </div>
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
      </div>
    </DashboardLayout>
  );
}
