"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Card, ErrorNote, Field, Input, Select, Spinner, Textarea, Badge } from "@/components/ui";
import { useToast } from "@/components/providers";
import { useBrands, useCategories, useDeleteProduct, useMe, useMyProducts, useSaveProduct } from "@/lib/hooks";
import type { Product, ProductInput, ProductUpdate } from "@/lib/types";

export default function MyProductsPage() {
  const brands = useBrands();
  const categories = useCategories();
  const products = useMyProducts();
  const me = useMe();
  const [editing, setEditing] = useState<Product | null>(null);
  const create = useSaveProduct(editing?.id);
  const remove = useDeleteProduct();
  const toast = useToast();
  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sizes, setSizes] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const variants = sizes.split(",").map((size, index) => ({ size_label: size.trim(), is_available: true, sort_order: index })).filter((variant) => variant.size_label);
    const data: ProductInput | ProductUpdate = editing
      ? {
          name: name.trim(),
          description: description.trim() || null,
          product_url: productUrl.trim() || null,
          image_url: imageUrl.trim() || null,
          variants,
        }
      : {
          name: name.trim(),
          brand_id: Number(brandId),
          category_id: Number(categoryId),
          description: description.trim() || null,
          product_url: productUrl.trim() || null,
          image_url: imageUrl.trim() || null,
          variants,
        };
    try {
      const created = await create.mutateAsync(data);
      toast(editing
        ? created.status === "pending_review" ? "Product updated and returned for review." : "Product updated."
        : created.status === "published" ? "Product published." : "Product submitted for review.");
      setEditing(null);
      setName("");
      setBrandId("");
      setCategoryId("");
      setDescription("");
      setProductUrl("");
      setImageUrl("");
      setSizes("");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not submit the product.", "error");
    }
  }

  async function deleteProduct(id: number) {
    try {
      await remove.mutateAsync(id);
      toast("Product deleted.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete the product.", "error");
    }
  }

  function startEditing(product: Product) {
    setEditing(product);
    setName(product.name);
    setDescription(product.description ?? "");
    setProductUrl(product.product_url ?? "");
    setImageUrl(product.image_url ?? "");
    setSizes(product.variants.map((variant) => variant.size_label).join(", "));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <header><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Your catalogue</p><h1 className="mt-1 font-display text-3xl font-semibold">My products</h1><p className="mt-2 text-sm text-slate-500">User submissions go to review. Merchant products publish immediately. Add at least one size variant.</p></header>
      <Card className="p-5">
        <ErrorNote error={brands.error ?? categories.error ?? me.error} />
        <h2 className="font-display text-xl font-semibold">{editing ? "Edit product" : "Submit a product"}</h2>
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Product name"><Input required maxLength={200} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          {!editing && <Field label="Brand"><Select required value={brandId} onChange={(e) => setBrandId(e.target.value)}><option value="">Choose brand</option>{brands.data?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>}
          {!editing && <Field label="Category"><Select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}><option value="">Choose category</option>{categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>}
          <Field label="Available sizes" hint="Comma-separated, e.g. XS, S, M, L"><Input required value={sizes} onChange={(e) => setSizes(e.target.value)} /></Field>
          <Field label="Product page URL (optional)"><Input type="url" value={productUrl} onChange={(e) => setProductUrl(e.target.value)} /></Field>
          <Field label="Image URL (optional)"><Input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} /></Field>
          <div className="sm:col-span-2"><Field label="Description"><Textarea maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} /></Field></div>
          <div className="sm:col-span-2"><ErrorNote error={create.error} /><div className="flex flex-wrap gap-2"><Button type="submit" loading={create.isPending} disabled={!editing && (!brands.data?.length || !categories.data?.length)}>{editing ? "Save changes" : "Submit product"}</Button>{editing && <Button type="button" variant="secondary" onClick={() => { setEditing(null); setName(""); setDescription(""); setProductUrl(""); setImageUrl(""); setSizes(""); }}>Cancel edit</Button>}</div></div>
        </form>
      </Card>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">Submitted products</h2>
        {products.isLoading && <Spinner label="Loading your products" />}
        <ErrorNote error={products.error} />
        {products.data?.map((product) => <Card key={product.id} className="flex flex-wrap items-start justify-between gap-4 p-4">
          <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{product.name}</h3><Badge tone={product.status === "published" ? "good" : product.status === "rejected" ? "bad" : "warn"}>{product.status.replace("_", " ")}</Badge></div><p className="mt-1 text-xs text-slate-500">{product.brand.name} · {product.category.name} · {product.variants.map((v) => v.size_label).join(", ")}</p>{product.review_note && <p className="mt-2 text-sm text-red-700">Review note: {product.review_note}</p>}</div>
          <div className="flex gap-2">
            {me.data?.role === "merchant" && product.status === "published" && <Link href={`/my-products/${product.id}/fit-summary`}><Button variant="secondary">Fit outcomes</Button></Link>}
            {(product.status !== "published" || me.data?.role === "merchant") && <Button variant="secondary" onClick={() => startEditing(product)}>Edit</Button>}
            {(product.status !== "published" || me.data?.role === "merchant") && <Button variant="ghost" onClick={() => deleteProduct(product.id)} loading={remove.isPending}>Delete</Button>}
          </div>
        </Card>)}
      </section>
    </div>
  );
}
