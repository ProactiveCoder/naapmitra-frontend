"use client";

import { BarChart3, FileSpreadsheet, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Badge, Button, Card, EmptyState, ErrorNote, PageHeader, Select, Spinner } from "@/components/ui";
import { cap, fmtDate } from "@/lib/format";
import { useBrands, useCategories, useSizeCharts } from "@/lib/hooks";
import type { ChartGender, ChartStatus } from "@/lib/types";

function ChartList() {
  const router = useRouter();
  const sp = useSearchParams();
  const brandId = sp.get("brand") ?? "";
  const categoryId = sp.get("category") ?? "";
  const gender = sp.get("gender") ?? "";
  const status = sp.get("status") ?? "";

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.replace(`/admin/size-charts?${next.toString()}`);
  };

  const brands = useBrands({ includeInactive: true });
  const categories = useCategories();
  const charts = useSizeCharts({
    brand_id: brandId ? Number(brandId) : undefined,
    category_id: categoryId ? Number(categoryId) : undefined,
    gender: (gender || undefined) as ChartGender | undefined,
    status: (status || undefined) as ChartStatus | undefined,
  });

  return (
    <>
      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        <Select aria-label="Filter by brand" value={brandId} onChange={(e) => setFilter("brand", e.target.value)}>
          <option value="">All brands</option>
          {brands.data?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
        <Select aria-label="Filter by category" value={categoryId} onChange={(e) => setFilter("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select aria-label="Filter by gender" value={gender} onChange={(e) => setFilter("gender", e.target.value)}>
          <option value="">Any gender</option>
          <option value="male">Male</option><option value="female">Female</option><option value="unisex">Unisex</option>
        </Select>
        <Select aria-label="Filter by status" value={status} onChange={(e) => setFilter("status", e.target.value)}>
          <option value="">Any status</option>
          <option value="draft">Draft</option><option value="verified">Verified</option>
        </Select>
      </div>

      {charts.isLoading && <Spinner />}
      <ErrorNote error={charts.error} />
      {charts.data?.length === 0 && (
        <EmptyState
          title="No size charts match"
          body="Change the filters, import a CSV, or add a new chart."
          action={<Link href="/admin/size-charts/new"><Button>Add size chart</Button></Link>}
        />
      )}

      {charts.data && charts.data.length > 0 && (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-paper text-left text-xs text-ink-soft">
              <tr>
                <th className="px-4 py-2.5 font-medium">Chart</th>
                <th className="px-4 py-2.5 font-medium">Basis</th>
                <th className="px-4 py-2.5 font-medium">Source</th>
                <th className="px-4 py-2.5 font-medium">Version</th>
                <th className="px-4 py-2.5 font-medium">Sizes</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-line">
              {charts.data.map((c) => (
                <tr key={c.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3">
                    <Link href={`/admin/size-charts/${c.id}`} className="font-semibold text-brand underline-offset-2 hover:underline">
                      {c.brand.name} · {c.category.name}
                    </Link>
                    <p className="text-xs text-ink-mute">{cap(c.gender)} · {cap(c.fit_label)} fit</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={c.measurement_basis === "garment" ? "warn" : "neutral"}>
                      {c.measurement_basis === "garment" ? "Garment" : "Body"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{cap(c.source)}</td>
                  <td className="px-4 py-3 tabular-nums text-ink-soft">
                    v{c.revision}
                    {c.has_unpublished_changes && c.draft_revision && (
                      <span className="ml-1.5 text-xs font-medium text-brand">→ draft v{c.draft_revision}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-ink-soft">{c.rows.map((r) => r.size_label).join(", ")}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={c.status === "verified" ? "good" : "warn"}>{cap(c.status)}</Badge>
                      {c.has_unpublished_changes && <Badge tone="warn">Draft pending</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{fmtDate(c.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}

export default function SizeChartsPage() {
  return (
    <>
      <PageHeader
        title="Size Chart Manager"
        description="Manage body & garment charts, ease rules, source provenance, versions, testing, and rollback. Verified charts stay live while drafts are reviewed."
        actions={
          <>
            <Link href="/admin/chart-quality"><Button variant="secondary"><BarChart3 className="h-4 w-4" aria-hidden /> Chart quality</Button></Link>
            <Link href="/admin/size-charts/import"><Button variant="secondary"><FileSpreadsheet className="h-4 w-4" aria-hidden /> Import CSV</Button></Link>
            <Link href="/admin/size-charts/new"><Button><Plus className="h-4 w-4" aria-hidden /> Add size chart</Button></Link>
          </>
        }
      />
      <Suspense fallback={<Spinner />}><ChartList /></Suspense>
    </>
  );
}
