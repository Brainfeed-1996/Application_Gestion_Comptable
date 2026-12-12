"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calculator, BookOpen } from "lucide-react";

const NAV_SECTIONS: {
  label: string;
  links: { href: string; label: string; icon?: React.ComponentType<{ className?: string }> }[];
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
      { href: "/invoices", label: "Factures" },
      { href: "/notifications", label: "Notifications" },
    ],
  },
  {
    label: "Paramètres",
    links: [
      { href: "/settings", label: "Settings" },
      { href: "/aide", label: "Guide d'utilisation", icon: BookOpen },
    ],
  },
];

function getInitials(name?: string | null, email?: string | null): string {
  const source = name || email || "";
  return source
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase())
    .slice(0, 2)
    .join("") || "UL";
}

export interface SidebarProps {
  pathname?: string;
}

export default function Sidebar({ pathname: pathnameProp }: SidebarProps = {}) {
  const hookPathname = usePathname();
  const pathname = pathnameProp ?? hookPathname;
  const { user } = {
    user: {
      id: "local",
      email: "utilisateur@local",
      name: "Utilisateur local",
      firstName: "Utilisateur",
      lastName: "Local",
      role: "admin",
      isActive: true,
      avatar: undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  };
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`hidden shrink-0 border-r border-[#0B4A38] bg-gradient-to-b from-[#052E24] to-[#0B4A38] lg:block transition-all duration-300 ${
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
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C9973F] text-white shadow-md">
              <Calculator className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-display font-bold tracking-tight text-[#D8E8E0]">
              Comptable
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="rounded-md p-2 text-[#D8E8E0]/70 transition-colors hover:bg-white/10 hover:text-[#D8E8E0]"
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
                <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-[#D8E8E0]/50">
                  {section.label}
                </p>
              )}
              <ul className="space-y-1">
                {section.links.map((link) => {
                  const isActive =
                    pathname === link.href || pathname?.startsWith(link.href + "/");
                  const Icon = link.icon;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        title={collapsed ? link.label : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-[#C9973F]/20 text-[#D8E8E0] shadow-sm"
                            : "text-[#D8E8E0]/70 hover:bg-white/5 hover:text-[#D8E8E0]"
                        }`}
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                          {Icon ? (
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            isActive ? (
                              <span className="h-2 w-2 rounded-full bg-[#C9973F]" />
                            ) : (
                              <span className="h-2 w-2 rounded-full" />
                            )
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
      <div className="mt-auto border-t border-[#0B4A38] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9973F]/20 text-sm font-semibold text-[#C9973F]">
            {getInitials(user?.name, user?.email)}
          </span>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[#D8E8E0]">
                {user?.name || user?.email || "Utilisateur"}
              </p>
              <p className="truncate text-xs text-[#D8E8E0]/50">Mode local</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}