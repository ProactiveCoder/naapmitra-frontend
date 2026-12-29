"use client";

import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button, Card, EmptyState, ErrorNote, Select, Spinner } from "@/components/ui";
import { useProfiles, useRemoveWishlist, useWishlist } from "@/lib/hooks";
import { useToast } from "@/components/providers";

export default function WishlistPage() {
  const profiles = useProfiles();
  const [profileId, setProfileId] = useState("");
  const wishlist = useWishlist(profileId ? Number(profileId) : undefined);
  const remove = useRemoveWishlist();
  const toast = useToast();

  async function removeItem(id: number) {
    try {
      await remove.mutateAsync(id);
      toast("Removed from your wishlist.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not remove this item.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <header><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Saved for later</p><h1 className="mt-1 font-display text-3xl font-semibold">Your wishlist</h1><p className="mt-2 text-sm text-slate-500">Saved products are private to your account and profile.</p></header>
      {profiles.data && profiles.data.length > 0 && <Select aria-label="Filter by profile" value={profileId} onChange={(e) => setProfileId(e.target.value)}><option value="">All profiles</option>{profiles.data.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select>}
      <ErrorNote error={wishlist.error ?? profiles.error} />
      {wishlist.isLoading && <Spinner label="Loading wishlist" />}
      {wishlist.data?.length === 0 && <EmptyState title="Nothing saved yet" body="Explore products and save the ones you want to compare later." action={<Link href="/products"><Button><Bookmark className="h-4 w-4" /> Discover products</Button></Link>} />}
      {wishlist.data && wishlist.data.length > 0 && <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {wishlist.data.map((entry) => <Card key={entry.id} className="overflow-hidden">
          <Link href={`/products/${entry.product.id}`}>
            <div className="aspect-[16/9] bg-[#f0eee8]">{entry.product.image_url ? <img src={entry.product.image_url} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-slate-400">No image</div>}</div>
            <div className="p-4"><p className="text-xs text-slate-500">{entry.product.brand.name} · {entry.product.category.name}</p><h2 className="mt-1 font-semibold">{entry.product.name}</h2><p className="mt-1 text-xs text-slate-500">Profile: {profiles.data?.find((p) => p.id === entry.profile_id)?.label ?? `#${entry.profile_id}`}</p></div>
          </Link>
          <div className="px-4 pb-4"><Button variant="ghost" onClick={() => removeItem(entry.id)} loading={remove.isPending}><Trash2 className="h-4 w-4" /> Remove</Button></div>
        </Card>)}
      </section>}
    </div>
  );
}
