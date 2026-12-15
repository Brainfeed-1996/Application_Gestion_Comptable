"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteTransaction, getTransactionById, updateTransaction } from "@/services/transactions.service";
import type { Transaction, TransactionCreate } from "@/types/transaction";

export function useTransaction(id: string | undefined) {
  const [data, setData] = useState<Transaction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchTransaction = useCallback(async (): Promise<Transaction | null> => {
    if (!id) {
      setData(null);
      return null;
    }

    setIsLoading(true);
    setError(null);
    try {
      const transaction = await getTransactionById(id);
      setData(transaction);
      return transaction;
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setData(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchTransaction();
  }, [fetchTransaction]);

  return {
    data,
    isLoading,
    error,
    refetch: fetchTransaction,
  };
}

export function useUpdateTransaction(id: string | undefined) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const update = useCallback(
    async (data: TransactionCreate | Partial<TransactionCreate>): Promise<Transaction | null> => {
      if (!id) {
        const missingIdError = new Error("Transaction ID is required");
        setError(missingIdError);
        return null;
      }

      setIsLoading(true);
      setError(null);
      try {
        const response = await updateTransaction(id, data);
        return response;
      } catch (e) {
        setError(e instanceof Error ? e : new Error(String(e)));
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [id],
  );

  return {
    update,
    isLoading,
    error,
  };
}

export function useDeleteTransaction(id: string | undefined) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const remove = useCallback(async (): Promise<void | null> => {
    if (!id) {
      const missingIdError = new Error("Transaction ID is required");
      setError(missingIdError);
      return null;
    }

    setIsLoading(true);
    setError(null);
    try {
      await deleteTransaction(id);
      return null;
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  return {
    remove,
    isLoading,
    error,
  };
}
