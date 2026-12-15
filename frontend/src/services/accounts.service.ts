import { apiService } from "./api";
import type { Account, AccountCreate, AccountBalance, PaginatedResponse } from "@/types/account";

export type AccountParams = {
  page?: number;
  pageSize?: number;
  type?: string;
  search?: string;
};

export const accountsService = {
  async list(params: AccountParams): Promise<PaginatedResponse<Account>> {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.pageSize) query.set("limit", String(params.pageSize));
    if (params.type) query.set("account_type", params.type);
    if (params.search) query.set("search", params.search);
    const qs = query.toString();
    return apiService.get(`/accounts${qs ? `?${qs}` : ""}`);
  },

  async get(id: string): Promise<Account> {
    return apiService.get(`/accounts/${id}`);
  },

  async create(data: AccountCreate): Promise<Account> {
    return apiService.post("/accounts", data);
  },

  async update(id: string, data: Partial<AccountCreate>): Promise<Account> {
    return apiService.patch(`/accounts/${id}`, data);
  },

  async remove(id: string): Promise<void> {
    return apiService.delete(`/accounts/${id}`);
  },

  async getBalance(id: string): Promise<AccountBalance> {
    const account = (await this.get(id)) as unknown as {
      current_balance?: number | string;
      balance?: number | string;
      currency?: string;
      currency_code?: string;
    };
    const raw = account.current_balance ?? account.balance ?? 0;
    const balance = Number(raw);
    return {
      accountId: id,
      balance: Number.isFinite(balance) ? balance : 0,
      availableBalance: Number.isFinite(balance) ? balance : 0,
      currency: account.currency ?? account.currency_code,
      currency_code: account.currency_code ?? account.currency,
    };
  },
};
