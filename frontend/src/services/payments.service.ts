import { apiClient } from "@/lib/api";
import { normalizePaginated } from "@/lib/api-list";
import type { Payment, PaymentCreate, PaymentMethod, PaymentStatus } from "@/types/payment";

// Le backend (/payments) ne connait pas le champ frontend `method` :
// il exige un `payment_method_id` (UUID) resolu via GET /payment-methods/
// (types seedes au premier GET : card, bank_transfer, cash, check).
// Ce service fait la traduction dans les deux sens.
const METHOD_TO_TYPE: Record<PaymentMethod, string> = {
  cash: "cash",
  card: "card",
  transfer: "bank_transfer",
  cheque: "check",
  check: "check",
};

const TYPE_TO_METHOD: Record<string, PaymentMethod> = {
  cash: "cash",
  card: "card",
  bank_transfer: "transfer",
  check: "check",
};

interface BackendPaymentMethod {
  id: string;
  type?: string;
  name?: string;
}

interface BackendPayment {
  id: string;
  invoice_id: string;
  payment_method_id?: string;
  amount?: number | string;
  payment_type?: string;
  status?: string;
  reference?: string | null;
  payment_date?: string | null;
  created_at?: string | null;
  metadata_?: { notes?: unknown; payment_date?: unknown } | null;
}

function unwrapList(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const obj = data as { items?: unknown; data?: unknown };
    if (Array.isArray(obj.items)) return obj.items;
    if (Array.isArray(obj.data)) return obj.data;
  }
  return [];
}

let methodsCache: Promise<BackendPaymentMethod[]> | null = null;

function fetchPaymentMethods(): Promise<BackendPaymentMethod[]> {
  if (!methodsCache) {
    methodsCache = apiClient
      .get<unknown>("/payment-methods")
      .then((r) => unwrapList(r.data) as BackendPaymentMethod[])
      .catch((err) => {
        methodsCache = null;
        throw err;
      });
  }
  return methodsCache;
}

async function resolvePaymentMethodId(method: PaymentMethod): Promise<string> {
  const type = METHOD_TO_TYPE[method] ?? method;
  const methods = await fetchPaymentMethods();
  const found = methods.find((m) => m.type === type);
  if (!found?.id) {
    throw new Error(
      `Mode de paiement « ${method} » indisponible : aucun moyen de paiement correspondant n'existe encore.`
    );
  }
  return found.id;
}

function normalizePayment(
  raw: BackendPayment,
  methodsById: Map<string, BackendPaymentMethod>
): Payment {
  const methodType = raw.payment_method_id
    ? methodsById.get(raw.payment_method_id)?.type
    : undefined;
  const status: PaymentStatus =
    raw.status === "processing" ? "pending" : ((raw.status as PaymentStatus) ?? "pending");
  return {
    id: raw.id,
    invoice_id: raw.invoice_id,
    amount: Number(raw.amount) || 0,
    method: (methodType && TYPE_TO_METHOD[methodType]) || "cash",
    status,
    payment_date: raw.payment_date ?? raw.created_at ?? "",
    reference: raw.reference ?? undefined,
    notes: typeof raw.metadata_?.notes === "string" ? raw.metadata_.notes : undefined,
  };
}

function buildMetadata(data: Partial<PaymentCreate>): Record<string, string> | undefined {
  const metadata: Record<string, string> = {};
  if (data.notes) metadata.notes = data.notes;
  if (data.payment_date) metadata.payment_date = data.payment_date;
  return Object.keys(metadata).length > 0 ? metadata : undefined;
}

export async function getPayments(params?: {
  page?: number;
  limit?: number;
  status?: string;
  method?: string;
  dateFrom?: string;
  dateTo?: string;
}): Promise<{
  items: Payment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.status) searchParams.set("status", params.status);
  if (params?.method) searchParams.set("method", params.method);
  if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
  if (params?.dateTo) searchParams.set("dateTo", params.dateTo);

  const query = searchParams.toString();
  const [response, methods] = await Promise.all([
    apiClient.get<unknown>(`/payments${query ? `?${query}` : ""}`),
    fetchPaymentMethods().catch(() => [] as BackendPaymentMethod[]),
  ]);
  const methodsById = new Map(methods.map((m) => [m.id, m]));
  const page = normalizePaginated<BackendPayment>(response.data);
  return {
    ...page,
    items: page.items.map((raw) => normalizePayment(raw, methodsById)),
  };
}

export async function getPaymentById(id: string): Promise<Payment> {
  const [response, methods] = await Promise.all([
    apiClient.get<BackendPayment>(`/payments/${id}`),
    fetchPaymentMethods().catch(() => [] as BackendPaymentMethod[]),
  ]);
  const methodsById = new Map(methods.map((m) => [m.id, m]));
  return normalizePayment(response.data, methodsById);
}

export async function createPayment(data: PaymentCreate): Promise<Payment> {
  const paymentMethodId = await resolvePaymentMethodId(data.method);
  const response = await apiClient.post<BackendPayment>("/payments", {
    invoice_id: data.invoice_id,
    payment_method_id: paymentMethodId,
    amount: data.amount,
    currency: "EUR",
    payment_type: "invoice",
    reference: data.reference || undefined,
    metadata_: buildMetadata(data),
  });
  const methods = await fetchPaymentMethods().catch(() => [] as BackendPaymentMethod[]);
  const methodsById = new Map(methods.map((m) => [m.id, m]));
  return normalizePayment(response.data, methodsById);
}

export async function updatePayment(
  id: string,
  data: Partial<PaymentCreate>
): Promise<Payment> {
  const response = await apiClient.put<BackendPayment>(`/payments/${id}`, {
    reference: data.reference,
    metadata_: buildMetadata(data),
  });
  const methods = await fetchPaymentMethods().catch(() => [] as BackendPaymentMethod[]);
  const methodsById = new Map(methods.map((m) => [m.id, m]));
  return normalizePayment(response.data, methodsById);
}

export async function deletePayment(id: string): Promise<void> {
  await apiClient.delete(`/payments/${id}`);
}
