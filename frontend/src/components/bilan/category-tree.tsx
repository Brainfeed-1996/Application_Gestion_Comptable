"use client";

import { useState, useCallback, useMemo } from "react";
import { ChevronRight, ChevronDown, Folder, FolderOpen, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/formatters";
import type { BilanCategory, BilanCategoryAccount } from "@/hooks/use-bilan-categories";

export interface CategoryTreeNode {
  id: string;
  label: string;
  amount: number;
  isLeaf: boolean;
  children?: CategoryTreeNode[];
  kind: "category" | "account";
  category?: BilanCategory;
}

export interface CategoryTreeProps {
  groups: Array<{
    category: BilanCategory;
    label: string;
    accounts: BilanCategoryAccount[];
    total: number;
  }>;
  currency?: string;
  className?: string;
  onAccountClick?: (account: BilanCategoryAccount, category: BilanCategory) => void;
  defaultExpanded?: string[];
}

function buildTree(groups: CategoryTreeProps["groups"]): CategoryTreeNode[] {
  return groups.map((group) => ({
    id: group.category,
    label: group.label,
    amount: group.total,
    isLeaf: false,
    kind: "category",
    category: group.category,
    children: group.accounts.map((acc) => ({
      id: `${group.category}:${acc.account_code}`,
      label: acc.account_name
        ? `${acc.account_code} — ${acc.account_name}`
        : acc.account_code,
      amount: Number(acc.amount) || 0,
      isLeaf: true,
      kind: "account",
      category: group.category,
    })),
  }));
}

export function CategoryTree({
  groups,
  currency = "EUR",
  className = "",
  onAccountClick,
  defaultExpanded = [],
}: CategoryTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpanded));

  const tree = useMemo(() => buildTree(groups), [groups]);

  const formatAmount = (amount: number) => `${formatNumber(amount)} ${currency}`;

  const toggleNode = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleAccountClick = useCallback(
    (node: CategoryTreeNode) => {
      if (!onAccountClick || !node.category) return;
      const group = groups.find((g) => g.category === node.category);
      const account = group?.accounts.find(
        (a) => a.account_code === node.id.split(":")[1],
      );
      if (account) onAccountClick(account, node.category);
    },
    [groups, onAccountClick],
  );

  if (groups.length === 0) {
    return (
      <div className={cn("rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-10 text-center shadow-sm", className)}>
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-indigo-600 shadow-sm" aria-hidden="true">
          <FileText className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm font-medium text-slate-700">Aucune catégorie à afficher</p>
        <p className="mt-1 text-sm text-slate-500">Les catégories du bilan apparaîtront ici.</p>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <ul className="space-y-1">
        {tree.map((node) => (
          <TreeNode
            key={node.id}
            node={node}
            level={0}
            expanded={expanded}
            onToggle={toggleNode}
            onAccountClick={handleAccountClick}
            currency={currency}
            formatAmount={formatAmount}
          />
        ))}
      </ul>
    </div>
  );
}

interface TreeNodeProps {
  node: CategoryTreeNode;
  level: number;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onAccountClick: (node: CategoryTreeNode) => void;
  currency?: string;
  formatAmount: (amount: number) => string;
}

function TreeNode({
  node,
  level,
  expanded,
  onToggle,
  onAccountClick,
  formatAmount,
}: TreeNodeProps) {
  const isExpanded = expanded.has(node.id);
  const hasChildren = node.kind === "category" && (node.children?.length ?? 0) > 0;
  const indent = level * 24;

  const handleChevronClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) onToggle(node.id);
  };

  const handleClick = () => {
    if (node.kind === "account") {
      onAccountClick(node);
    } else if (hasChildren) {
      onToggle(node.id);
    }
  };

  return (
    <li>
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl px-2.5 py-2 transition-colors",
          node.kind === "account"
            ? "cursor-pointer hover:bg-indigo-50/60"
            : "cursor-pointer hover:bg-slate-50",
        )}
        style={{ marginLeft: `${indent}px` }}
        onClick={handleClick}
      >
        <span
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center",
            hasChildren ? "cursor-pointer" : "invisible",
          )}
          onClick={handleChevronClick}
          aria-hidden="true"
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )
          ) : null}
        </span>

        {node.kind === "category" ? (
          isExpanded ? (
            <FolderOpen className="h-4 w-4 shrink-0 text-indigo-500" />
          ) : (
            <Folder className="h-4 w-4 shrink-0 text-indigo-500" />
          )
        ) : (
          <FileText className="h-4 w-4 shrink-0 text-slate-400" />
        )}

        <span
          className={cn(
            "flex-1 truncate text-sm",
            node.kind === "category" ? "font-semibold text-slate-900" : "text-slate-700",
          )}
        >
          {node.label}
        </span>

        <span className="shrink-0 text-sm font-medium text-slate-900 tabular-nums">
          {formatAmount(node.amount)}
        </span>
      </div>

      {hasChildren && isExpanded && (
        <ul className="mt-0.5 space-y-1">
          {node.children!.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              expanded={expanded}
              onToggle={onToggle}
              onAccountClick={onAccountClick}
              formatAmount={formatAmount}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default CategoryTree;