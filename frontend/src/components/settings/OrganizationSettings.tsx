'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar } from '@/components/ui/avatar';
import type { Organization } from '@/types/organization';

interface OrganizationSettingsProps {
  organization?: Organization;
}

export function OrganizationSettings({ organization }: OrganizationSettingsProps) {
  const defaultOrg: Organization = {
    id: '1',
    name: 'Mon Entreprise',
    siret: '12345678901234',
    address: '12 Rue de Paris',
    city: 'Paris',
    postalCode: '75001',
    country: 'France',
    currency: 'EUR',
    vatNumber: 'FR12345678901',
  };

  const org = organization || defaultOrg;
  const [data, setData] = useState(org);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-foreground">Paramètres de l&apos;entreprise</h2>
        <p className="mt-1 text-sm text-slate-500">Informations de base, adresse et devise de l&apos;entreprise.</p>
      </div>

      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardHeader><CardTitle className="tracking-tight text-slate-900">Informations</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar size="xl" fallback={data.name.charAt(0)} />
            <div>
              <Button variant="outline" className="mb-2">Changer le logo</Button>
              <p className="text-xs text-muted-foreground">PNG, JPG max 2MB</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="org-name">Nom de l&apos;entreprise *</Label>
            <Input id="org-name" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="org-siret">SIRET</Label>
              <Input id="org-siret" value={data.siret} onChange={(e) => setData({ ...data, siret: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-vat">N° TVA</Label>
              <Input id="org-vat" value={data.vatNumber} onChange={(e) => setData({ ...data, vatNumber: e.target.value })} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="org-address">Adresse</Label>
            <Input id="org-address" value={data.address} onChange={(e) => setData({ ...data, address: e.target.value })} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="org-city">Ville</Label>
              <Input id="org-city" value={data.city} onChange={(e) => setData({ ...data, city: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-postal">Code postal</Label>
              <Input id="org-postal" value={data.postalCode} onChange={(e) => setData({ ...data, postalCode: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-country">Pays</Label>
              <Input id="org-country" value={data.country} onChange={(e) => setData({ ...data, country: e.target.value })} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border shadow-sm transition-shadow hover:shadow-md">
        <CardHeader><CardTitle className="tracking-tight text-slate-900">Devise</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary" aria-hidden="true">€</span>
            <div>
              <p className="font-medium text-slate-900">{data.currency}</p>
              <p className="text-sm text-slate-500">Euro (EUR)</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        {saved && (
          <span className="inline-flex items-center gap-1.5 self-center rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700" role="status">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
            Enregistré
          </span>
        )}
        <Button variant="outline">Annuler</Button>
        <Button onClick={handleSave}>Enregistrer</Button>
      </div>
    </div>
  );
}
