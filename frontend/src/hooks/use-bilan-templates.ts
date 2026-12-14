"use client";

import { useCallback, useState } from "react";
import { apiClient } from "@/lib/api";
import { extractList } from "@/lib/api-list";
import {
  normalizeBalanceSheetTemplate,
  sectionsToStructure,
  type BalanceSheetTemplate,
} from "@/hooks/use-balance-sheet";
import type { BalanceSheetSection, BalanceSheetCategory } from "@/lib/constants/balance-sheet";

export interface BilanTemplate extends BalanceSheetTemplate {
  businessType?: string;
  isDefault?: boolean;
  description?: string;
}

export interface CreateTemplateInput {
  name: string;
  businessType: string;
  description?: string;
  sections: BalanceSheetSection[];
  structure?: unknown;
}

export interface UpdateTemplateInput extends Partial<CreateTemplateInput> {
  id: string;
}

const BUSINESS_TYPES = [
  { id: "service", label: "Prestation de services" },
  { id: "commerce", label: "Commerce de détail" },
  { id: "production", label: "Production de biens" },
] as const;

const CATEGORIES: BalanceSheetCategory[] = ["actif", "passif", "capitaux_propres"];

const CATEGORY_LABELS: Record<BalanceSheetCategory, string> = {
  actif: "Actif",
  passif: "Passif",
  capitaux_propres: "Capitaux propres",
};

function normalizeTemplate(raw: unknown): BilanTemplate {
  return normalizeBalanceSheetTemplate(raw) as BilanTemplate;
}

export function useBilanTemplates() {
  const [templates, setTemplates] = useState<BilanTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async (): Promise<BilanTemplate[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<unknown>("/balance-sheet/templates");
      const normalized = extractList<unknown>(response.data).map(normalizeTemplate);
      setTemplates(normalized);
      return normalized;
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      setError(err);
      setTemplates([]);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getById = useCallback(async (id: string): Promise<BilanTemplate | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<unknown>(`/balance-sheet/templates/${id}`);
      return normalizeTemplate(response.data);
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      setError(err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const create = useCallback(async (data: CreateTemplateInput): Promise<BilanTemplate | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const payload = {
        name: data.name,
        description: data.description || undefined,
        business_type: data.businessType || undefined,
        structure:
          data.structure ??
          sectionsToStructure(
            Array.isArray(data.sections) ? data.sections : [],
          ),
      };
      const response = await apiClient.post<unknown>("/balance-sheet/templates", payload);
      const created = normalizeTemplate(response.data);
      setTemplates((prev) => [...(Array.isArray(prev) ? prev : []), created]);
      return created;
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      setError(err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const update = useCallback(async (data: UpdateTemplateInput): Promise<BilanTemplate | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const { id, businessType, sections, structure, ...rest } = data;
      const payload: Record<string, unknown> = { ...rest };
      if (businessType !== undefined) payload.business_type = businessType;
      if (structure !== undefined) {
        payload.structure = structure;
      } else if (sections !== undefined) {
        payload.structure = sectionsToStructure(
          Array.isArray(sections) ? sections : [],
        );
      }
      const response = await apiClient.put<unknown>(`/balance-sheet/templates/${id}`, payload);
      const updated = normalizeTemplate(response.data);
      setTemplates((prev) =>
        (Array.isArray(prev) ? prev : []).map((t) => (t.id === id ? updated : t)),
      );
      return updated;
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      setError(err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const remove = useCallback(async (id: string): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.delete(`/balance-sheet/templates/${id}`);
      setTemplates((prev) =>
        (Array.isArray(prev) ? prev : []).filter((t) => t.id !== id),
      );
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setDefault = useCallback(async (id: string): Promise<BilanTemplate | null> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.post<unknown>(`/balance-sheet/templates/${id}/set-default`);
      const updated = normalizeTemplate(response.data);
      setTemplates((prev) =>
        (Array.isArray(prev) ? prev : []).map((t) => (t.id === id ? updated : t)),
      );
      return updated;
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      setError(err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getBusinessTypes = useCallback(() => BUSINESS_TYPES, []);
  const getCategories = useCallback(() => CATEGORIES, []);
  const getCategoryLabel = useCallback((cat: BalanceSheetCategory) => CATEGORY_LABELS[cat], []);

  return {
    templates,
    isLoading,
    error,
    fetchAll,
    getById,
    create,
    update,
    remove,
    setDefault,
    getBusinessTypes,
    getCategories,
    getCategoryLabel,
  };
}

export function useBilanTemplate(id: string | undefined) {
  const [data, setData] = useState<BilanTemplate | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchTemplate = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<unknown>(`/balance-sheet/templates/${id}`);
      setData(normalizeTemplate(response.data));
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  return { data, isLoading, error, refetch: fetchTemplate };
}
