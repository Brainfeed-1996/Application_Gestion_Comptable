"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Calculator, LogOut } from "lucide-react";

const NAV_SECTIONS: {
  label: string;
  links: { href: string; label: string }[];
}[] = [
  {
    label: "Principal",
    links: [{ href: "/dashboard", label: "Dashboard" }],
  },
  {
    label: "Gestion",
    links: [
      { href: "/bilan", label: "Bilan" },
      { href: "/transactions", label: "Transactions" },
      { href: "/invoices", label: "Invoices" },
      { href: "/notifications", label: "Notifications" },
    ],
  },
  {
    label: "Paramètres",
    links: [{ href: "/settings", label: "Settings" }],
  },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = name || email || "";
  return source
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join("") || "U";
}

export interface SidebarProps {
  pathname?: string;
}

export default function Sidebar({ pathname: pathnameProp }: SidebarProps = {}) {
  const hookPathname = usePathname();
  const pathname = pathnameProp ?? hookPathname;
  const { isLoading, user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  if (isLoading) {
    return (
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/70 bg-slate-950 lg:block">
        <div className="flex h-16 items-center px-6">
          <div className="h-9 w-9 animate-pulse rounded-xl bg-slate-800" />
        </div>
        <div className="space-y-3 px-4">
          <div className="h-8 animate-pulse rounded bg-slate-800" />
          <div className="h-8 animate-pulse rounded bg-slate-800" />
          <div className="h-8 animate-pulse rounded bg-slate-800" />
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={`hidden shrink-0 border-r border-slate-800/70 bg-gradient-to-b from-slate-950 to-slate-900 lg:block transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      <div
        className={`flex h-16 items-center px-4 sm:px-6 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md">
              <Calculator className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Comptable
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-200"
          aria-label={collapsed ? "Développer le menu" : "Replier le menu"}
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {collapsed ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            )}
          </svg>
        </button>
      </div>
      <nav className="px-3 py-4" aria-label="Sidebar">
        <ul className="space-y-1">
          {NAV_SECTIONS.map((section) => (
            <li key={section.label}>
              {!collapsed && (
                <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {section.label}
                </p>
              )}
              <ul className="space-y-1">
                {section.links.map((link) => {
                  const isActive =
                    pathname === link.href ||
                    pathname?.startsWith(link.href + "/");
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        title={collapsed ? link.label : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "text-slate-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                          {isActive ? (
                            <span className="h-2 w-2 rounded-full bg-white" />
                          ) : (
                            <span className="h-2 w-2 rounded-full" />
                          )}
                        </span>
                        <span className={collapsed ? "sr-only" : ""}>
                          {link.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto border-t border-slate-800/60 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600/20 text-sm font-semibold text-indigo-300">
            {getInitials(user?.name, user?.email)}
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-200">
                {user?.name || user?.email || "Utilisateur"}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="rounded-md p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-slate-200"
            aria-label="Déconnexion"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
