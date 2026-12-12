export type TransactionType = 'debit' | 'credit';

export type TransactionDirection = TransactionType;

export type TransactionStatus = 'pending' | 'posted' | 'cancelled' | 'reconciled';

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Category {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  parentId?: string | null;
  parent_id?: string | null;
  description?: string | null;
}

export interface Transaction {
  id: string;
  label: string;
  amount: number;
  direction: TransactionType;
  transactionDate: string;
  accountId: string;
  currency: string;
  status: TransactionStatus;
  valueDate?: string | null;
  categoryId?: string | null;
  counterparty?: string | null;
  reference?: string | null;
  description?: string | null;
  accountName?: string;
  categoryName?: string;
  createdAt?: string;
  updatedAt?: string;
  date?: string;
  type?: TransactionType;
  category?: string;
  account_id?: string;
  category_id?: string | null;
  transaction_date?: string;
  value_date?: string | null;
}

export interface TransactionCreate {
  label: string;
  amount: number;
  direction: TransactionType;
  transactionDate: string;
  accountId: string;
  valueDate?: string | null;
  categoryId?: string | null;
  counterparty?: string | null;
  reference?: string | null;
  description?: string | null;
  currency?: string;
  date?: string;
  type?: TransactionType;
  category?: string;
  account_id?: string;
}
