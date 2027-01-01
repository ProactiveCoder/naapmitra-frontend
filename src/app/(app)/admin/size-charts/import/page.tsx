"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button, Card, ErrorNote, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/ui";
import { useToast } from "@/components/providers";
import { ApiError, api } from "@/lib/api";
import { useBrands, useCategories } from "@/lib/hooks";
import type { ChartGender, ChartRowIn, ChartSource, Dimension, MeasurementBasis, SizeChart } from "@/lib/types";

interface PreviewResponse {
  brand_id: number;
  category_id: number;
  gender: ChartGender;
  fit_label: string;
  measurement_basis: MeasurementBasis;
  source: ChartSource;
  source_url: string | null;
  notes: string | null;
  row_count: number;
  dimensions: Dimension[];
  rows: ChartRowIn[];
}
interface CsvFieldError { row: number | null; field: string | null; message: string }

function csvErrors(error: unknown): CsvFieldError[] {
  if (!(error instanceof ApiError) || !error.data || typeof error.data !== "object") return [];
  const detail = (error.data as { detail?: { errors?: unknown } }).detail;
  return Array.isArray(detail?.errors) ? detail.errors as CsvFieldError[] : [];
}

export default function ImportSizeChartPage() {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const brands = useBrands({ includeInactive: true });
  const categories = useCategories();
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [gender, setGender] = useState<ChartGender>("unisex");
  const [fitLabel, setFitLabel] = useState("regular");
  const [measurementBasis, setMeasurementBasis] = useState<MeasurementBasis>("body");
  const [source, setSource] = useState<ChartSource>("manual");
  const [sourceUrl, setSourceUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const preview = useMutation({
    mutationFn: (form: FormData) => api<PreviewResponse>("/size-charts/import/preview", { method: "POST", body: form }),
  });
  const create = useMutation({
    mutationFn: (form: FormData) => api<SizeChart>("/size-charts/import", { method: "POST", body: form }),
    onSuccess: async (chart) => {
      await queryClient.invalidateQueries({ queryKey: ["size-charts"] });
      toast("CSV imported as a draft. Review it before verification.");
      router.push(`/admin/size-charts/${chart.id}`);
    },
  });

  function formData() {
    const form = new FormData();
    form.set("brand_id", brandId);
    form.set("category_id", categoryId);
    form.set("gender", gender);
    form.set("fit_label", fitLabel.trim() || "regular");
    form.set("measurement_basis", measurementBasis);
    form.set("source", source);
    if (sourceUrl.trim()) form.set("source_url", sourceUrl.trim());
    if (notes.trim()) form.set("notes", notes.trim());
    if (file) form.set("file", file);
    return form;
  }

  function clearPreview() {
    preview.reset();
    create.reset();
  }

  function onPreview(e: React.FormEvent) {
    e.preventDefault();
    preview.mutate(formData());
  }

  function onImport() {
    create.mutate(formData());
  }

  if (brands.isLoading || categories.isLoading) return <Spinner />;
  const errors = csvErrors(preview.error);

  return (
    <>
      <PageHeader title="Import a size chart" description="Preview and validate the CSV before creating a draft chart." actions={<Link href="/admin/size-charts" className="text-sm font-semibold text-amber-800 hover:underline">Back to charts</Link>} />
      <form onSubmit={onPreview} className="space-y-5">
        <Card className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Brand"><Select required value={brandId} onChange={(e) => { setBrandId(e.target.value); clearPreview(); }}><option value="">Choose brand</option>{brands.data?.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}{brand.is_active ? "" : " (inactive)"}</option>)}</Select></Field>
          <Field label="Category"><Select required value={categoryId} onChange={(e) => { setCategoryId(e.target.value); clearPreview(); }}><option value="">Choose category</option>{categories.data?.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</Select></Field>
          <Field label="Gender"><Select value={gender} onChange={(e) => { setGender(e.target.value as ChartGender); clearPreview(); }}><option value="male">Male</option><option value="female">Female</option><option value="unisex">Unisex</option></Select></Field>
          <Field label="Fit label"><Input maxLength={30} value={fitLabel} onChange={(e) => { setFitLabel(e.target.value); clearPreview(); }} /></Field>
          <Field label="Measurement basis"><Select value={measurementBasis} onChange={(e) => { setMeasurementBasis(e.target.value as MeasurementBasis); clearPreview(); }}><option value="body">Body measurements</option><option value="garment">Garment measurements (add ease after import)</option></Select></Field>
          <Field label="Source"><Select value={source} onChange={(e) => { setSource(e.target.value as ChartSource); clearPreview(); }}><option value="manual">Manual</option><option value="brand">Brand</option><option value="ai_extracted">AI extracted</option></Select></Field>
          <Field label="Source URL (optional)"><Input type="url" maxLength={2000} placeholder="https://…" value={sourceUrl} onChange={(e) => { setSourceUrl(e.target.value); clearPreview(); }} /></Field>
          <Field label="Notes (optional)"><Textarea maxLength={1000} value={notes} onChange={(e) => { setNotes(e.target.value); clearPreview(); }} /></Field>
          <div className="sm:col-span-2"><Field label="CSV file" hint="UTF-8 CSV, up to 1 MiB and 40 sizes. Requires size_label and matching dimension_min/dimension_max columns."><Input required type="file" accept=".csv,text/csv" onChange={(e) => { setFile(e.target.files?.[0] ?? null); clearPreview(); }} /></Field>{file && <p className="mt-1 text-xs text-slate-500">Selected: {file.name}</p>}</div>
        </Card>
        <ErrorNote error={brands.error ?? categories.error ?? (preview.error && errors.length === 0 ? preview.error : null)} />
        {errors.length > 0 && <div role="alert"><Card className="border-red-200 bg-red-50 p-4">
          <p className="font-semibold text-red-800">CSV needs corrections</p>
          <ul className="mt-2 space-y-1 text-sm text-red-700">{errors.map((error, index) => <li key={`${error.row}-${error.field}-${index}`}>{error.row ? `Row ${error.row}` : "Header"}{error.field ? ` · ${error.field}` : ""}: {error.message}</li>)}</ul>
          <p className="mt-2 text-xs text-red-700">Your selected file is kept so you can correct it and preview again.</p>
        </Card></div>}
        <div className="flex flex-wrap gap-2"><Button type="submit" loading={preview.isPending} disabled={!file}>Preview CSV</Button>{preview.data && <Button type="button" onClick={onImport} loading={create.isPending}>Import draft</Button>}</div>
        <ErrorNote error={create.error} />
      </form>

      {preview.data && <Card className="mt-6 overflow-hidden">
        <div className="border-b border-paper-line p-5"><h2 className="font-display text-xl font-semibold">Validated preview</h2><p className="mt-1 text-sm text-slate-500">{preview.data.row_count} sizes · {preview.data.dimensions.join(", ")} · CSV is valid and can be imported as a draft.</p></div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-[#f7f5f0]"><tr><th className="px-4 py-3">Size</th>{preview.data.dimensions.map((dimension) => <th key={dimension} className="px-4 py-3">{dimension} (cm)</th>)}</tr></thead><tbody>{preview.data.rows.map((row) => <tr key={row.size_label} className="border-t border-paper-line"><td className="px-4 py-3 font-semibold">{row.size_label}</td>{preview.data!.dimensions.map((dimension) => { const range = row.ranges[dimension]; return <td key={dimension} className="px-4 py-3">{range ? `${range.min}–${range.max}` : "—"}</td>; })}</tr>)}</tbody></table></div>
      </Card>}
    </>
  );
}
