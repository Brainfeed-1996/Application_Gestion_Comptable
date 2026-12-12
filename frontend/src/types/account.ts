export type AccountType = 'bank' | 'cash' | 'card' | 'credit_card' | 'paypal' | 'crypto' | 'payable' | 'receivable' | 'other';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency_code: string;
  code?: string;
  currency?: string;
  description?: string | null;
  is_active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AccountCreate {
  name: string;
  type: AccountType | string;
  code?: string;
  balance?: number;
  currency_code?: string;
  currency?: string;
  category?: string;
  parentId?: string;
  description?: string;
}

export interface AccountBalance {
  id?: string;
  accountId?: string;
  balance: number;
  availableBalance?: number;
  currency?: string;
  currency_code?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
