import { apiClient } from "@/lib/api";
import { normalizePaginated } from "@/lib/api-list";

export type ClientType = 'customer' | 'supplier';

export interface ClientFull {
  id: string;
  name: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  vatNumber: string;
  siret: string;
  phone?: string;
  balance: number;
  status: "active" | "inactive";
  type: ClientType;
  createdAt: string;
}

export async function getClients(params?: {
  page?: number;
  limit?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  type?: ClientType;
}): Promise<{ items: ClientFull[]; total: number; page: number; limit: number; totalPages: number }> {
  const effectiveLimit = params?.limit ?? params?.pageSize;
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (effectiveLimit) searchParams.set("limit", String(effectiveLimit));
  if (params?.search) searchParams.set("search", params.search);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.type) searchParams.set("type", params.type);

  const query = searchParams.toString();
  return apiClient
    .get<unknown>(`/clients${query ? `?${query}` : ""}`)
    .then((r) => normalizePaginated<ClientFull>(r.data));
}

export async function getClientById(id: string): Promise<ClientFull> {
  return apiClient.get<ClientFull>(`/clients/${id}`).then((r) => r.data);
}

export async function createClient(data: Omit<ClientFull, "id" | "balance" | "status" | "createdAt">): Promise<ClientFull> {
  return apiClient.post<ClientFull>("/clients", data).then((r) => r.data);
}

export async function updateClient(id: string, data: Partial<ClientFull>): Promise<ClientFull> {
  return apiClient.put<ClientFull>(`/clients/${id}`, data).then((r) => r.data);
}

export async function deleteClient(id: string): Promise<void> {
  await apiClient.delete(`/clients/${id}`);
}
