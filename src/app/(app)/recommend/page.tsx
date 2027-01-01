"use client";

import clsx from "clsx";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, ChevronDown, ChevronUp, Ruler } from "lucide-react";
import { LiveTape } from "@/components/live-tape";
import { ShirtFitViewer } from "@/components/shirt-fit-viewer";
import { Badge, Button, Card, EmptyState, ErrorNote, Field, Input, Select, Spinner } from "@/components/ui";
import { cap, fitSignalLabel } from "@/lib/format";
import { useBrandMatrix, useCategories, useProfiles, type BrandMatrixParams } from "@/lib/hooks";
import { DIMENSION_LABEL } from "@/lib/measurements";
import { readStoredUnit, writeStoredUnit, type LengthUnit } from "@/lib/measurement-units";
import type { BrandSizeMatrixItem, ChartRecommendation } from "@/lib/types";

function RecommendInner() {
  const search = useSearchParams();
  const profiles = useProfiles();
  const categories = useCategories();

  const [profileId, setProfileId] = useState(search.get("profile") ?? "");
  const [categoryId, setCategoryId] = useState("");
  const [fit, setFit] = useState("");
  const [params, setParams] = useState<BrandMatrixParams | null>(null);
  const [selectedBrandId, setSelectedBrandId] = useState<number | null>(null);
  const [selectedChartId, setSelectedChartId] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [unit, setUnit] = useState<LengthUnit>("cm");
  const [activeDim, setActiveDim] = useState<string>("chest");
  const [whatIfValues, setWhatIfValues] = useState<Record<string, number>>({});

  useEffect(() => {
    setUnit(readStoredUnit());
  }, []);

  // Stateless GET /api/v1/recommend/brand-matrix: switching brands never creates saved recommendation events.
  const matrix = useBrandMatrix(params);

  const effectiveProfile =
    profileId || String(profiles.data?.find((p) => p.is_default)?.id ?? profiles.data?.[0]?.id ?? "");

  // Preselect first top category once loaded (keep empty-until-submitted or auto-run cleanly if profile exists)
  const items = matrix.data?.items ?? [];

  // Keyboard arrow switching across brands on the tailor's table
  useEffect(() => {
    if (items.length < 2) return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const idx = Math.max(0, items.findIndex((i) => i.brand.id === (selectedBrandId ?? items[0].brand.id)));
      const nextIdx = e.key === "ArrowRight" ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
      setSelectedBrandId(items[nextIdx].brand.id);
      setSelectedChartId(null);
      setWhatIfValues({});
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items, selectedBrandId]);

  const activeItem: BrandSizeMatrixItem | null = useMemo(() => {
    if (!items.length) return null;
    return items.find((item) => item.brand.id === selectedBrandId) ?? items[0];
  }, [items, selectedBrandId]);

  const activeResult: ChartRecommendation | null = useMemo(() => {
    if (!activeItem) return null;
    return activeItem.results.find((r) => r.chart_id === selectedChartId) ?? activeItem.results[0];
  }, [activeItem, selectedChartId]);

  const activeDetail = useMemo(() => {
    if (!activeResult || !activeResult.details.length) return null;
    return (
      activeResult.details.find((d) => d.dimension === activeDim) ??
      activeResult.details[0]
    );
  }, [activeResult, activeDim]);

  // Reset what-if preview whenever user switches brand/chart
  function selectBrand(brandId: number) {
    setSelectedBrandId(brandId);
    setSelectedChartId(null);
    setWhatIfValues({});
  }

  function changeUnit(next: LengthUnit) {
    setUnit(next);
    writeStoredUnit(next);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!effectiveProfile || !categoryId) return;
    setWhatIfValues({});
    setSelectedBrandId(null);
    setSelectedChartId(null);
    setParams({
      profile_id: Number(effectiveProfile),
      category_id: Number(categoryId),
      fit_label: fit.trim().toLowerCase() || undefined,
    });
    setFiltersOpen(false);
  }

  if (profiles.isLoading || categories.isLoading) return <Spinner label="Loading tailor's table" />;
  if (profiles.data?.length === 0) {
    return (
      <EmptyState
        title="Create a profile first"
        body="Add a profile with measurements, or use Fits Like My Shirt if you prefer measuring a garment you already own."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/profiles"><Button>Create profile</Button></Link>
            <Link href="/fits-like-my-shirt"><Button variant="secondary">Fits like my shirt</Button></Link>
          </div>
        }
      />
    );
  }

  const selectedProfile = Number(effectiveProfile);
  const currentProfileLabel = profiles.data?.find((p) => p.id === selectedProfile)?.label ?? "Profile";
  const currentCategoryLabel = categories.data?.find((c) => String(c.id) === categoryId)?.name ?? "Choose type";
  const hasFitWarning = activeResult ? activeResult.details.some((d) => d.status !== "within_range") : false;
  const measurementBasis = (activeResult?.details[0]?.measurement_basis ?? "body") as "body" | "garment";

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Compact header bar: keeps size, confidence, and main fit warning ABOVE THE FOLD at 360 px */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line pb-3">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
            {activeResult && activeItem ? `${activeItem.brand.name} · ${currentCategoryLabel}` : "Find my size"}
          </h1>
          <p className="text-xs text-ink-mute">
            {currentProfileLabel}
            {params ? ` · ${cap(matrix.data?.fit_preference ?? "regular")} preference` : " · Pick a garment type to compare brands"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border border-paper-line bg-white p-0.5 text-xs font-bold" role="group" aria-label="Unit">
            {(["cm", "in"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => changeUnit(opt)}
                className={clsx(
                  "rounded px-2 py-1 uppercase",
                  unit === opt ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          {matrix.data && (
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-paper-line bg-white px-2.5 py-1.5 text-xs font-semibold text-brand hover:border-brand"
            >
              Change {filtersOpen ? <ChevronUp className="h-3.5 w-3.5" aria-hidden /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden />}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible selectors */}
      {(filtersOpen || !matrix.data) && (
        <form onSubmit={onSubmit} className="rounded-xl border border-paper-line bg-white p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Who is this for?">
              <Select required value={effectiveProfile} onChange={(e) => setProfileId(e.target.value)}>
                {profiles.data?.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </Select>
            </Field>
            <Field label="What are you buying?">
              <Select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="" disabled>Choose a type</option>
                {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="Fit (optional)">
              <Input list="fits" placeholder="Any fit" value={fit} onChange={(e) => setFit(e.target.value)} />
              <datalist id="fits"><option value="slim" /><option value="regular" /><option value="relaxed" /></datalist>
            </Field>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <Link href="/fits-like-my-shirt" className="text-xs font-semibold text-brand underline underline-offset-2">
              Or compare using a shirt you own →
            </Link>
            <Button type="submit" loading={matrix.isFetching}>
              <Ruler className="h-4 w-4" aria-hidden /> Compare brands
            </Button>
          </div>
        </form>
      )}

      {matrix.isFetching && !matrix.data && <Spinner label="Checking verified size charts" />}
      {matrix.error && <ErrorNote error={matrix.error} />}

      {matrix.data && items.length === 0 && (
        <EmptyState
          title={matrix.data.needed_any_of.length ? "Add measurements first" : "No verified charts for this type yet"}
          body={
            matrix.data.needed_any_of.length
              ? `Add at least one of: ${matrix.data.needed_any_of.map((d) => DIMENSION_LABEL[d] ?? d).join(", ")}.`
              : "We only recommend from verified brand charts. Try another garment type."
          }
          action={
            matrix.data.needed_any_of.length ? (
              <Link href={`/profiles/${selectedProfile}`}><Button>Add measurements</Button></Link>
            ) : undefined
          }
        />
      )}

      {matrix.data && activeItem && activeResult && (
        <section aria-live="polite" className="space-y-4">
          {/* RESULT HERO — visible above the fold at 360 px (size + confidence + main fit warning) */}
          <div className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
            {/* RIGHT COLUMN ON DESKTOP, FIRST ON 360px MOBILE */}
            <div className="space-y-4 lg:order-2">
              <div className="rounded-xl border border-paper-line bg-white p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[.14em] text-ink-mute">
                      Recommended (saved profile) · {cap(activeResult.fit_label)} fit
                    </p>
                    <p key={`${activeItem.brand.id}-${activeResult.chart_id}-${activeResult.recommended_size}`} className="mt-0.5 font-display text-6xl font-bold leading-none tracking-tight text-brand motion-safe:animate-[scaleIn_180ms_ease-out] sm:text-7xl">
                      {activeResult.recommended_size}
                    </p>
                  </div>
                  <div className="shrink-0 whitespace-nowrap text-right">
                    <Badge tone={activeResult.confidence_label === "high" ? "good" : activeResult.confidence_label === "medium" ? "warn" : "bad"}>
                      {fitSignalLabel(activeResult.confidence_label)}
                    </Badge>
                    <p className="mt-1.5 text-[11px] text-ink-mute">
                      v{activeResult.chart_revision} · {measurementBasis === "garment" ? "Garment chart" : "Body chart"}
                    </p>
                  </div>
                </div>

                {/* Main fit warning / verdict right under the size */}
                <div
                  className={clsx(
                    "mt-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm font-medium leading-5",
                    hasFitWarning
                      ? "border-danger/30 bg-danger-wash text-danger"
                      : "border-verified/25 bg-verified-wash text-verified",
                  )}
                >
                  {hasFitWarning ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  ) : (
                    <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  )}
                  <span>{activeResult.summary}</span>
                </div>

                <p className="mt-2.5 text-[11px] leading-4 text-ink-mute">
                  {measurementBasis === "garment"
                    ? "Compared against garment ranges with explicit ease rules. Rule-based match, not a fit probability."
                    : "Body-chart range comparison — not exact garment fit or a fit probability."}
                </p>

                {/* Runner-up */}
                {activeResult.alternatives.length > 0 && (
                  <div className="stitch mt-4 pt-3">
                    <p className="text-[11px] font-bold uppercase tracking-[.12em] text-ink-mute">Runner-up</p>
                    <p className="mt-1 text-sm text-ink">
                      <strong className="font-display text-base">{activeResult.alternatives[0].size}</strong>{" "}
                      — {activeResult.alternatives[0].note}
                    </p>
                  </div>
                )}

                {/* Missing measurements */}
                {activeResult.missing_measurements.length > 0 && (
                  <p className="mt-3 text-xs text-ink-soft">
                    Not compared (missing in profile):{" "}
                    <strong>{activeResult.missing_measurements.map((m) => DIMENSION_LABEL[m] ?? m).join(", ")}</strong>.{" "}
                    <Link href={`/profiles/${selectedProfile}`} className="font-semibold text-brand underline underline-offset-2">
                      Add them
                    </Link>
                  </p>
                )}
              </div>

              {/* Honest feedback limitation note — never fake saving */}
              <div className="rounded-xl border border-paper-line bg-white px-4 py-3 text-xs leading-5 text-ink-soft">
                <p className="font-semibold text-ink">Want to record fit feedback?</p>
                <p className="mt-0.5">
                  Saving feedback is supported on{" "}
                  <Link href="/products" className="font-semibold text-brand underline underline-offset-2">product pages</Link>{" "}
                  and{" "}
                  <Link href="/fits-like-my-shirt" className="font-semibold text-brand underline underline-offset-2">Fits like my shirt</Link>{" "}
                  once you try an item. Brand-only recommendation feedback isn’t in the API yet.
                </p>
              </div>
            </div>

            {/* LEFT COLUMN ON DESKTOP, SECOND ON MOBILE: Brand switcher + ShirtFitViewer + LiveTape */}
            <div className="min-w-0 space-y-4 lg:order-1">
              {/* Brand switcher (uses stateless brand-matrix — zero saved recommendation events) */}
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Compare verified brands">
                {items.map((item) => {
                  const selected = item.brand.id === activeItem.brand.id;
                  const topSize = item.results[0]?.recommended_size ?? "—";
                  return (
                    <button
                      key={item.brand.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => selectBrand(item.brand.id)}
                      className={clsx(
                        "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium motion-safe:transition-colors",
                        selected
                          ? "border-brand bg-brand text-white"
                          : "border-paper-line bg-white text-ink hover:border-brand",
                      )}
                    >
                      <span>{item.brand.name}</span>
                      <span
                        className={clsx(
                          "rounded px-1.5 py-0.5 font-display text-xs font-bold tabular-nums",
                          selected ? "bg-white/20 text-white" : "bg-brand-soft text-brand",
                        )}
                      >
                        {topSize}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Fit variant selector when a brand offers slim/regular/relaxed charts */}
              {activeItem.results.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeItem.results.map((r) => (
                    <button
                      key={r.chart_id}
                      type="button"
                      onClick={() => { setSelectedChartId(r.chart_id); setWhatIfValues({}); }}
                      className={clsx(
                        "rounded border px-2.5 py-1 text-xs font-semibold",
                        r.chart_id === activeResult.chart_id
                          ? "border-ink bg-ink text-white"
                          : "border-paper-line bg-white text-ink-soft hover:border-ink",
                      )}
                    >
                      {cap(r.fit_label)} · {r.recommended_size}
                    </button>
                  ))}
                </div>
              )}

              {/* 3D / 2D Shirt Fit View (3D lazy-loaded only on this screen, automatic 2D fallback) */}
              <ShirtFitViewer
                details={activeResult.details}
                measurementBasis={measurementBasis}
                activeDimension={activeDetail?.dimension}
                onSelectDimension={(dim) => setActiveDim(dim)}
                sizeLabel={activeResult.recommended_size}
              />

              {/* Dimension pills for the yellow measuring tape */}
              {activeResult.details.length > 1 && (
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose measurement tape">
                  {activeResult.details.map((d) => (
                    <button
                      key={d.dimension}
                      type="button"
                      onClick={() => setActiveDim(d.dimension)}
                      className={clsx(
                        "rounded-full border px-3 py-1 text-xs font-semibold",
                        activeDetail?.dimension === d.dimension
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-paper-line bg-white text-ink-soft hover:border-brand/50",
                      )}
                    >
                      {DIMENSION_LABEL[d.dimension] ?? d.dimension}
                    </button>
                  ))}
                </div>
              )}

              {/* Interactive yellow measuring tape (What-if preview only — never saved, zero second engine) */}
              {activeDetail && (
                <LiveTape
                  detail={activeDetail}
                  whatIfValueCm={whatIfValues[activeDetail.dimension] ?? activeDetail.your_value_cm}
                  unit={unit}
                  onChange={(nextCm) =>
                    setWhatIfValues((prev) => ({ ...prev, [activeDetail.dimension]: nextCm }))
                  }
                  onReset={() =>
                    setWhatIfValues((prev) => {
                      const next = { ...prev };
                      delete next[activeDetail.dimension];
                      return next;
                    })
                  }
                />
              )}
            </div>
          </div>

          <p className="text-[11px] text-ink-mute">
            Switching brands reuses one stateless comparison (`GET /api/v1/recommend/brand-matrix`) and does not create new saved recommendation records.
          </p>
        </section>
      )}
    </div>
  );
}

export default function RecommendPage() {
  return (
    <Suspense fallback={<Spinner label="Loading tailor's table" />}>
      <RecommendInner />
    </Suspense>
  );
}
