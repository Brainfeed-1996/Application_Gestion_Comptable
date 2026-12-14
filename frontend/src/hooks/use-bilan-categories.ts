"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { isUsableApiId } from "@/lib/api-url";
import type { BilanCategory } from "@/types/balance-sheet";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BilanCategoryAccount {
  id: string;
  account_code: string;
  account_name: string;
  amount: number;
  is_calculated: boolean;
}

export interface BilanCategoryGroup {
  category: BilanCategory;
  label: string;
  accounts: BilanCategoryAccount[];
  total: number;
}

export interface BilanCategoriesData {
  draftId: string;
  groups: BilanCategoryGroup[];
}

export interface UpdateCategoryItemsInput {
  draftId: string;
  category: BilanCategory;
  items: BilanCategoryAccount[];
}

export interface AddAccountToCategoryInput {
  draftId: string;
  category: BilanCategory;
  accountId: string;
  account_code?: string;
  account_name?: string;
  amount?: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const CATEGORY_LABELS: Record<BilanCategory, string> = {
  actif: "Actif",
  passif: "Passif",
  capitaux_propres: "Capitaux propres",
};

function computeGroup(
  category: BilanCategory,
  accounts: BilanCategoryAccount[]
): BilanCategoryGroup {
  const safeAccounts = Array.isArray(accounts) ? accounts : [];
  const total = safeAccounts.reduce((sum, acc) => sum + (Number(acc.amount) || 0), 0);
  return {
    category,
    label: CATEGORY_LABELS[category],
    accounts: safeAccounts,
    total,
  };
}

function normalizeCategoriesData(
  raw: unknown,
  fallbackDraftId?: string
): BilanCategoriesData {
  const record =
    typeof raw === "object" && raw !== null && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const rawGroups = Array.isArray(record.groups)
    ? record.groups
    : Array.isArray(raw)
      ? (raw as unknown[])
      : [];
  const groups = rawGroups
    .filter(
      (g): g is Record<string, unknown> =>
        typeof g === "object" && g !== null && !Array.isArray(g)
    )
    .map((group) => {
      const category = (group.category as BilanCategory) || "actif";
      const accounts = (Array.isArray(group.accounts) ? group.accounts : []).map(
        (acc) => {
          const a =
            typeof acc === "object" && acc !== null
              ? (acc as Record<string, unknown>)
              : {};
          return {
            id: String(a.id ?? a.account_id ?? ""),
            account_code: String(a.account_code ?? a.code ?? ""),
            account_name: String(a.account_name ?? a.name ?? ""),
            amount: Number(a.amount) || 0,
            is_calculated: Boolean(a.is_calculated ?? a.isCalculated ?? false),
          } satisfies BilanCategoryAccount;
        }
      );
      const normalized = computeGroup(category, accounts);
      return {
        ...normalized,
        label: String(group.label || normalized.label),
        total:
          typeof group.total === "number" && Number.isFinite(group.total)
            ? group.total
            : normalized.total,
      };
    });
  return {
    draftId: String(record.draftId ?? record.draft_id ?? fallbackDraftId ?? ""),
    groups,
  };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

/**
 * Fetch the categories of a balance-sheet draft, grouped by bilan category.
 */
export function useBilanCategories(draftId: string | undefined) {
  return useQuery<BilanCategoriesData>({
    queryKey: ["bilan-categories", draftId],
    queryFn: () => {
      if (!isUsableApiId(draftId)) {
        throw new Error("Identifiant de brouillon manquant ou invalide");
      }
      return apiClient
        .get<unknown>(`/balance-sheet/drafts/${draftId}/categories`)
        .then((r) => normalizeCategoriesData(r.data, draftId));
    },
    enabled: isUsableApiId(draftId),
  });
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

/**
 * Replace the accounts list of a given category within a draft.
 */
export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation<BilanCategoriesData, Error, UpdateCategoryItemsInput>({
    mutationFn: ({ draftId, category, items }) => {
      if (!isUsableApiId(draftId)) {
        throw new Error("Identifiant de brouillon manquant ou invalide");
      }
      return apiClient
        .put<unknown>(
          `/balance-sheet/drafts/${draftId}/categories/${category}`,
          { items },
        )
        .then((r) => normalizeCategoriesData(r.data, draftId));
    },
    onSuccess: (data, variables) => {
      const targetId = data.draftId || variables.draftId;
      queryClient.setQueryData(
        ["bilan-categories", targetId],
        { ...data, draftId: targetId },
      );
      queryClient.invalidateQueries({
        queryKey: ["balance-sheet-calculation", targetId],
      });
    },
  });
}

/**
 * Add a single account to a category within a draft.
 */
export function useAddAccountToCategory() {
  const queryClient = useQueryClient();

  return useMutation<BilanCategoriesData, Error, AddAccountToCategoryInput>({
    mutationFn: ({ draftId, category, accountId, account_code, account_name, amount }) => {
      if (!isUsableApiId(draftId)) {
        throw new Error("Identifiant de brouillon manquant ou invalide");
      }
      return apiClient
        .post<BilanCategoriesData>(
          `/balance-sheet/drafts/${draftId}/categories/${category}/accounts`,
          {
            account_id: accountId,
            account_code,
            account_name,
            amount,
          },
        )
        .then((r) => r.data);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(
        ["bilan-categories", data.draftId],
        data,
      );
    },
  });
}

// Re-export the category type for convenience.
export type { BilanCategory };

// Re-export the helper so consumers can build groups locally when needed.
export { computeGroup };