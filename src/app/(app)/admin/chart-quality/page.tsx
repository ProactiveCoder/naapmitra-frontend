"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  ErrorNote,
  Field,
  PageHeader,
  Select,
  Spinner,
} from "@/components/ui";
import {
  useAdminChartQuality,
  useBrands,
  useCategories,
} from "@/lib/hooks";
import type { FitVersionEvidence } from "@/lib/types";

const PAGE_SIZE = 25;

function sum(
  evidence: FitVersionEvidence[],
  selectValue: (item: FitVersionEvidence) => number,
): number {
  return evidence.reduce((total, item) => total + selectValue(item), 0);
}

function percentage(value: number, total: number): string {
  return total ? `${((value * 100) / total).toFixed(1)}%` : "—";
}

function EvidenceBySource({ evidence }: { evidence: FitVersionEvidence[] }) {
  return (
    <details className="mt-3 border-t border-slate-100 pt-3">
      <summary className="cursor-pointer text-xs font-semibold text-slate-600">
        Evidence by source
      </summary>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {evidence.map((source) => (
          <div
            key={source.evidence_source}
            className="rounded-lg bg-[#f7f5f0] p-3 text-xs text-slate-600"
          >
            <p className="font-semibold">
              {source.evidence_source === "admin_verified_purchase"
                ? "Admin-reviewed purchase reference"
                : "Self-reported"}
            </p>
            <p className="mt-1">
              {source.feedback_count} fit responses ·{" "}
              {source.reported_outcome_count} outcome reports
            </p>
            <p className="mt-1">
              Kept {source.kept_report_count} · Returned{" "}
              {source.returned_report_count} · Exchanged{" "}
              {source.exchanged_report_count}
            </p>
            <p className="mt-1">
              About-right fit:{" "}
              {percentage(source.about_right_count, source.feedback_count)}
            </p>
          </div>
        ))}
      </div>
    </details>
  );
}

