"use client";

import clsx from "clsx";
import {
  Bell, Bookmark, ChevronDown, ClipboardList, FileSpreadsheet, Layers, LayoutDashboard,
  LogOut, Package, Ruler, Settings, ShoppingBag, Store, Table2, Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/lib/api";
import type { User } from "@/lib/types";

type NavItem = { href: string; label: string; shortLabel?: string; icon: LucideIcon; exact?: boolean };

// Shopper: focused 5-item consumer product top navigation
const shopperTopNav: NavItem[] = [
  { href: "/dashboard", label: "Home", shortLabel: "Home", icon: LayoutDashboard, exact: true },
  { href: "/recommend", label: "Find size", shortLabel: "Size", icon: Layers },
  { href: "/fits-like-my-shirt", label: "My shirt", shortLabel: "Shirt", icon: Ruler },
  { href: "/products", label: "Shop", shortLabel: "Shop", icon: ShoppingBag },
  { href: "/style-inspirations", label: "Style", shortLabel: "Style", icon: Bookmark },
];

// Secondary shopper destinations inside the Account menu
const shopperAccountMenu: NavItem[] = [
  { href: "/profiles", label: "Fit Passports", icon: Users },
  { href: "/wishlist", label: "Wishlist", icon: Bookmark },
  { href: "/purchases", label: "Purchase reports", icon: ClipboardList },
  { href: "/my-products", label: "My products", icon: Package },
  { href: "/settings", label: "Account settings", icon: Settings },
];

// Admin: dense desktop-first workspace sidebar
const adminNav: NavItem[] = [
  { href: "/admin", label: "Work queue", icon: LayoutDashboard, exact: true },
  { href: "/admin/size-charts", label: "Size charts", icon: Table2 },
  { href: "/admin/size-charts/import", label: "Import CSV", icon: FileSpreadsheet },
  { href: "/admin/chart-quality", label: "Chart quality", icon: Layers },
  { href: "/admin/products/review", label: "Product review", icon: Package },
  { href: "/admin/brands", label: "Brands", icon: Store },
  { href: "/admin/categories", label: "Categories", icon: Layers },
  { href: "/admin/users", label: "User access", icon: Users },
  { href: "/admin/audit", label: "Audit log", icon: ClipboardList },
  { href: "/products", label: "Browse catalog", icon: ShoppingBag },
  { href: "/settings", label: "Account settings", icon: Settings },
];

function isActivePath(pathname: string, item: NavItem) {
  return item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(item.href + "/");
}

export function Shell({ user, children }: { user: User; children: React.ReactNode }) {
  if (user.role === "admin") {
    return <AdminShell user={user}>{children}</AdminShell>;
  }
  return <ShopperShell user={user}>{children}</ShopperShell>;
}

function ShopperShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  const initial = (user.name || user.email).slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen bg-paper">
      {/* Clean full-width consumer product top bar */}
      <header className="sticky top-0 z-40 border-b border-paper-line bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="flex shrink-0 items-center gap-2 font-display text-xl font-bold tracking-tight text-brand"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
              <Ruler className="h-4 w-4" aria-hidden />
            </span>
            <span>naapmitra.</span>
          </Link>

          {/* Desktop primary product navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {shopperTopNav.map((item) => {
              const active = isActivePath(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={clsx(
                    "relative rounded-lg px-3.5 py-2 text-sm font-semibold motion-safe:transition-colors",
                    active ? "bg-brand-soft text-brand" : "text-ink-soft hover:bg-paper hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right utility icons + Account dropdown */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="hidden h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-paper hover:text-ink sm:grid"
            >
              <Bookmark className="h-[18px] w-[18px]" aria-hidden />
            </Link>
            <Link
              href="/notifications"
              aria-label="Notifications"
              className="grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-paper hover:text-ink"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden />
            </Link>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-full border border-paper-line bg-white py-1 pl-1 pr-2.5 text-sm font-semibold text-ink hover:border-brand"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-xs font-bold text-white">
                  {initial}
                </span>
                <span className="hidden max-w-[110px] truncate sm:inline">
                  {user.name?.split(" ")[0] || "Account"}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-mute" aria-hidden />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-paper-line bg-white py-1.5"
                >
                  <div className="border-b border-paper-line px-4 py-2.5">
                    <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-mute">{user.email}</p>
                  </div>
                  <div className="py-1">
                    {shopperAccountMenu.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink-soft hover:bg-paper hover:text-ink"
                      >
                        <item.icon className="h-4 w-4 text-ink-mute" aria-hidden />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                  <div className="border-t border-paper-line pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-danger hover:bg-danger-wash/50"
                    >
                      <LogOut className="h-4 w-4" aria-hidden />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Spacious full-width product content area */}
      <main className="mx-auto w-full max-w-7xl px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {children}
      </main>

      {/* Minimal footer */}
      <footer className="hidden border-t border-paper-line bg-white lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-5 text-xs text-ink-mute">
          <span>NaapMitra · Know your size before you buy.</span>
          <div className="flex items-center gap-5">
            <Link href="/for-brands" className="hover:text-brand">For brands</Link>
            <Link href="/privacy" className="hover:text-brand">Privacy</Link>
            <Link href="/terms" className="hover:text-brand">Terms</Link>
          </div>
        </div>
      </footer>

      {/* Mobile bottom 5-tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-paper-line bg-white px-1 py-1.5 lg:hidden"
        aria-label="Mobile navigation"
      >
        {shopperTopNav.map((item) => {
          const active = isActivePath(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-[11px] font-semibold",
                active ? "text-brand" : "text-ink-mute",
              )}
            >
              <item.icon className="h-[18px] w-[18px]" aria-hidden />
              <span>{item.shortLabel ?? item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function AdminShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const current = adminNav.find((item) => isActivePath(pathname, item));

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="flex flex-col bg-brand text-white lg:sticky lg:top-0 lg:h-screen">
        <div className="shrink-0 px-5 pb-4 pt-6">
          <Link href="/admin" className="font-display text-2xl font-bold tracking-tight">
            naapmitra.
          </Link>
          <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[.16em] text-white/60">
            Admin console
          </p>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4" aria-label="Admin navigation">
          {adminNav.map((item) => {
            const active = isActivePath(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium motion-safe:transition-colors",
                  active ? "bg-white text-ink" : "text-white/75 hover:bg-white/10 hover:text-white",
                )}
              >
                <item.icon className={clsx("h-4 w-4 shrink-0", active ? "text-brand" : "text-white/55")} aria-hidden />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-[11px] text-white/60">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="shrink-0 rounded-lg border border-white/20 px-2.5 py-1.5 text-xs font-semibold text-white/85 hover:bg-white/10"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="hidden h-14 items-center justify-between border-b border-paper-line bg-white px-8 lg:flex">
          <p className="text-sm font-semibold text-ink">{current?.label ?? "Administration"}</p>
          <span className="text-xs font-medium text-ink-mute">Catalog &amp; chart operations</span>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
