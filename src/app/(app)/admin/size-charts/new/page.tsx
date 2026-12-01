"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ChartRowsEditor, draftToRows, emptyRow, type DraftRow } from "@/components/chart-rows-editor";
import { useToast } from "@/components/providers";
import { Button, Card, ErrorNote, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/ui";
import { useBrands, useCategories, useCreateChart } from "@/lib/hooks";
import { ALLOWED_DIMENSIONS } from "@/lib/measurements";
import type { ChartGender, ChartSource, Dimension } from "@/lib/types";

export default function NewSizeChartPage() {
  const router = useRouter();
  const toast = useToast();
  const brands = useBrands({ includeInactive: true });
  const categories = useCategories();
  const create = useCreateChart();

  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [gender, setGender] = useState<ChartGender>("male");
  const [fit, setFit] = useState("regular");
  const [source, setSource] = useState<ChartSource>("manual");
  const [notes, setNotes] = useState("");
  const [dims, setDims] = useState<Dimension[]>([]);
  const [rows, setRows] = useState<DraftRow[]>([emptyRow()]);
  const [formError, setFormError] = useState<string | null>(null);

  const category = useMemo(() => categories.data?.find((c) => String(c.id) === categoryId), [categories.data, categoryId]);

  function onCategory(id: string) {
    setCategoryId(id);
    const cat = categories.data?.find((c) => String(c.id) === id);
    setDims([]); // measurements differ per kind, so start clean
    if (cat) setRows([emptyRow()]);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = draftToRows(rows, dims);
    if (!parsed.rows) return setFormError(parsed.error);
    setFormError(null);
    create.mutate(
      {
        brand_id: Number(brandId), category_id: Number(categoryId), gender,
        fit_label: fit.trim().toLowerCase() || "regular",
        notes: notes.trim() || null, source, rows: parsed.rows,
      },
      { onSuccess: (chart) => { toast("Chart saved as a draft"); router.push(`/admin/size-charts/${chart.id}`); } },
    );
  }

  if (brands.isLoading || categories.isLoading) return <Spinner />;

  return (
    <>
      <PageHeader title="New size chart" description="Charts start as drafts. Verify a chart once you’ve checked it against the brand’s own sizing." />
      <form onSubmit={onSubmit} className="space-y-6">
        <Card className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Brand">
            <Select required value={brandId} onChange={(e) => setBrandId(e.target.value)}>
              <option value="" disabled>Choose a brand</option>
              {brands.data?.map((b) => <option key={b.id} value={b.id}>{b.name}{b.is_active ? "" : " (hidden)"}</option>)}
            </Select>
          </Field>
          <Field label="Category">
            <Select required value={categoryId} onChange={(e) => onCategory(e.target.value)}>
              <option value="" disabled>Choose a category</option>
              {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Gender">
            <Select value={gender} onChange={(e) => setGender(e.target.value as ChartGender)}>
              <option value="male">Male</option><option value="female">Female</option><option value="unisex">Unisex</option>
            </Select>
          </Field>
          <Field label="Fit" hint="For example: slim, regular, relaxed">
            <Input required maxLength={30} value={fit} onChange={(e) => setFit(e.target.value)} />
          </Field>
          <Field label="Where did this chart come from?">
            <Select value={source} onChange={(e) => setSource(e.target.value as ChartSource)}>
              <option value="manual">Typed in by hand</option>
              <option value="brand">Copied from the brand</option>
              <option value="ai_extracted">Extracted by AI</option>
            </Select>
          </Field>
          <Field label="Notes" hint="Optional">
            <Textarea maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-display text-lg font-semibold">Sizes</h2>
          {category ? (
            <ChartRowsEditor allowed={ALLOWED_DIMENSIONS[category.kind]} dims={dims} onDims={setDims} rows={rows} onRows={setRows} />
          ) : (
            <p className="text-sm text-ink-soft">Choose a category to see which measurements you can use.</p>
          )}
        </Card>

        {formError && <ErrorNote error={new Error(formError)} />}
        <ErrorNote error={create.error} />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" loading={create.isPending} disabled={!category}>Save as draft</Button>
        </div>
      </form>
    </>
  );
}
