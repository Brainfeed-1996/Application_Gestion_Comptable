"use client";

import { useCallback, useState } from "react";
import {
  createTransaction,
  deleteTransaction,
  getTransactionById,
  getTransactions,
  updateTransaction,
} from "@/services/transactions.service";
import type { Transaction, TransactionCreate } from "@/types/transaction";
import type { PaginatedResponse } from "@/types/transaction";

export interface TransactionQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  categoryId?: string;
  accountId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export function useTransactions() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(
    async (params?: TransactionQueryParams): Promise<PaginatedResponse<Transaction> | null> => {
      setIsLoading(true);
      setError(null);
      try {
        // Le service traduit les params filtres en snake_case et normalise les items.
        return await getTransactions(params);
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const getById = useCallback(
    async (id: string): Promise<Transaction | null> => {
      setIsLoading(true);
      setError(null);
      try {
        return await getTransactionById(id);
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const create = useCallback(
    async (data: TransactionCreate): Promise<Transaction | null> => {
      setIsLoading(true);
      setError(null);
      try {
        return await createTransaction(data);
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const update = useCallback(
    async (
      id: string,
      data: Partial<TransactionCreate>,
    ): Promise<Transaction | null> => {
      setIsLoading(true);
      setError(null);
      try {
        return await updateTransaction(id, data);
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const remove = useCallback(
    async (id: string): Promise<void | null> => {
      setIsLoading(true);
      setError(null);
      try {
        await deleteTransaction(id);
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    fetchAll,
    getById,
    create,
    update,
    remove,
    isLoading,
    error,
  };
}

export function useTransaction(id: string | undefined) {
  const [data, setData] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchTransaction = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const transaction = await getTransactionById(id);
      setData(transaction);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  return { data, isLoading, error, refetch: fetchTransaction };
}
