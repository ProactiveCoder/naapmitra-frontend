"use client";

import clsx from "clsx";
import Link from "next/link";
import { ArrowRight, Bookmark, Layers, Plus, Ruler, Search, ShoppingBag, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { InteractiveFitPreview } from "@/components/interactive-fit-preview";
import { ProfileFormModal } from "@/components/profile-form";
import { useToast } from "@/components/providers";
import { Badge, Button, ErrorNote, Input, Spinner } from "@/components/ui";
import { cap } from "@/lib/format";
import { useCategories, useMe, useProducts, useProfiles, useSavedGarments, useSaveWishlist } from "@/lib/hooks";

/**
 * Consumer Product Home:
 * - Full-width split hero with live interactive measuring-tape + fit preference + shirt fit map
 * - Live search + category pills + 1-tap wishlist save on the real catalog shelf
 * - Compact Fit Passports + Closet shelf
 */
export default function DashboardPage() {
  const toast = useToast();
  const me = useMe();
  const profiles = useProfiles();
  const garments = useSavedGarments();
  const categories = useCategories();
  const saveWishlist = useSaveWishlist();

  const [adding, setAdding] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [selectedCatId, setSelectedCatId] = useState<number | undefined>(undefined);

  const products = useProducts({
    q: searchQ.trim() || undefined,
    category_id: selectedCatId,
  });

  const firstName = me.data?.name?.split(" ")[0] || "there";
  const profileList = profiles.data ?? [];
  const garmentList = garments.data ?? [];
  const productList = useMemo(() => (products.data ?? []).slice(0, 8), [products.data]);
  const defaultProfile = profileList.find((p) => p.is_default) ?? profileList[0];

  function handleQuickWishlist(productId: number, name: string) {
    if (!defaultProfile) {
      toast("Create a profile first to save items to your wishlist.", "error");
      return;
    }
    saveWishlist.mutate(
      { productId, profileId: defaultProfile.id },
      {
        onSuccess: () => toast(`Saved “${name}” to wishlist.`),
        onError: (err) => toast(err instanceof Error ? err.message : "Could not save item.", "error"),
      },
    );
  }

  return (
    <div className="space-y-12">
      <ErrorNote error={me.error ?? profiles.error ?? garments.error} />

      {/* 1. Full-width Consumer Product Split Hero */}
      <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
        <div className="space-y-5">
          {defaultProfile && (
            <Link
              href={`/profiles/${defaultProfile.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-paper-line bg-white px-3 py-1 text-xs font-semibold text-ink motion-safe:transition-colors hover:border-brand"
            >
              <span className="h-2 w-2 rounded-full bg-verified" aria-hidden />
              <span>{defaultProfile.label}</span>
              <span className="text-ink-mute">· {cap(defaultProfile.fit_pref)} fit</span>
            </Link>
          )}
          <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-5xl">
            Good to see you, {firstName}.
            <br />
            <span className="text-brand">Find your fit</span> in seconds.
          </h1>
          <p className="max-w-lg text-base leading-7 text-ink-soft">
            Compare verified brand size charts side by side, match from a shirt you already own, or discover outfits paired with your exact size.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href={defaultProfile ? `/recommend?profile=${defaultProfile.id}` : "/recommend"}>
              <Button className="px-6 py-3 text-sm font-bold">
                <Layers className="h-4 w-4" aria-hidden /> Compare all brands
              </Button>
            </Link>
            <Link href="/fits-like-my-shirt">
              <Button variant="secondary" className="px-6 py-3 text-sm font-semibold">
                <Ruler className="h-4 w-4" aria-hidden /> Measure a shirt
              </Button>
            </Link>
          </div>
        </div>

        {/* Live interactive Tailor's Table right on the home screen */}
        <InteractiveFitPreview />
      </section>

      {/* 2. Compact horizontal product quick-action rail */}
      <section className="grid gap-3 border-y border-paper-line py-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/recommend", title: "Find my size", sub: "Cross-brand matrix & fit map", icon: Layers },
          { href: "/fits-like-my-shirt", title: "Fits like my shirt", sub: "Match from a favourite garment", icon: Ruler },
          { href: "/style-inspirations", title: "Style Studio", sub: "Saved looks & outfit matches", icon: Bookmark },
          { href: "/products", title: "Shop catalog", sub: "Verified products & fit reviews", icon: ShoppingBag },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center justify-between gap-3 rounded-xl border border-paper-line bg-white px-4 py-3.5 motion-safe:transition-all hover:-translate-y-0.5 hover:border-brand"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand motion-safe:transition-colors group-hover:bg-brand group-hover:text-white">
                <item.icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{item.title}</p>
                <p className="truncate text-xs text-ink-mute">{item.sub}</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-ink-mute motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
          </Link>
        ))}
      </section>

      {/* 3. Live Searchable & Filterable Published Product Shelf */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Browse the catalog</h2>
            <p className="mt-1 text-sm text-ink-soft">Published items linked to verified brand size charts.</p>
          </div>
          <Link href="/products" className="shrink-0 text-sm font-semibold text-brand hover:underline">
            View all →
          </Link>
        </div>

        {/* Interactive search + category pills */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <span className="sr-only">Search catalog</span>
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-mute" aria-hidden />
            <Input
              placeholder="Search shirts, brands…"
              className="pl-9"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
            <button
              type="button"
              onClick={() => setSelectedCatId(undefined)}
              className={clsx(
                "rounded-full border px-3 py-1.5 text-xs font-semibold motion-safe:transition-colors",
                selectedCatId === undefined
                  ? "border-brand bg-brand text-white"
                  : "border-paper-line bg-white text-ink-soft hover:border-brand",
              )}
            >
              All
            </button>
            {(categories.data ?? []).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCatId(cat.id === selectedCatId ? undefined : cat.id)}
                className={clsx(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold motion-safe:transition-colors",
                  selectedCatId === cat.id
                    ? "border-brand bg-brand text-white"
                    : "border-paper-line bg-white text-ink-soft hover:border-brand",
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <ErrorNote error={products.error} />
        {products.isLoading && <Spinner label="Loading catalog" />}
        {products.data && productList.length === 0 && (
          <div className="rounded-xl border border-dashed border-paper-line bg-white px-6 py-10 text-center">
            <p className="text-sm font-medium text-ink">No matching published products found.</p>
            {(searchQ || selectedCatId) ? (
              <button
                type="button"
                onClick={() => { setSearchQ(""); setSelectedCatId(undefined); }}
                className="mt-2 text-xs font-bold text-brand underline underline-offset-2"
              >
                Clear filters
              </button>
            ) : (
              <p className="mt-1 text-xs text-ink-mute">You can still compare verified brand charts anytime.</p>
            )}
          </div>
        )}
        {productList.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {productList.map((product) => {
              const sizes = product.variants.filter((v) => v.is_available).slice(0, 5);
              return (
                <div key={product.id} className="group relative space-y-2.5">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-paper-line bg-white">
                    <Link href={`/products/${product.id}`} className="block h-full w-full">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="grid h-full place-items-center bg-paper text-ink-mute">
                          <ShoppingBag className="h-9 w-9" aria-hidden />
                        </div>
                      )}
                    </Link>
                    {/* Quick 1-tap save to wishlist */}
                    <button
                      type="button"
                      onClick={() => handleQuickWishlist(product.id, product.name)}
                      aria-label={`Save ${product.name} to wishlist`}
                      className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full border border-paper-line bg-white text-ink-soft hover:border-brand hover:text-brand"
                    >
                      <Bookmark className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                  <Link href={`/products/${product.id}`} className="block space-y-1 px-0.5">
                    <p className="text-xs font-medium uppercase tracking-wider text-ink-mute">
                      {product.brand.name} · {product.category.name}
                    </p>
                    <h3 className="truncate font-display text-base font-bold text-ink group-hover:text-brand">
                      {product.name}
                    </h3>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {sizes.map((v) => (
                        <span key={v.id} className="rounded border border-paper-line bg-white px-1.5 py-0.5 text-[11px] font-medium text-ink-soft">
                          {v.size_label}
                        </span>
                      ))}
                      {sizes.length === 0 && (
                        <span className="text-[11px] text-danger">Unavailable</span>
                      )}
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Asymmetric Bottom Workspace: Fit Passports + Closet */}
      <section className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-ink">Your Fit Passports</h2>
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> Add profile
            </button>
          </div>
          {profiles.isLoading && <Spinner label="Loading profiles" />}
          {profiles.data && profileList.length === 0 && (
            <div className="rounded-xl border border-dashed border-paper-line bg-white p-6 text-sm text-ink-mute">
              No profiles yet. Create one for yourself or family members.
            </div>
          )}
          {profileList.length > 0 && (
            <ul className="divide-y divide-paper-line overflow-hidden rounded-xl border border-paper-line bg-white">
              {profileList.map((profile) => (
                <li key={profile.id}>
                  <Link
                    href={`/profiles/${profile.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-paper"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">
                        <Users className="h-4 w-4" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-semibold text-ink">{profile.label}</p>
                          {profile.is_default && <Badge tone="warn">Default</Badge>}
                        </div>
                        <p className="text-xs text-ink-mute">{cap(profile.gender)} · {cap(profile.fit_pref)} fit</p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-brand">Edit →</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-ink">Closet</h2>
            <Link href="/fits-like-my-shirt" className="text-xs font-bold text-brand hover:underline">
              Open →
            </Link>
          </div>
          {garments.isLoading && <Spinner label="Loading closet" />}
          {garments.data && garmentList.length === 0 && (
            <div className="rounded-xl border border-dashed border-paper-line bg-white p-6">
              <p className="text-sm font-semibold text-ink">No saved shirts yet</p>
              <p className="mt-1 text-xs leading-5 text-ink-mute">
                Measure one well-fitting shirt flat to compare directly with verified garment charts.
              </p>
              <Link href="/fits-like-my-shirt" className="mt-3 inline-block">
                <Button variant="secondary">Measure a shirt</Button>
              </Link>
            </div>
          )}
          {garmentList.length > 0 && (
            <ul className="divide-y divide-paper-line overflow-hidden rounded-xl border border-paper-line bg-white">
              {garmentList.slice(0, 4).map((g) => (
                <li key={g.id}>
                  <Link
                    href="/fits-like-my-shirt"
                    className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-paper"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{g.name}</p>
                      <p className="text-xs tabular-nums text-ink-mute">
                        {g.category.name} · Flat chest {g.flat_chest_cm} cm
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-mute" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <ProfileFormModal open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
