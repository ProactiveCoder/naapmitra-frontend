"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, CircleUserRound, Clock3, Ruler, ShoppingBag, Sparkles, Users, WandSparkles } from "lucide-react";
import { useState } from "react";
import { ProfileFormModal } from "@/components/profile-form";
import { Badge, Button, Card, EmptyState, ErrorNote, Spinner } from "@/components/ui";
import { useMe, useProfiles } from "@/lib/hooks";
import { cap } from "@/lib/format";

const quickLinks = [
  { title: "My measurements", description: "Keep your measurements accurate and up to date.", href: "/profiles", icon: Ruler, tag: "Personal profile" },
  { title: "Manage profiles", description: "Create profiles for yourself and your family.", href: "/profiles", icon: Users, tag: "Multiple profiles" },
  { title: "Find my size", description: "Get a size recommendation from verified charts.", href: "/recommend", icon: Sparkles, tag: "Smart recommendation" },
  { title: "Discover products", description: "Browse products, compare sizes, and save your favourites.", href: "/products", icon: ShoppingBag, tag: "Product catalogue" },
];

export default function DashboardPage() {
  const me = useMe();
  const profiles = useProfiles();
  const [adding, setAdding] = useState(false);
  const firstName = me.data?.name?.split(" ")[0] || "there";
  const profileCount = profiles.data?.length ?? 0;

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-amber-700">Your personal fit space</p><h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-[38px]">Good to see you, {firstName}<span className="text-amber-600">.</span></h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">A better fit starts with knowing your measurements. Manage your profiles and find your size across brands.</p></div>
        <Link href="/recommend"><Button className="h-11 rounded-xl px-5 shadow-sm"><Sparkles className="h-4 w-4"/> Find my size <ArrowUpRight className="h-4 w-4"/></Button></Link>
      </section>

      <section className="relative overflow-hidden rounded-[26px] bg-[#202a35] p-6 text-white shadow-[0_18px_45px_-28px_rgba(15,23,42,.65)] sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border border-white/10"/><div className="pointer-events-none absolute -right-4 -top-16 h-52 w-52 rounded-full border border-white/10"/>
        <div className="relative max-w-2xl"><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-100/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.17em] text-amber-200"><WandSparkles className="h-3.5 w-3.5"/> Your personal fit assistant</div><h2 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-[42px]">One profile.<br className="hidden sm:block"/> Every brand. A better fit.</h2><p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">Use your body measurements to discover the right size from clothing brands you love. No more guessing between size labels.</p><Link href="/recommend" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#d8bd8b] px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-[#e7cea0]">Get my recommendation <ArrowRight className="h-4 w-4"/></Link></div>
        <div className="absolute bottom-7 right-9 hidden h-36 w-36 items-center justify-center rounded-full border border-white/10 bg-white/[.04] md:flex"><div className="flex h-24 w-24 items-center justify-center rounded-full border border-amber-200/40"><Ruler className="h-10 w-10 text-amber-200"/></div></div>
      </section>

      <ErrorNote error={profiles.error ?? me.error}/>
      <section className="grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-4 rounded-2xl p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#f5f0e6] text-amber-800"><CircleUserRound className="h-5 w-5"/></div><div><p className="text-xs text-slate-500">Your profiles</p><p className="mt-0.5 text-2xl font-semibold tabular-nums text-slate-900">{profiles.isLoading ? "—" : profileCount}</p></div></Card>
        <Card className="flex items-center gap-4 rounded-2xl p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><CheckCircle2 className="h-5 w-5"/></div><div><p className="text-xs text-slate-500">Profile status</p><p className="mt-0.5 text-sm font-semibold text-slate-900">{profileCount ? "Ready to manage" : "Not set up yet"}</p></div></Card>
        <Card className="flex items-center gap-4 rounded-2xl p-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><Clock3 className="h-5 w-5"/></div><div><p className="text-xs text-slate-500">Next step</p><p className="mt-0.5 text-sm font-semibold text-slate-900">{profileCount ? "Find your size" : "Create a profile"}</p></div></Card>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Your toolkit</p><h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">Everything for a better fit</h2></div><Link href="/profiles" className="hidden items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-950 sm:inline-flex">View profiles <ArrowUpRight className="h-4 w-4"/></Link></div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map((item, index) => <Link key={item.title} href={item.href} className="group"><Card className="h-full rounded-2xl p-5 transition duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg hover:shadow-slate-200/60"><div className="flex items-start justify-between"><div className={`grid h-12 w-12 place-items-center rounded-2xl ${index === 2 ? "bg-[#202a35] text-amber-200" : "bg-[#f5f0e6] text-amber-800"}`}><item.icon className="h-5 w-5"/></div><ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-700"/></div><p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">{item.tag}</p><h3 className="mt-1 font-display text-lg font-semibold text-slate-900">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p></Card></Link>)}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Personal profiles</p><h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">Who are you shopping for?</h2></div><Button variant="secondary" className="rounded-xl" onClick={() => setAdding(true)}><Users className="h-4 w-4"/> Add profile</Button></div>
        {profiles.isLoading && <Spinner label="Loading your profiles"/>}
        {profiles.data && profiles.data.length === 0 && <EmptyState title="Start with your first profile" body="Add your measurements once, then use them to get size recommendations across supported brands." action={<Button onClick={() => setAdding(true)}>Create my profile</Button>}/>}
        {profiles.data && profiles.data.length > 0 && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{profiles.data.map((profile) => <Link key={profile.id} href={`/profiles/${profile.id}`}><Card className="group rounded-2xl p-4 transition hover:border-amber-300 hover:shadow-md"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-full bg-[#f5f0e6] font-display text-lg font-semibold text-amber-900">{profile.label.slice(0,1).toUpperCase()}</div><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="truncate font-semibold text-slate-900">{profile.label}</p>{profile.is_default && <Badge tone="warn">Default</Badge>}</div><p className="mt-1 text-xs text-slate-500">{cap(profile.gender)} · {cap(profile.fit_pref)} fit</p></div><ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-amber-700"/></div></Card></Link>)}</div>}
      </section>
      <ProfileFormModal open={adding} onClose={() => setAdding(false)}/>
    </div>
  );
}
