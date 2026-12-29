"use client";

import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Badge, Card, EmptyState, ErrorNote, Input, Select, Spinner } from "@/components/ui";
import { useBrands, useCategories, useProducts } from "@/lib/hooks";

export default function ProductsPage() {
  const [q, setQ] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const brands = useBrands();
  const categories = useCategories();
  const products = useProducts({
    q: q.trim() || undefined,
    brand_id: brandId ? Number(brandId) : undefined,
    category_id: categoryId ? Number(categoryId) : undefined,
  });

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Discover</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-slate-900">Find your next fit</h1>
        <p className="mt-2 text-sm text-slate-500">Browse published products and compare your measurements with verified size charts.</p>
      </header>

      <Card className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_200px_200px]">
        <label className="relative">
          <span className="sr-only">Search products</span>
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input className="pl-9" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <Select aria-label="Filter by brand" value={brandId} onChange={(e) => setBrandId(e.target.value)}>
          <option value="">All brands</option>
          {brands.data?.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
        </Select>
        <Select aria-label="Filter by category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All categories</option>
          {categories.data?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </Select>
      </Card>

      <ErrorNote error={products.error ?? brands.error ?? categories.error} />
      {products.isLoading && <Spinner label="Loading products" />}
      {products.data?.length === 0 && <EmptyState title="No products found" body="Try another search or filter. Published products appear here." />}
      {products.data && products.data.length > 0 && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.data.map((product) => (
            <Link key={product.id} href={`/products/${product.id}`} className="group">
              <Card className="h-full overflow-hidden transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg">
                <div className="aspect-[4/3] bg-[#f0eee8]">
                  {product.image_url
                    ? <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                    : <div className="grid h-full place-items-center text-slate-400"><ShoppingBag className="h-10 w-10" /></div>}
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-500">{product.brand.name} · {product.category.name}</p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 group-hover:text-amber-800">{product.name}</h2>
                  <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-500">{product.description || "Open to see available sizes and get a personalized recommendation."}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {product.variants.filter((v) => v.is_available).slice(0, 5).map((variant) => <Badge key={variant.id}>{variant.size_label}</Badge>)}
                    {product.variants.every((v) => !v.is_available) && <Badge tone="bad">No sizes available</Badge>}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
