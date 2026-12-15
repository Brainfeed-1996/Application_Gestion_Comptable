import { apiClient } from "@/lib/api";
import { extractList } from "@/lib/api-list";
import type { Category, Transaction, TransactionCreate, PaginatedResponse } from "@/types/transaction";

type RawRecord = Record<string, unknown>;

function isRawRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toAmount(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const n = Number(value.replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

/**
 * Normalise une transaction brute (snake_case API) en objet camelCase.
 * Contrat backend : tableau nu d'objets snake_case ; les champs
 * account_name/category_name sont ajoutés par le backend agent et peuvent
 * être absents -> lecture défensive (?? ""). L'objet brut est spreadé en
 * premier puis overridé par les champs camel, de sorte que les deux
 * jeux de clés coexistent sans casser les pages qui liront l'un ou l'autre.
 */
export function normalizeTransaction(raw: unknown): Transaction {
  const r = isRawRecord(raw) ? raw : {};
  const direction: Transaction["direction"] = (r.direction ?? r.type ?? "debit") as Transaction["direction"];
  const type: Transaction["type"] = (r.type ?? r.direction ?? "debit") as Transaction["type"];
  const status: Transaction["status"] = (r.status ?? "pending") as Transaction["status"];
  const label = String(r.label ?? r.title ?? "");
  return {
    ...r,
    id: String(r.id ?? ""),
    label,
    title: r.title ?? r.label ?? undefined,
    amount: toAmount(r.amount),
    currency: String(r.currency ?? "EUR"),
    direction,
    type,
    transactionDate: String(r.transactionDate ?? r.transaction_date ?? r.date ?? ""),
    date: String(r.date ?? r.transactionDate ?? r.transaction_date ?? ""),
    valueDate: r.valueDate ?? r.value_date ?? null,
    value_date: r.value_date ?? r.valueDate ?? null,
    bookingDate: r.bookingDate ?? r.booking_date ?? null,
    booking_date: r.booking_date ?? r.bookingDate ?? null,
    accountId: String(r.accountId ?? r.account_id ?? ""),
    account_id: r.account_id ?? r.accountId ?? null,
    accountName: String(r.accountName ?? r.account_name ?? ""),
    account_name: r.account_name ?? r.accountName ?? null,
    categoryId: r.categoryId ?? r.category_id ?? (r.category ? String(r.category) : null),
    category_id: r.category_id ?? r.categoryId ?? null,
    categoryName: String(r.categoryName ?? r.category_name ?? ""),
    category_name: r.category_name ?? r.categoryName ?? null,
    category: r.category ?? r.categoryName ?? null,
    counterparty: r.counterparty ?? r.counterparty_iban ?? null,
    counterparty_iban: r.counterparty_iban ?? r.counterparty ?? null,
    reference: r.reference ?? null,
    description: r.description ?? null,
    status,
    source: r.source ?? null,
    metadata: r.metadata ?? null,
    externalId: r.externalId ?? r.external_id ?? undefined,
    external_id: r.external_id ?? r.externalId ?? null,
    createdAt: r.createdAt ?? r.created_at ?? undefined,
    created_at: r.created_at ?? r.createdAt ?? null,
    updatedAt: r.updatedAt ?? r.updated_at ?? undefined,
    updated_at: r.updated_at ?? r.updatedAt ?? null,
  } as unknown as Transaction;
}

function toSnakeCreate(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) continue;
    out[key] = value;
  }
  const fieldMap: [string, string][] = [
    ["accountId", "account_id"],
    ["categoryId", "category_id"],
    ["transactionDate", "transaction_date"],
    ["valueDate", "value_date"],
  ];
  for (const [src, dst] of fieldMap) {
    if (data[src] !== undefined && data[src] !== null) out[dst] = data[src];
  }
  const direction = data.type ?? data.direction;
  if (direction !== undefined && direction !== null) out.direction = direction;
  if (data.date !== undefined && data.date !== null && out.transaction_date === undefined) {
    out.transaction_date = data.date;
  }
  for (const k of [
    "label",
    "title",
    "description",
    "amount",
    "currency",
    "status",
    "reference",
    "source",
    "counterparty",
    "counterparty_iban",
  ]) {
    if (data[k] !== undefined && data[k] !== null) out[k] = data[k];
  }
  return out;
}

export async function getTransactions(params?: {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  categoryId?: string;
  accountId?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<PaginatedResponse<Transaction>> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.search) searchParams.set("search", params.search);
  // Backend attend des params snake_case.
  if (params?.type) searchParams.set("direction", params.type);
  if (params?.categoryId) searchParams.set("category_id", params.categoryId);
  if (params?.accountId) searchParams.set("account_id", params.accountId);
  if (params?.dateFrom) searchParams.set("date_from", params.dateFrom);
  if (params?.dateTo) searchParams.set("date_to", params.dateTo);

  const query = searchParams.toString();
  return apiClient
    .get<unknown>(`/transactions${query ? `?${query}` : ""}`)
    .then((r) => {
      const raw = r.data as unknown;
      let list: unknown[];
      let total: number;
      let page: number;
      let limit: number;
      let totalPages: number;
      if (Array.isArray(raw)) {
        list = raw;
        total = list.length;
        page = params?.page ?? 1;
        limit = params?.limit ?? 20;
        totalPages = 1;
      } else {
        const paginated = (raw as
          | { items?: unknown[]; total?: number; page?: number; limit?: number; totalPages?: number }
          | null) ?? {};
        list = extractList<unknown>(paginated.items ?? []);
        total = paginated.total ?? list.length;
        page = paginated.page ?? params?.page ?? 1;
        limit = paginated.limit ?? params?.limit ?? 20;
        totalPages =
          paginated.totalPages ?? (limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1);
      }
      return {
        items: list.map(normalizeTransaction),
        total,
        page,
        limit,
        totalPages,
      };
    });
}

export async function getTransactionById(id: string): Promise<Transaction> {
  return apiClient.get<Transaction>(`/transactions/${id}`).then((r) => normalizeTransaction(r.data));
}

export async function createTransaction(data: TransactionCreate): Promise<Transaction> {
  return apiClient
    .post<Transaction>("/transactions", toSnakeCreate(data as unknown as Record<string, unknown>))
    .then((r) => normalizeTransaction(r.data));
}

export async function updateTransaction(id: string, data: Partial<TransactionCreate>): Promise<Transaction> {
  return apiClient
    .put<Transaction>(`/transactions/${id}`, toSnakeCreate(data as unknown as Record<string, unknown>))
    .then((r) => normalizeTransaction(r.data));
}

export async function deleteTransaction(id: string): Promise<void> {
  await apiClient.delete(`/transactions/${id}`);
}

export async function listTransactionCategories(): Promise<Category[]> {
  return apiClient
    .get<unknown>("/transactions/categories")
    .then((r) => extractList<Category>(r.data));
}

export async function reconcileTransaction(id: string): Promise<Transaction> {
  return apiClient.post<Transaction>(`/transactions/${id}/reconcile`).then((r) => normalizeTransaction(r.data));
}
