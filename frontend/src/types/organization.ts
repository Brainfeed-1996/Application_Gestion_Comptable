export interface Organization {
  id: string;
  name: string;
  description?: string | null;
  business_type?: string;
  is_active?: boolean;
  is_default?: boolean;
  legalName?: string;
  industry?: string;
  siren?: string;
  siret?: string;
  vatNumber?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  email?: string;
  currency?: string;
}

export interface OrganizationCreate {
  name: string;
  legalName?: string;
  industry?: string;
  siren?: string;
  siret?: string;
  vatNumber?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  email?: string;
  currency?: string;
  business_type?: string;
  description?: string | null;
}

export type SubscriptionPlan = 'free' | 'starter' | 'pro' | 'enterprise';
