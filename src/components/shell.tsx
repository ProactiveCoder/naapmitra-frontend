"use client";

import clsx from "clsx";
import {
  Bell, Bookmark, ChevronDown, ClipboardList, FileSpreadsheet, Layers, LayoutDashboard, LogOut,
  Menu, Package, Ruler, Settings, ShoppingBag, Store, Table2, Users, X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/lib/api";
import type { User } from "@/lib/types";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const userNav: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard, exact: true },
  { href: "/fits-like-my-shirt", label: "Fits like my shirt", icon: Ruler },
  { href: "/profiles", label: "Fit Passports", icon: Users },
  { href: "/recommend", label: "Find my size", icon: Layers },
  { href: "/style-inspirations", label: "Style Studio", icon: Bookmark },
  { href: "/products", label: "Discover products", icon: ShoppingBag },
  { href: "/wishlist", label: "Wishlist", icon: Layers },
  { href: "/purchases", label: "Purchase reports", icon: ClipboardList },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/my-products", label: "My products", icon: Package },
  { href: "/settings", label: "Account settings", icon: Settings },
];
const adminNav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products/review", label: "Product review", icon: Package },
  { href: "/admin/brands", label: "Brands", icon: Store },
  { href: "/admin/categories", label: "Categories", icon: Layers },
  { href: "/admin/size-charts", label: "Size charts", icon: Table2 },
  { href: "/admin/chart-quality", label: "Chart quality", icon: Table2 },
  { href: "/admin/size-charts/import", label: "Import chart CSV", icon: FileSpreadsheet },
  { href: "/admin/users", label: "User access", icon: Users },
  { href: "/admin/audit", label: "Audit log", icon: ClipboardList },
  { href: "/products", label: "Discover products", icon: ShoppingBag },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Account settings", icon: Settings },
];

export function Shell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isAdmin = user.role === "admin";
  const nav = isAdmin ? adminNav : userNav;
  const current = [...userNav, ...adminNav].find((item) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/"),
  );

  const navLink = (item: NavItem, compact = false) => {
    const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
    return (
      <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
        className={clsx("group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
          active ? "bg-white text-ink shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white",
          compact && "justify-center px-2")}>
        <item.icon className={clsx("h-[18px] w-[18px] shrink-0", active ? "text-brand" : "text-white/55 group-hover:text-white")} />
        <span>{item.label}</span>
        {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-tape-deep" />}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-brand px-4 py-3 text-white lg:hidden">
        <Link href={isAdmin ? "/admin" : "/dashboard"} className="font-display text-xl font-bold tracking-tight">
          naapmitra<span className="text-tape">.</span>
        </Link>
        <button onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"} className="rounded-lg p-2 hover:bg-white/10">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <aside className={clsx("z-40 flex-col bg-brand text-white lg:sticky lg:top-0 lg:flex lg:h-screen",
        "lg:overflow-y-auto", open ? "fixed inset-x-0 top-[57px] bottom-0 flex" : "hidden")}>
        <div className="px-6 pb-5 pt-7">
          <Link href={isAdmin ? "/admin" : "/dashboard"} className="font-display text-[25px] font-bold tracking-tight">
            naapmitra<span className="text-tape">.</span>
          </Link>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-[.19em] text-white/60">
            {isAdmin ? "Administration" : "Fit & Styling Studio"}
          </p>
          <div className="ruler mt-4 text-tape/60" aria-hidden />
        </div>

        <nav className="flex-1 space-y-1 px-4" aria-label="Main navigation">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-white/45">
            {isAdmin ? "Workspace" : "Your space"}
          </p>
          {nav.map((item) => navLink(item))}
        </nav>

        <div className="m-4 rounded-2xl border border-white/10 bg-white/[.08] p-3">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tape text-sm font-bold text-ink">
              {(user.name || user.email).slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-[11px] text-white/60">{user.email}</p>
            </div>
            <ChevronDown className="h-4 w-4 text-white/40" />
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/80">
              {user.role}
            </span>
            <button onClick={logout} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-white/75 transition hover:bg-white/10 hover:text-white">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="hidden h-[68px] items-center justify-between border-b border-paper-line bg-white/90 px-8 backdrop-blur lg:flex">
          <div>
            <p className="text-xs text-ink-mute">{isAdmin ? "Workspace / Administration" : "NaapMitra / Personal space"}</p>
            <p className="mt-0.5 text-sm font-semibold text-ink">{current?.label ?? "NaapMitra"}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/for-brands" className="text-xs font-medium text-ink-mute hover:text-brand">For brands</Link>
            <Link href="/settings" className="grid h-9 w-9 place-items-center rounded-full border border-paper-line bg-brand-soft text-sm font-semibold text-brand" title="Account settings">
              {(user.name || user.email).slice(0, 1).toUpperCase()}
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 pb-24 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          {children}
        </main>
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-paper-line bg-white/95 px-2 py-2 backdrop-blur lg:hidden" aria-label="Mobile navigation">
          {navLink(nav[0], true)}{navLink(nav[1], true)}{navLink(nav[2] ?? nav[0], true)}
        </nav>
      </div>
    </div>
  );
}
