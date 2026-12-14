import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountsService } from '@/services/accounts.service';
import { getClients, getClientById, createClient } from '@/services/clients.service';
import type { Account } from '@/types/account';
import type { ClientFull } from '@/services/clients.service';

function normalizeAccount(raw: unknown): Account {
  const a = typeof raw === "object" && raw !== null && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
  return {
    id: String(a.id ?? ""),
    name: String(a.name ?? ""),
    type: String(a.account_type ?? a.type ?? "other") as Account["type"],
    balance: Number(a.current_balance ?? a.balance ?? 0) || 0,
    currency_code: String(a.currency_code ?? a.currency ?? "EUR"),
    code: a.code ? String(a.code) : undefined,
    currency: a.currency ? String(a.currency) : undefined,
    description: a.description ? String(a.description) : null,
    is_active: a.is_active ?? true,
    createdAt: a.createdAt ? String(a.createdAt) : undefined,
    updatedAt: a.updatedAt ? String(a.updatedAt) : undefined,
  } as Account;
}

export function useClients() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: () => getClients({ page: 1, limit: 10 }),
  });

  const create = useMutation({
    mutationFn: (data: Omit<ClientFull, 'id' | 'balance' | 'status' | 'createdAt'>) =>
      createClient(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });

  return {
    clients: (data?.items ?? []) as ClientFull[],
    isLoading,
    create,
  };
}

export function useClient(id: string | undefined) {
  return useQuery<ClientFull>({
    queryKey: ['client', id],
    queryFn: () => getClientById(id!),
    enabled: !!id,
  });
}

export function useAccounts() {
  return useQuery<Account[]>({
    queryKey: ['accounts'],
    queryFn: async () => {
      const response = (await accountsService.list({ page: 1, pageSize: 200 })) as unknown;
      const items = (response as { items?: unknown[] } | null)?.items;
      const list: unknown[] = Array.isArray(response) ? response : Array.isArray(items) ? items : [];
      return list.map(normalizeAccount);
    },
  });
}
