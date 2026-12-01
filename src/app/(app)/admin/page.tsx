"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Clock3, Layers3, Plus, ShieldCheck, Store, Table2 } from "lucide-react";
import { Badge, Card, ErrorNote, Spinner } from "@/components/ui";
import { useBrands, useCategories, useSizeCharts } from "@/lib/hooks";

const count = (n: number) => (n >= 200 ? "200+" : String(n));

export default function AdminHome() {
  const brands = useBrands({ includeInactive: true });
  const categories = useCategories();
  const drafts = useSizeCharts({ status: "draft" });
  const verified = useSizeCharts({ status: "verified" });
  const loading = brands.isLoading || categories.isLoading || drafts.isLoading || verified.isLoading;
  const error = brands.error ?? categories.error ?? drafts.error ?? verified.error;

  const tiles = [
    { label: "Total brands", value: brands.data?.length, href: "/admin/brands", icon: Store, note: "In your catalogue", tone: "bg-blue-50 text-blue-700" },
    { label: "Categories", value: categories.data?.length, href: "/admin/categories", icon: Layers3, note: "Product types", tone: "bg-violet-50 text-violet-700" },
    { label: "Verified charts", value: verified.data?.length, href: "/admin/size-charts?status=verified", icon: BadgeCheck, note: "Available for matching", tone: "bg-emerald-50 text-emerald-700" },
    { label: "Pending review", value: drafts.data?.length, href: "/admin/size-charts?status=draft", icon: Clock3, note: "Need your attention", tone: "bg-amber-50 text-amber-800" },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-amber-700">Administration workspace</p><h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-[38px]">Good day, Admin<span className="text-amber-600">.</span></h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Manage your catalogue, maintain trusted size data and keep the recommendation experience accurate.</p></div><Link href="/admin/size-charts/new" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#202a35] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"><Plus className="h-4 w-4"/> Add size chart</Link></section>

      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><ShieldCheck className="h-4 w-4 shrink-0"/><span className="font-medium">Catalogue health</span><span className="text-emerald-700/80">· Only verified size charts are used for customer recommendations.</span></div>
      <ErrorNote error={error}/>
      {loading ? <Spinner label="Loading administration data"/> : <>
        <section><div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">At a glance</p><h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">Catalogue overview</h2></div><span className="text-xs text-slate-400">Live catalogue counts</span></div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tiles.map((tile) => <Link key={tile.label} href={tile.href} className="group"><Card className="rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg hover:shadow-slate-200/60"><div className="flex items-start justify-between"><div className={`grid h-11 w-11 place-items-center rounded-xl ${tile.tone}`}><tile.icon className="h-5 w-5"/></div><ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-amber-700"/></div><p className="mt-5 text-sm font-medium text-slate-500">{tile.label}</p><p className="mt-1 font-display text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">{count(tile.value ?? 0)}</p><p className="mt-2 text-xs text-slate-400">{tile.note}</p></Card></Link>)}</div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.35fr_.9fr]">
          <Card className="overflow-hidden rounded-2xl"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-display text-lg font-semibold text-slate-900">Size charts awaiting review</h2><p className="mt-0.5 text-xs text-slate-500">Review drafts before making them available.</p></div><Link href="/admin/size-charts?status=draft" className="text-xs font-semibold text-amber-800 hover:text-amber-900">View all <ArrowUpRight className="inline h-3.5 w-3.5"/></Link></div>
            {drafts.data && drafts.data.length > 0 ? <div className="divide-y divide-slate-100">{drafts.data.slice(0,5).map((chart) => <Link key={chart.id} href={`/admin/size-charts/${chart.id}`} className="flex items-center justify-between gap-3 px-5 py-4 transition hover:bg-[#faf9f6]"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{chart.brand.name} · {chart.category.name}</p><p className="mt-1 text-xs text-slate-500">{chart.gender} · {chart.fit_label} fit</p></div><Badge tone="warn">Draft</Badge></Link>)}</div> : <div className="px-5 py-10 text-center"><div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-emerald-50 text-emerald-700"><BadgeCheck className="h-5 w-5"/></div><p className="mt-3 text-sm font-semibold text-slate-800">You're all caught up</p><p className="mt-1 text-xs text-slate-500">There are no draft charts waiting for review.</p></div>}
          </Card>
          <Card className="rounded-2xl p-5"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#f5f0e6] text-amber-800"><Table2 className="h-5 w-5"/></div><div><h2 className="font-display text-lg font-semibold text-slate-900">Quick actions</h2><p className="text-xs text-slate-500">Common catalogue tasks</p></div></div><div className="mt-5 space-y-2"><Link href="/admin/brands" className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-3 text-sm font-medium text-slate-700 transition hover:border-amber-200 hover:bg-amber-50/40"><span className="flex items-center gap-3"><Store className="h-4 w-4 text-slate-400"/> Manage brands</span><ArrowRight className="h-4 w-4 text-slate-400"/></Link><Link href="/admin/categories" className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-3 text-sm font-medium text-slate-700 transition hover:border-amber-200 hover:bg-amber-50/40"><span className="flex items-center gap-3"><Layers3 className="h-4 w-4 text-slate-400"/> Manage categories</span><ArrowRight className="h-4 w-4 text-slate-400"/></Link><Link href="/admin/size-charts/new" className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-3 text-sm font-medium text-slate-700 transition hover:border-amber-200 hover:bg-amber-50/40"><span className="flex items-center gap-3"><Plus className="h-4 w-4 text-slate-400"/> Create size chart</span><ArrowRight className="h-4 w-4 text-slate-400"/></Link></div></Card>
        </section>
      </>}
    </div>
  );
}
