export interface PaginatedList<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

type RawRecord = Record<string, unknown>;

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toFiniteNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  return undefined;
}

/**
 * Extrait la liste d'une réponse API.
 * Contrat backend réel : tableaux nus le plus souvent ; les clés
 * `data`/`items`/`results` sont acceptées en secours (ex. brouillons bilan).
 */
export function extractList<T = unknown>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (!isRecord(data)) return [];
  const direct = data.items ?? data.results ?? data.data;
  if (Array.isArray(direct)) return direct as T[];
  if (isRecord(direct)) {
    const nested = direct.items ?? direct.data ?? direct.results;
    if (Array.isArray(nested)) return nested as T[];
  }
  return [];
}

export function normalizePaginated<T>(
  data: unknown,
  fallback: { page?: number; limit?: number } = {},
): PaginatedList<T> {
  const items = extractList<T>(data);
  const record = isRecord(data) ? data : undefined;
  const nested = record && isRecord(record.data) ? record.data : undefined;
  const page =
    toFiniteNumber(record?.page) ?? toFiniteNumber(nested?.page) ?? fallback.page ?? 1;
  const limit =
    toFiniteNumber(record?.limit) ??
    toFiniteNumber(nested?.limit) ??
    fallback.limit ??
    (items.length > 0 ? items.length : 20);
  const total =
    toFiniteNumber(record?.total) ?? toFiniteNumber(nested?.total) ?? items.length;
  const totalPages =
    toFiniteNumber(record?.totalPages) ??
    toFiniteNumber(nested?.totalPages) ??
    (limit > 0 ? Math.max(1, Math.ceil(total / limit)) : 1);
  return { items, total, page, limit, totalPages };
}

export function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}