export default function AdminChartQualityPage() {
  const [brandFilter, setBrandFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "verified">("all");
  const [offset, setOffset] = useState(0);
  const quality = useAdminChartQuality({
    brand_id: brandFilter ? Number(brandFilter) : undefined,
    category_id: categoryFilter ? Number(categoryFilter) : undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
    limit: PAGE_SIZE,
    offset,
  });
  const brands = useBrands({ includeInactive: true });
  const categories = useCategories();
  const revisions = quality.data?.chart_revisions ?? [];

  function resetPage() {
    setOffset(0);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Size-chart quality"
        description="Review customer fit feedback and reported purchase outcomes by chart revision, recommendation version, and recommended size."
        actions={
          <Link href="/admin/size-charts">
            <Button variant="secondary">Manage size charts</Button>
          </Link>
        }
      />

      <Card className="p-4 text-sm text-slate-600">
        This is evidence for human review only; it does not edit or verify charts
        automatically. Purchase-reference review does not verify a customer’s
        fit rating. Consider the sample counts before comparing percentages.
      </Card>

      <Card className="grid gap-3 p-4 sm:grid-cols-3">
        <Field label="Brand">
          <Select
            value={brandFilter}
            onChange={(event) => {
              setBrandFilter(event.target.value);
              resetPage();
            }}
          >
            <option value="">All brands</option>
            {brands.data?.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Category">
          <Select
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              resetPage();
            }}
          >
            <option value="">All categories</option>
            {categories.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Chart status">
          <Select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as "all" | "draft" | "verified");
              resetPage();
            }}
          >
            <option value="all">All statuses</option>
            <option value="verified">Verified</option>
            <option value="draft">Draft</option>
          </Select>
        </Field>
      </Card>

      <ErrorNote error={quality.error ?? brands.error ?? categories.error} />
      {quality.isLoading && <Spinner label="Loading chart evidence" />}

      {quality.data && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="p-4">
              <p className="text-xs font-medium text-slate-500">Charts matching filters</p>
              <p className="mt-1 font-display text-2xl font-semibold">
                {quality.data.total_chart_count}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-slate-500">Revision / engine groups shown</p>
              <p className="mt-1 font-display text-2xl font-semibold">{revisions.length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs font-medium text-slate-500">Unattributed fit feedback</p>
              <p className="mt-1 font-display text-2xl font-semibold">
                {quality.data.unattributed_feedback_count}
              </p>
            </Card>
          </div>

          {Boolean(quality.data.review_items?.length) && (
            <Card className="border-danger/30 bg-danger-wash/40 p-5">
              <h2 className="font-display text-lg font-bold text-danger">
                Review items (≥ 3 distinct users reporting the same complaint)
              </h2>
              <p className="mt-1 text-xs text-ink-soft">
                Computed for human review only. Size charts and ease rules are never changed automatically. No free-text notes, names, or body measurements are shown.
              </p>
              <ul className="mt-3 divide-y divide-danger/15 rounded-lg border border-danger/20 bg-white">
                {quality.data.review_items!.map((item, idx) => (
                  <li key={`${item.chart_id}-${item.chart_revision}-${item.size_label}-${item.evidence_source}-${item.complaint_type}-${idx}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-ink">
                        {item.brand_name} · {item.category_name} · v{item.chart_revision} · Size {item.size_label}
                      </p>
                      <p className="text-xs text-ink-soft">
                        {item.message} · n={item.total_responses_n}
                        {item.is_small_sample ? " · Small sample" : ""}
                      </p>
                    </div>
                    <Link href={`/admin/size-charts/${item.chart_id}`}>
                      <Button variant="secondary">Review chart</Button>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {Boolean(quality.data.brand_accuracy?.length) && (
            <Card className="overflow-hidden">
              <div className="border-b border-paper-line p-4 sm:p-5">
                <h2 className="font-display text-lg font-bold text-ink">Accuracy by brand &amp; chart version</h2>
                <p className="mt-0.5 text-xs text-ink-mute">
                  Product feedback and garment-match feedback are kept strictly separate. Old versions never count against newer versions.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="bg-paper text-xs text-ink-soft">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Brand</th>
                      <th className="px-4 py-2.5 font-medium">Version</th>
                      <th className="px-4 py-2.5 font-medium">Product Right % (n)</th>
                      <th className="px-4 py-2.5 font-medium">Garment-match Right % (n)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-line">
                    {quality.data.brand_accuracy!.map((row) => (
                      <tr key={`${row.brand_id}-${row.chart_revision ?? "unknown"}`}>
                        <td className="px-4 py-3 font-semibold text-ink">{row.brand_name}</td>
                        <td className="px-4 py-3 tabular-nums text-ink-soft">{row.chart_revision ? `v${row.chart_revision}` : "Unknown"}</td>
                        <td className="px-4 py-3 tabular-nums">
                          {row.product_n > 0 ? (
                            <span>
                              <strong>{row.product_right_percentage?.toFixed(1)}%</strong> · n={row.product_n}
                              {row.product_is_small_sample && <span className="ml-2"><Badge tone="warn">Small sample</Badge></span>}
                            </span>
                          ) : <span className="text-ink-mute">— (n=0)</span>}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {row.garment_match_n > 0 ? (
                            <span>
                              <strong>{row.garment_match_right_percentage?.toFixed(1)}%</strong> · n={row.garment_match_n}
                              {row.garment_match_is_small_sample && <span className="ml-2"><Badge tone="warn">Small sample</Badge></span>}
                            </span>
                          ) : <span className="text-ink-mute">— (n=0)</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {revisions.length === 0 && (
            <Card className="p-6 text-center text-sm text-slate-500">
              No size charts match these filters.
            </Card>
          )}

          <section className="space-y-4">
            {revisions.map((revision, index) => (
              <Card
                key={`${revision.chart_id}-${revision.chart_revision}-${revision.engine_version ?? "none"}-${index}`}
                className="overflow-hidden"
              >
                <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {revision.brand_name} · {revision.category_name}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {revision.gender} · {revision.fit_label} fit · chart #{revision.chart_id}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Revision {revision.chart_revision ?? "unknown"} · current revision{" "}
                      {revision.current_revision} · engine{" "}
                      {revision.engine_version ?? "no recommendation events"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={revision.chart_status === "verified" ? "good" : "warn"}>
                      {revision.chart_status}
                    </Badge>
                    <Badge tone={revision.is_current_revision ? "neutral" : "warn"}>
                      {revision.is_current_revision ? "Current revision" : "Historical"}
                    </Badge>
                    <Link href={`/admin/size-charts/${revision.chart_id}`}>
                      <Button variant="secondary">Review chart</Button>
                    </Link>
                  </div>
                </header>

                <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 sm:p-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Recommendation events</p>
                    <p className="mt-1 text-lg font-semibold">
                      {revision.recommendation_event_count}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Linked fit responses</p>
                    <p className="mt-1 text-lg font-semibold">{revision.feedback_count}</p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-[900px] w-full text-left text-sm">
                    <thead className="bg-[#faf9f6] text-xs text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Recommended size</th>
                        <th className="px-4 py-3">Events</th>
                        <th className="px-4 py-3">Feedback</th>
                        <th className="px-4 py-3">Too small</th>
                        <th className="px-4 py-3">About right</th>
                        <th className="px-4 py-3">Too large</th>
                        <th className="px-4 py-3">Kept reports</th>
                        <th className="px-4 py-3">Returned reports</th>
                        <th className="px-4 py-3">Exchanged reports</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {revision.size_insights.map((size) => {
                        const evidence = size.evidence_breakdown;
                        const feedbackCount = sum(evidence, (item) => item.feedback_count);
                        const tooSmall = sum(evidence, (item) => item.too_small_count);
                        const aboutRight = sum(evidence, (item) => item.about_right_count);
                        const tooLarge = sum(evidence, (item) => item.too_large_count);
                        return (
                          <tr key={size.size_label}>
                            <th className="px-4 py-3 font-semibold">{size.size_label}</th>
                            <td className="px-4 py-3">{size.recommendation_count}</td>
                            <td className="px-4 py-3">{feedbackCount}</td>
                            <td className="px-4 py-3">{tooSmall}</td>
                            <td className="px-4 py-3">
                              {aboutRight} ({percentage(aboutRight, feedbackCount)})
                            </td>
                            <td className="px-4 py-3">{tooLarge}</td>
                            <td className="px-4 py-3">
                              {sum(evidence, (item) => item.kept_report_count)}
                            </td>
                            <td className="px-4 py-3">
                              {sum(evidence, (item) => item.returned_report_count)}
                            </td>
                            <td className="px-4 py-3">
                              {sum(evidence, (item) => item.exchanged_report_count)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-2 p-4 sm:p-5">
                  {revision.size_insights.map((size) => (
                    <div key={size.size_label}>
                      <p className="text-sm font-semibold">Size {size.size_label}</p>
                      <EvidenceBySource evidence={size.evidence_breakdown} />
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </section>

          <div className="flex items-center justify-between">
            <Button
              variant="secondary"
              disabled={offset === 0 || quality.isFetching}
              onClick={() => setOffset((value) => Math.max(0, value - PAGE_SIZE))}
            >
              Previous charts
            </Button>
            <p className="text-xs text-slate-500">
              {quality.data.total_chart_count
                ? `Charts ${offset + 1}–${Math.min(offset + PAGE_SIZE, quality.data.total_chart_count)} of ${quality.data.total_chart_count}`
                : "No charts"}
            </p>
            <Button
              variant="secondary"
              disabled={
                offset + PAGE_SIZE >= quality.data.total_chart_count ||
                quality.isFetching
              }
              onClick={() => setOffset((value) => value + PAGE_SIZE)}
            >
              Next charts
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
