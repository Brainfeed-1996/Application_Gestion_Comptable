export interface Tax {
  id: string;
  name: string;
  code: string;
  rate: number;
  type: TaxType;
  isActive: boolean;
  country: string;
  region?: string;
  createdAt: string;
  updatedAt: string;
}

export type TaxType = "vat" | "gst" | "sales_tax" | "income_tax" | "withholding" | "other";

export interface TaxRate {
  id: string;
  name: string;
  rate: number;
  type: TaxType;
}

export interface VATReport {
  period: string;
  startDate: string;
  endDate: string;
  vatCollected: number;
  vatPaid: number;
  vatDue: number;
  vatRefunded: number;
  lines: VATReportLine[];
}

export interface VATReportLine {
  taxRateId: string;
  taxRateName: string;
  taxRate: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface TVAReportBreakdown {
  rate: number;
  collected: number;
  deductible: number;
  due: number;
}

export interface TVAReport {
  period: string;
  collectedTVA: number;
  deductibleTVA: number;
  tvaDue: number;
  breakdown: TVAReportBreakdown[];
}

export interface CRDetail {
  id: string;
  label: string;
  amount: number;
  type: 'revenue' | 'expense';
}

export interface CRData {
  period: string;
  revenues: number;
  expenses: number;
  netIncome: number;
  details: CRDetail[];
}

export interface FECEntry {
  id: string;
  date: string;
  document: string;
  libelle: string;
  debit: number;
  credit: number;
  solde: number;
  codeComptable: string;
}
