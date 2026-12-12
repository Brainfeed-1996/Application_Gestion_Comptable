import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getClients, getClientById, createClient } from '@/services/clients.service';
import type { ClientFull } from '@/services/clients.service';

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
  return useQuery({
    queryKey: ['accounts'],
    queryFn: async () => {
      const { accountsService } = await import('@/services/accounts.service');
      const response = (await accountsService.list({ page: 1, pageSize: 200 })) as unknown;
      if (Array.isArray(response)) return response;
      const items = (response as { items?: unknown[] })?.items;
      return Array.isArray(items) ? items : [];
    },
  });
}
