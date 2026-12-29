"use client";

import { useState } from "react";
import { Button, Card, EmptyState, ErrorNote, Spinner, Textarea, Badge } from "@/components/ui";
import { useToast } from "@/components/providers";
import { useProducts, useReviewProduct } from "@/lib/hooks";

export default function ProductReviewPage() {
  const products = useProducts({ status: "pending_review" });
  const review = useReviewProduct();
  const toast = useToast();
  const [notes, setNotes] = useState<Record<number, string>>({});

  async function decide(id: number, status: "published" | "rejected") {
    try {
      await review.mutateAsync({ id, status, review_note: status === "rejected" ? notes[id]?.trim() : undefined });
      toast(status === "published" ? "Product published." : "Product rejected and submitter notified.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update product review.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <header><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Admin workspace</p><h1 className="mt-1 font-display text-3xl font-semibold">Product review</h1><p className="mt-2 text-sm text-slate-500">Review customer submissions before they appear in the published catalogue.</p></header>
      <ErrorNote error={products.error} />
      {products.isLoading && <Spinner label="Loading submissions" />}
      {products.data?.length === 0 && <EmptyState title="No products waiting for review" body="Pending submissions will appear here." />}
      <section className="space-y-4">
        {products.data?.map((product) => <Card key={product.id} className="grid gap-5 p-5 md:grid-cols-[160px_minmax(0,1fr)]">
          <div className="aspect-square overflow-hidden rounded-xl bg-[#f0eee8]">{product.image_url ? <img src={product.image_url} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-xs text-slate-400">No image</div>}</div>
          <div>
            <div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-xl font-semibold">{product.name}</h2><Badge tone="warn">Pending review</Badge></div>
            <p className="mt-1 text-sm text-slate-500">{product.brand.name} · {product.category.name} · submitted by user #{product.owner_user_id ?? "—"}</p>
            <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{product.description || "No description provided."}</p>
            <p className="mt-3 text-xs text-slate-500">Variants: {product.variants.map((v) => `${v.size_label}${v.is_available ? "" : " (unavailable)"}`).join(", ")}</p>
            {product.product_url && <a className="mt-2 inline-block text-sm font-medium text-amber-800 underline" href={product.product_url} target="_blank" rel="noreferrer">Open product page</a>}
            <div className="mt-4 space-y-3"><Textarea aria-label={`Review note for ${product.name}`} maxLength={1000} placeholder="Required only when rejecting" value={notes[product.id] ?? ""} onChange={(e) => setNotes((current) => ({ ...current, [product.id]: e.target.value }))} /><div className="flex flex-wrap gap-2"><Button onClick={() => decide(product.id, "published")} loading={review.isPending}>Publish</Button><Button variant="danger" disabled={!notes[product.id]?.trim()} onClick={() => decide(product.id, "rejected")} loading={review.isPending}>Reject with note</Button></div></div>
          </div>
        </Card>)}
      </section>
    </div>
  );
}
