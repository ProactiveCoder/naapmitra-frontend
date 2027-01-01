"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bookmark, CheckCircle2, CircleUserRound, Layers, Ruler, ShoppingBag, Users } from "lucide-react";
import { useState } from "react";
import { ProfileFormModal } from "@/components/profile-form";
import { Badge, Button, Card, EmptyState, ErrorNote, Spinner } from "@/components/ui";
import { useMe, useProfiles } from "@/lib/hooks";
import { cap } from "@/lib/format";

const quickLinks = [
  { title: "Fit Passports", description: "Manage cm/in measurements for yourself and family.", href: "/profiles", icon: Users, tag: "Measure once" },
  { title: "Compare all brands", description: "Translate one profile across every verified brand chart.", href: "/recommend", icon: Layers, tag: "Size matrix" },
  { title: "Style Studio", description: "Save looks and match catalog items to your size.", href: "/style-inspirations", icon: Bookmark, tag: "Look matching" },
  { title: "Discover products", description: "Browse products, report purchases, and share fit ratings.", href: "/products", icon: ShoppingBag, tag: "Catalog" },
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
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-brand">Your personal fit space</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-[38px]">
            Good to see you, {firstName}<span className="text-tape-deep">.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
            Know your size across brands and turn style inspiration into outfits that actually fit.
          </p>
        </div>
        <Link href="/recommend">
          <Button className="h-11 rounded-xl px-5">
            <Ruler className="h-4 w-4" aria-hidden /> Find my size <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Button>
        </Link>
      </section>

      <section className="relative overflow-hidden rounded-2xl bg-brand p-6 text-white sm:p-9">
        <div className="relative max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-tape">One profile · Every brand</p>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-[40px]">
            Stop guessing between M and L.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-white/80">
            Compare verified brand size charts side by side, or jump into Style Studio to match saved fashion looks to catalog items in your size.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/recommend" className="inline-flex items-center gap-2 rounded-xl bg-tape px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-tape-deep">
              Compare brands <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/style-inspirations" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20">
              Open Style Studio
            </Link>
          </div>
        </div>
        <div className="ruler mt-8 text-tape/50" aria-hidden />
      </section>

      <ErrorNote error={profiles.error ?? me.error} />
      <section className="grid gap-3 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-4">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand"><CircleUserRound className="h-5 w-5" /></div>
          <div>
            <p className="text-xs text-ink-mute">Your Fit Passports</p>
            <p className="mt-0.5 text-2xl font-semibold tabular-nums text-ink">{profiles.isLoading ? "—" : profileCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-4">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-verified-wash text-verified"><CheckCircle2 className="h-5 w-5" /></div>
          <div>
            <p className="text-xs text-ink-mute">Profile status</p>
            <p className="mt-0.5 text-sm font-semibold text-ink">{profileCount ? "Ready to translate sizes" : "Not set up yet"}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-4">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-tape-wash text-ink"><Ruler className="h-5 w-5" /></div>
          <div>
            <p className="text-xs text-ink-mute">Recommended next step</p>
            <p className="mt-0.5 text-sm font-semibold text-ink">{profileCount ? "Compare all brands" : "Create your first profile"}</p>
          </div>
        </Card>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">Your toolkit</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Everything for a better fit</h2>
          </div>
          <Link href="/profiles" className="hidden items-center gap-1 text-sm font-semibold text-brand hover:underline sm:inline-flex">
            View profiles <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {quickLinks.map((item) => (
            <Link key={item.title} href={item.href} className="group">
              <Card className="h-full p-5 transition hover:border-brand hover:shadow-md">
                <div className="flex items-start justify-between">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-ink-mute transition group-hover:text-brand" />
                </div>
                <p className="mt-5 text-[10px] font-bold uppercase tracking-[.14em] text-ink-mute">{item.tag}</p>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{item.description}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">Personal profiles</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Who are you shopping for?</h2>
          </div>
          <Button variant="secondary" onClick={() => setAdding(true)}><Users className="h-4 w-4" /> Add profile</Button>
        </div>
        {profiles.isLoading && <Spinner label="Loading your profiles" />}
        {profiles.data && profiles.data.length === 0 && (
          <EmptyState
            title="Start with your first profile"
            body="Add your measurements once, then translate them across supported brands."
            action={<Button onClick={() => setAdding(true)}>Create my profile</Button>}
          />
        )}
        {profiles.data && profiles.data.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {profiles.data.map((profile) => (
              <Link key={profile.id} href={`/profiles/${profile.id}`}>
                <Card className="group p-4 transition hover:border-brand hover:shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft font-display text-lg font-bold text-brand">
                      {profile.label.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold text-ink">{profile.label}</p>
                        {profile.is_default && <Badge tone="warn">Default</Badge>}
                      </div>
                      <p className="mt-1 text-xs text-ink-mute">{cap(profile.gender)} · {cap(profile.fit_pref)} fit</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-ink-mute group-hover:text-brand" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
      <ProfileFormModal open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
