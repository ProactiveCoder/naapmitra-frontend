"use client";

import clsx from "clsx";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { RangeBar } from "@/components/range-bar";
import { Badge, Button, Card, EmptyState, ErrorNote, Field, Input, PageHeader, Select, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { cap, fitSignalLabel } from "@/lib/format";
import { DIMENSION_LABEL } from "@/lib/measurements";
import {
  useBrandMatrix,
  useBrands,
  useCategories,
  useProfiles,
  useRecommendation,
  type BrandMatrixParams,
  type RecommendParams,
} from "@/lib/hooks";
import type { ChartRecommendation } from "@/lib/types";

function RecommendInner() {
  const search = useSearchParams();
  const profiles = useProfiles();
  const brands = useBrands();
  const categories = useCategories();

  const [mode, setMode] = useState<"matrix" | "single">("matrix");
  const [profileId, setProfileId] = useState(search.get("profile") ?? "");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [fit, setFit] = useState("");
  const [singleParams, setSingleParams] = useState<RecommendParams | null>(null);
  const [matrixParams, setMatrixParams] = useState<BrandMatrixParams | null>(null);

  const singleResult = useRecommendation(singleParams);
  const matrixResult = useBrandMatrix(matrixParams);

  const effectiveProfile =
    profileId || String(profiles.data?.find((p) => p.is_default)?.id ?? profiles.data?.[0]?.id ?? "");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fitVal = fit.trim().toLowerCase() || undefined;
    if (mode === "matrix") {
      setMatrixParams({
        profile_id: Number(effectiveProfile),
        category_id: Number(categoryId),
        fit_label: fitVal,
      });
    } else {
      setSingleParams({
        profile_id: Number(effectiveProfile),
        brand_id: Number(brandId),
        category_id: Number(categoryId),
        fit_label: fitVal,
      });
    }
  }

  if (profiles.isLoading || brands.isLoading || categories.isLoading) return <Spinner />;
  if (profiles.data?.length === 0) {
    return (
      <EmptyState
        title="Add a profile first"
        body="Recommendations are based on a profile’s saved measurements."
        action={<Link href="/profiles"><Button>Go to profiles</Button></Link>}
      />
    );
  }

  const selectedProfile = Number(effectiveProfile);

  return (
    <>
      <div className="mb-5 inline-flex rounded-xl border border-paper-line bg-white p-1" role="tablist" aria-label="Recommendation mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "matrix"}
          onClick={() => setMode("matrix")}
          className={clsx(
            "rounded-lg px-4 py-2 text-sm font-semibold transition",
            mode === "matrix" ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
          )}
        >
          Compare all brands
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "single"}
          onClick={() => setMode("single")}
          className={clsx(
            "rounded-lg px-4 py-2 text-sm font-semibold transition",
            mode === "single" ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
          )}
        >
          Single brand ruler
        </button>
      </div>

      <form onSubmit={onSubmit} className="mb-8 rounded-card border border-paper-line bg-white p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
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
          {mode === "single" && (
            <Field label="Brand">
              <Select required value={brandId} onChange={(e) => setBrandId(e.target.value)}>
                <option value="" disabled>Choose a brand</option>
                {brands.data?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </Select>
            </Field>
          )}
          <Field label="Fit (optional)" hint="Leave empty to see every fit offered">
            <Input list="fits" placeholder="slim, regular…" value={fit} onChange={(e) => setFit(e.target.value)} />
            <datalist id="fits"><option value="slim" /><option value="regular" /><option value="relaxed" /></datalist>
          </Field>
        </div>
        <div className="mt-4 flex justify-end">
          <Button type="submit" loading={mode === "matrix" ? matrixResult.isFetching : singleResult.isFetching}>
            {mode === "matrix" ? "Translate across brands" : "Show my size"}
          </Button>
        </div>
      </form>

      {mode === "matrix" && (
        <>
          {matrixResult.isFetching && !matrixResult.data && <Spinner label="Translating your profile across brands" />}
          {matrixResult.error && <ErrorNote error={matrixResult.error} />}
          {matrixResult.data && matrixResult.data.items.length === 0 && (
            <EmptyState
              title={matrixResult.data.needed_any_of.length ? "Add measurements to compare brands" : "No verified charts for this category yet"}
              body={
                matrixResult.data.needed_any_of.length
                  ? `Add at least one of: ${matrixResult.data.needed_any_of.map((d) => DIMENSION_LABEL[d] ?? d).join(", ")}.`
                  : "Verified brand charts will appear here as soon as they are published."
              }
              action={
                matrixResult.data.needed_any_of.length ? (
                  <Link href={`/profiles/${selectedProfile}`}><Button>Add measurements</Button></Link>
                ) : undefined
              }
            />
          )}
          {matrixResult.data && matrixResult.data.items.length > 0 && (
            <section aria-live="polite" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-semibold">
                    Your {matrixResult.data.category.name} size across {matrixResult.data.items.length} brands
                  </h2>
                  <p className="text-xs text-ink-mute">
                    Fit preference: {cap(matrixResult.data.fit_preference)} · Rule-based range comparisons, not fit probabilities.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {matrixResult.data.items.map((item) => (
                  <Card key={item.brand.id} className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-paper-line bg-paper px-4 py-3">
                      <p className="font-display text-base font-bold text-ink">{item.brand.name}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setBrandId(String(item.brand.id));
                          setMode("single");
                          setSingleParams({
                            profile_id: selectedProfile,
                            brand_id: item.brand.id,
                            category_id: matrixResult.data.category.id,
                            fit_label: fit.trim().toLowerCase() || undefined,
                          });
                        }}
                        className="text-xs font-semibold text-brand hover:underline"
                      >
                        View ruler →
                      </button>
                    </div>
                    <div className="divide-y divide-paper-line">
                      {item.results.map((r) => {
                        const tone = r.confidence_label === "high" ? "good" : r.confidence_label === "medium" ? "warn" : "bad";
                        return (
                          <div key={r.chart_id} className="flex items-center justify-between gap-3 p-4">
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-ink-mute">{cap(r.fit_label)} fit · {cap(r.gender)}</p>
                              <div className="mt-1"><Badge tone={tone}>{fitSignalLabel(r.confidence_label)}</Badge></div>
                              {r.alternatives.length > 0 && (
                                <p className="mt-1.5 text-xs text-ink-soft">Alt: {r.alternatives[0].size}</p>
                              )}
                            </div>
                            <span className="grid min-w-[56px] place-items-center rounded-xl bg-brand px-3 py-2 font-display text-2xl font-bold text-tape">
                              {r.recommended_size}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {mode === "single" && (
        <>
          {singleResult.isFetching && !singleResult.data && <Spinner label="Checking size charts" />}
          {singleResult.error && <NoResult error={singleResult.error} profileId={selectedProfile} />}
          {singleResult.data && (
            <section aria-live="polite" className="space-y-5">
              <h2 className="font-display text-xl font-semibold">
                {singleResult.data.brand.name} · {singleResult.data.category.name}
              </h2>
              {singleResult.data.results.map((r) => (
                <ResultCard key={r.chart_id} r={r} profileId={selectedProfile} />
              ))}
            </section>
          )}
        </>
      )}
    </>
  );
}

function NoResult({ error, profileId }: { error: unknown; profileId: number }) {
  if (error instanceof ApiError && error.status === 422) {
    const needed = ((error.data as { detail?: { needed_any_of?: string[] } })?.detail?.needed_any_of) ?? [];
    return (
      <Card className="p-5">
        <p className="font-semibold">We need a few measurements first</p>
        <p className="mt-1 text-sm text-ink-soft">
          Add at least one of: {needed.map((n) => DIMENSION_LABEL[n] ?? n).join(", ")}.
        </p>
        <Link href={`/profiles/${profileId}`} className="mt-3 inline-block"><Button>Add measurements</Button></Link>
      </Card>
    );
  }
  if (error instanceof ApiError && error.status === 404) {
    return (
      <EmptyState
        title="No size chart for this combination yet"
        body="We only recommend from verified charts. Try another brand or type, or check back soon."
      />
    );
  }
  return <ErrorNote error={error} />;
}

function ResultCard({ r, profileId }: { r: ChartRecommendation; profileId: number }) {
  const tone = r.confidence_label === "high" ? "good" : r.confidence_label === "medium" ? "warn" : "bad";
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-brand p-5 text-white">
        <div>
          <p className="text-sm text-white/75">Your size · {cap(r.fit_label)} fit · {cap(r.gender)} chart</p>
          <p className="font-display text-5xl font-bold text-tape">{r.recommended_size}</p>
        </div>
        <div className="text-right">
          <Badge tone={tone}>{fitSignalLabel(r.confidence_label)}</Badge>
          <p className="mt-1 text-xs text-white/70">Rule-based chart signal</p>
        </div>
      </div>
      <div className="space-y-5 p-5">
        <p className="rounded-md bg-paper px-3 py-2 text-xs text-ink-soft">
          This compares your available measurements with the chart ranges. It is not a probability that the garment will fit.
        </p>
        <p className="text-sm text-ink-soft">{r.summary}</p>
        <div className="grid gap-5 sm:grid-cols-2">
          {r.details.map((d) => <RangeBar key={d.dimension} d={d} />)}
        </div>
        {r.alternatives.length > 0 && (
          <div className="rounded-md bg-tape-wash px-3 py-2 text-sm">
            {r.alternatives.map((a) => (
              <p key={a.size}><span className="font-semibold">{a.size}:</span> {a.note}</p>
            ))}
          </div>
        )}
        {r.missing_measurements.length > 0 && (
          <p className="text-sm text-ink-soft">
            This chart also uses {r.missing_measurements.map((m) => DIMENSION_LABEL[m] ?? m).join(", ").toLowerCase()}.{" "}
            <Link href={`/profiles/${profileId}`} className="font-semibold text-brand underline underline-offset-2">
              Add them for a sharper result
            </Link>
          </p>
        )}
      </div>
    </Card>
  );
}

export default function RecommendPage() {
  return (
    <>
      <PageHeader
        title="Find my size"
        description="Translate one body profile across every verified brand at once, or inspect a single brand’s ruler breakdown."
      />
      <Suspense fallback={<Spinner />}>
        <RecommendInner />
      </Suspense>
    </>
  );
}
