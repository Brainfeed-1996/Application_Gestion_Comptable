"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/bilan", label: "Bilan" },
  { href: "/transactions", label: "Transactions" },
  { href: "/invoices", label: "Factures" },
  { href: "/settings", label: "Settings" },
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

export interface HeaderProps {
  title?: string;
  onMenuClick?: () => void;
}

export default function Header({ title, onMenuClick }: HeaderProps = {}) {
  const pathname = usePathname();
  const user = {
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
  };
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-30 flex min-h-14 flex-wrap items-center border-b border-border bg-[#F7F5F0]/80 px-4 backdrop-blur md:px-6">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-4 md:gap-5">
          <Link href="/dashboard" className="text-lg font-display font-bold tracking-tight text-foreground">
            {title ?? "Comptable"}
          </Link>
          <nav className="hidden md:flex md:gap-4" aria-label="Principal">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname?.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-foreground ${
                    isActive ? "text-[#0E7A5F]" : "text-muted-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsUserMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-accent"
              aria-expanded={isUserMenuOpen}
              aria-label="Menu utilisateur"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0E7A5F] text-sm font-semibold text-white">
                {getInitials(user?.name, user?.email)}
              </span>
              <span className="hidden md:block text-sm font-medium text-foreground">
                {user?.name || "Utilisateur local"}
              </span>
              <svg
                className="h-4 w-4 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-1 w-48 rounded-xl border border-border bg-background py-1 shadow-lg">
                <span className="block px-3 py-1.5 text-sm text-muted-foreground">
                  Mode local — aucun compte requis
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsMenuOpen((prev) => !prev);
              onMenuClick?.();
            }}
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent md:hidden"
            aria-label="Menu"
            aria-expanded={isMenuOpen}
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="w-full border-t border-border py-2 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname?.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#0E7A5F] text-white"
                      : "text-foreground hover:bg-accent"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}