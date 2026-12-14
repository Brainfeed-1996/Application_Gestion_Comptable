export type InvoiceStatus =
  | 'draft'
  | 'sent'
  | 'viewed'
  | 'partial'
  | 'partially_paid'
  | 'paid'
  | 'overdue'
  | 'void'
  | 'cancelled'
  | 'refunded';

export interface InvoiceLine {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  tvaRate: number;
  taxRate?: number;
  discount?: number;
  totalHT: number;
  totalTVA: number;
  totalTTC: number;
}

export interface Invoice {
  id: string;
  number: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  clientId?: string;
  status: InvoiceStatus;
  date: string;
  issueDate: string;
  dueDate: string;
  currency?: string;
  total: number;
  totalHT: number;
  totalTVA: number;
  totalTTC: number;
  lines: InvoiceLine[];
  notes?: string;
  terms?: string;
  invoice_number?: string;
  client_name?: string;
  client_email?: string;
  client_address?: string;
  customer_name?: string;
  customer_email?: string;
  customer_address?: string;
  customer_vat_number?: string;
  issue_date?: string;
  due_date?: string;
}

export interface InvoiceCreate {
  clientId?: string;
  clientName?: string;
  clientEmail?: string;
  clientAddress?: string;
  number?: string;
  date?: string;
  issueDate?: string;
  dueDate?: string;
  currency?: string;
  lines?: Array<
    Omit<InvoiceLine, 'id' | 'totalHT' | 'totalTVA' | 'totalTTC'> &
      Partial<Pick<InvoiceLine, 'id' | 'totalHT' | 'totalTVA' | 'totalTTC'>>
  >;
  items?: unknown[];
  notes?: string;
  terms?: string;
  customer_name?: string;
  customer_email?: string;
  customer_address?: string;
  customer_vat_number?: string;
}
