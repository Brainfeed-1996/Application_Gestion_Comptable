"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { isUsableApiId } from "@/lib/api-url";
import { extractList } from "@/lib/api-list";
import type {
  BalanceSheetCategory,
  BalanceSheetSection,
} from "@/lib/constants/balance-sheet";

export interface BalanceSheetTemplate {
  id: string;
  name: string;
  description?: string;
  sections: BalanceSheetSection[];
  structure?: unknown;
  businessType?: string;
  isDefault?: boolean;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BalanceSheetDraft {
  id: string;
  name: string;
  templateId?: string;
  status: "draft" | "calculated" | "finalized" | "completed";
  fiscalYear?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BalanceSheetCalculation {
  id: string;
  assets: number;
  liabilities: number;
  equity: number;
  ratios?: Record<string, number>;
  rows?: { label: string; value: number }[];
  calculatedAt: string;
}

export interface BalanceSheetQuickCreate {
  name?: string;
  period?: string;
  date?: string;
}

export interface BalanceSheetDraftUpdate {
  name?: string;
  [key: string]: unknown;
}

type RawRecord = Record<string, unknown>;

function isRecord(value: unknown): value is RawRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toStr(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function toNum(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

const VALID_CATEGORIES: BalanceSheetCategory[] = [
  "actif",
  "passif",
  "capitaux_propres",
];

function normalizeCategory(value: unknown): BalanceSheetCategory {
  const v = toStr(value).toLowerCase();
  return (VALID_CATEGORIES as string[]).includes(v)
    ? (v as BalanceSheetCategory)
    : "actif";
}

function accountCodesFrom(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const codes: string[] = [];
  for (const entry of value) {
    if (typeof entry === "string" || typeof entry === "number") {
      if (String(entry).trim()) codes.push(String(entry));
    } else if (isRecord(entry)) {
      const code = entry.code ?? entry.account_code ?? entry.id;
      if (code !== null && code !== undefined && String(code).trim()) {
        codes.push(String(code));
      }
    }
  }
  return codes;
}

function normalizeSections(rawSections: unknown): BalanceSheetSection[] {
  if (!Array.isArray(rawSections)) return [];
  return rawSections
    .filter(isRecord)
    .map((section, index) => ({
      code: toStr(section.code ?? section.id) || `S${index + 1}`,
      label:
        toStr(section.label ?? section.name ?? section.title) ||
        `Section ${index + 1}`,
      category: normalizeCategory(section.category),
      accountCodes: accountCodesFrom(
        section.accountCodes ?? section.account_codes ?? section.accounts,
      ),
    }));
}

function sideCategory(
  sideKey: string,
  categoryLabel: string,
  categoryCode: string,
): BalanceSheetCategory {
  const key = sideKey.toLowerCase();
  const label = categoryLabel.toLowerCase();
  if (key.includes("equity") || key.includes("capitaux")) {
    return "capitaux_propres";
  }
  if (key.includes("asset") || key.includes("actif")) return "actif";
  if (key.includes("liabilit") || key.includes("passif")) {
    if (label.includes("capitaux") || categoryCode === "1") {
      return "capitaux_propres";
    }
    return "passif";
  }
  if (label.includes("capitaux")) return "capitaux_propres";
  return "actif";
}

/**
 * Dérive les sections frontend depuis la `structure` backend :
 * { assets: { categories: [{ code, name, accounts: [{ code, name }] }] },
 *   liabilities: { ... } }
 */
export function sectionsFromStructure(
  structure: unknown,
): BalanceSheetSection[] {
  if (!isRecord(structure)) return [];
  const sections: BalanceSheetSection[] = [];
  const usedCodes = new Set<string>();

  const uniqueCode = (raw: string, fallbackIndex: number): string => {
    let code = raw.trim() || `S${fallbackIndex + 1}`;
    let suffix = 2;
    while (usedCodes.has(code)) {
      code = `${raw.trim() || `S${fallbackIndex + 1}`}-${suffix}`;
      suffix += 1;
    }
    usedCodes.add(code);
    return code;
  };

  const pushCategories = (sideKey: string, categories: unknown) => {
    const list = Array.isArray(categories)
      ? categories
      : isRecord(categories)
        ? Object.values(categories)
        : [];
    for (const category of list) {
      if (!isRecord(category)) continue;
      const label =
        toStr(category.label ?? category.name ?? category.title) ||
        "Section";
      const rawCode = toStr(category.code ?? category.id);
      sections.push({
        code: uniqueCode(rawCode, sections.length),
        label,
        category: sideCategory(sideKey, label, rawCode),
        accountCodes: accountCodesFrom(category.accounts),
      });
    }
  };

  for (const [sideKey, sideValue] of Object.entries(structure)) {
    if (Array.isArray(sideValue)) {
      pushCategories(sideKey, sideValue);
    } else if (isRecord(sideValue)) {
      if (Array.isArray(sideValue.categories) || isRecord(sideValue.categories)) {
        pushCategories(sideKey, sideValue.categories);
      } else if (sideValue.accounts) {
        pushCategories(sideKey, sideValue);
      }
    }
  }
  return sections;
}

/** Normalisation unique d'un modèle bilan (réponse backend ou locale). */
export function normalizeBalanceSheetTemplate(
  raw: unknown,
): BalanceSheetTemplate {
  const record = isRecord(raw) ? raw : {};
  let sections = normalizeSections(record.sections);
  if (sections.length === 0) {
    sections = sectionsFromStructure(record.structure);
  }
  return {
    id: toStr(record.id),
    name: toStr(record.name) || "Modèle sans nom",
    description: toStr(record.description) || undefined,
    sections,
    structure: record.structure,
    businessType:
      toStr(record.businessType ?? record.business_type) || undefined,
    isDefault: Boolean(record.isDefault ?? record.is_default ?? false),
    isActive: Boolean(record.isActive ?? record.is_active ?? true),
    createdAt:
      toStr(record.createdAt ?? record.created_at) ||
      new Date().toISOString(),
    updatedAt:
      toStr(record.updatedAt ?? record.updated_at) ||
      toStr(record.createdAt ?? record.created_at) ||
      new Date().toISOString(),
  };
}

export function sectionsToStructure(
  sections: BalanceSheetSection[],
): Record<string, unknown> {
  const structure: Record<string, Record<string, unknown>> = {};
  const sides: Record<BalanceSheetCategory, { key: string; label: string }> = {
    actif: { key: "assets", label: "Actif" },
    passif: { key: "liabilities", label: "Passif" },
    capitaux_propres: { key: "liabilities", label: "Passif" },
  };
  const safeSections = Array.isArray(sections) ? sections : [];
  for (const section of safeSections) {
    const category = normalizeCategory(section?.category);
    const side = sides[category];
    if (!structure[side.key]) {
      structure[side.key] = { label: side.label, categories: [] };
    }
    const categories = structure[side.key].categories as Record<
      string,
      unknown
    >[];
    const codes = accountCodesFrom(section?.accountCodes);
    categories.push({
      code: toStr(section?.code) || `S${categories.length + 1}`,
      name: toStr(section?.label) || "Section",
      accounts: codes.map((code) => ({ code, name: code })),
    });
  }
  if (!structure.assets) structure.assets = { label: "Actif", categories: [] };
  if (!structure.liabilities) {
    structure.liabilities = { label: "Passif", categories: [] };
  }
  return structure;
}

export function normalizeBalanceSheetDraft(raw: unknown): BalanceSheetDraft {
  const record = isRecord(raw) ? raw : {};
  return {
    id: toStr(record.id),
    name: toStr(record.name) || "Bilan sans nom",
    templateId: toStr(record.templateId ?? record.template_id) || undefined,
    status: (toStr(record.status) || "draft") as BalanceSheetDraft["status"],
    fiscalYear: toNum(record.fiscalYear ?? record.fiscal_year) || undefined,
    createdAt:
      toStr(record.createdAt ?? record.created_at) ||
      new Date().toISOString(),
    updatedAt:
      toStr(record.updatedAt ?? record.updated_at) ||
      toStr(record.createdAt ?? record.created_at) ||
      new Date().toISOString(),
  };
}

export function normalizeBalanceSheetCalculation(
  raw: unknown,
  fallbackId?: string,
): BalanceSheetCalculation {
  const record = isRecord(raw) ? raw : {};
  const totals = isRecord(record.totals) ? record.totals : record;
  const breakdown = isRecord(totals.breakdown) ? totals.breakdown : {};
  const rows: { label: string; value: number }[] = [];
  if (Array.isArray(record.rows)) {
    for (const row of record.rows) {
      if (isRecord(row)) {
        rows.push({
          label: toStr(row.label ?? row.name),
          value: toNum(row.value ?? row.amount),
        });
      }
    }
  }
  for (const [side, entries] of Object.entries(breakdown)) {
    if (!isRecord(entries)) continue;
    for (const [label, value] of Object.entries(entries)) {
      rows.push({ label: `${side}.${label}`, value: toNum(value) });
    }
  }
  const ratios = isRecord(record.ratios)
    ? Object.fromEntries(
        Object.entries(record.ratios).map(([k, v]) => [k, toNum(v)]),
      )
    : undefined;
  return {
    id: toStr(record.id ?? record.draft_id ?? fallbackId),
    assets: toNum(totals.assets ?? totals.total_actif ?? totals.actif),
    liabilities: toNum(
      totals.liabilities ?? totals.total_passif ?? totals.passif,
    ),
    equity: toNum(
      totals.equity ?? totals.capitaux_propres ?? totals.total_equity,
    ),
    ratios,
    rows,
    calculatedAt:
      toStr(record.calculatedAt ?? record.calculated_at) ||
      new Date().toISOString(),
  };
}

export function useBalanceSheetTemplates() {
  return useQuery<BalanceSheetTemplate[]>({
    queryKey: ["balance-sheet-templates"],
    queryFn: () =>
      apiClient
        .get<unknown>("/balance-sheet/templates")
        .then((r) => extractList<unknown>(r.data).map(normalizeBalanceSheetTemplate)),
  });
}

export function useBalanceSheetDrafts() {
  return useQuery<BalanceSheetDraft[]>({
    queryKey: ["balance-sheet-drafts"],
    queryFn: () =>
      apiClient
        .get<unknown>("/balance-sheet/drafts", { params: { limit: 100 } })
        .then((r) => extractList<unknown>(r.data).map(normalizeBalanceSheetDraft)),
  });
}

export function useBalanceSheetDraft(draftId: string | undefined) {
  return useQuery<BalanceSheetDraft>({
    queryKey: ["balance-sheet-draft", draftId],
    queryFn: () => {
      if (!isUsableApiId(draftId)) {
        throw new Error("Identifiant de brouillon manquant ou invalide");
      }
      return apiClient
        .get<unknown>(`/balance-sheet/drafts/${draftId}`)
        .then((r) => normalizeBalanceSheetDraft(r.data));
    },
    enabled: isUsableApiId(draftId),
  });
}

export function useCreateQuickBilan() {
  const queryClient = useQueryClient();
  return useMutation<BalanceSheetCalculation, Error, BalanceSheetQuickCreate>({
    mutationFn: (data) =>
      apiClient
        .post<unknown>("/balance-sheet/quick", data)
        .then((r) => normalizeBalanceSheetCalculation(r.data)),
    onSuccess: (data) => {
      if (isUsableApiId(data.id)) {
        queryClient.setQueryData(["balance-sheet-calculation", data.id], data);
      }
      queryClient.invalidateQueries({ queryKey: ["balance-sheet-drafts"] });
      queryClient.invalidateQueries({
        queryKey: ["balance-sheet-templates"],
      });
      console.log("Bilan rapide créé");
    },
  });
}

export function useBalanceSheetCalculation(draftId: string | undefined) {
  return useQuery<BalanceSheetCalculation>({
    queryKey: ["balance-sheet-calculation", draftId],
    queryFn: () => {
      if (!isUsableApiId(draftId)) {
        throw new Error("Identifiant de brouillon manquant ou invalide");
      }
      return apiClient
        .post<unknown>(`/balance-sheet/drafts/${draftId}/calculate`)
        .then((r) => normalizeBalanceSheetCalculation(r.data, draftId));
    },
    enabled: isUsableApiId(draftId),
  });
}

export function useUpdateDraft(draftId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation<BalanceSheetDraft, Error, BalanceSheetDraftUpdate>({
    mutationFn: (data) => {
      if (!isUsableApiId(draftId)) {
        throw new Error("Identifiant de brouillon manquant ou invalide");
      }
      return apiClient
        .put<unknown>(`/balance-sheet/drafts/${draftId}`, data)
        .then((r) => normalizeBalanceSheetDraft(r.data));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["balance-sheet-drafts"] });
      if (draftId) {
        queryClient.invalidateQueries({
          queryKey: ["balance-sheet-draft", draftId],
        });
        queryClient.invalidateQueries({
          queryKey: ["balance-sheet-calculation", draftId],
        });
      }
      console.log("Brouillon mis à jour");
    },
  });
}
