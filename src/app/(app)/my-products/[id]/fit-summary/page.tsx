"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorNote,
  PageHeader,
  Spinner,
} from "@/components/ui";
import { useFitVersionSummary, useProduct } from "@/lib/hooks";
import type { FitVersionEvidence } from "@/lib/types";
import { cap } from "@/lib/format";

function percentage(value: number | null): string {
  return value === null ? "Not enough data" : `${value.toFixed(1)}%`;
}

function EvidenceCard({ evidence }: { evidence: FitVersionEvidence }) {
  const isReviewedPurchase = evidence.evidence_source === "admin_verified_purchase";
  const sampleTotal = evidence.feedback_count || 1;
  const keptUnits = evidence.kept_units ?? 0;
  const returnedUnits = evidence.returned_units ?? 0;
  const exchangedUnits = evidence.exchanged_units ?? 0;
  const outcomeReasonCounts = evidence.outcome_reason_counts ?? {};
  const reasonLabels: Record<string, string> = {
    fit_too_small: "Fit too small",
    fit_too_large: "Fit too large",
    quality_issue: "Quality issue",
    style_preference: "Style preference",
    other: "Other",
  };

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">
            {isReviewedPurchase ? "Admin-reviewed purchase linked" : "Self-reported"}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {evidence.feedback_count} feedback responses
          </p>
        </div>
        <Badge tone={isReviewedPurchase ? "good" : "warn"}>
          {isReviewedPurchase ? "Purchase reviewed" : "Customer reported"}
        </Badge>
      </div>

      <div
        role="img"
        aria-label={`${evidence.too_small_count} too small, ${evidence.about_right_count} about right, ${evidence.too_large_count} too large`}
        className="mt-4 flex h-2 overflow-hidden rounded-full bg-slate-100"
      >
        <span
          className="bg-rose-500"
          style={{ width: `${(evidence.too_small_count * 100) / sampleTotal}%` }}
        />
        <span
          className="bg-emerald-500"
          style={{ width: `${(evidence.about_right_count * 100) / sampleTotal}%` }}
        />
        <span
          className="bg-amber-500"
          style={{ width: `${(evidence.too_large_count * 100) / sampleTotal}%` }}
        />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          ["Too small", evidence.too_small_count],
          ["About right", evidence.about_right_count],
          ["Too large", evidence.too_large_count],
        ].map(([label, count]) => (
          <div key={label} className="rounded-lg bg-[#f7f5f0] px-2 py-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 font-display text-xl font-semibold">{count}</p>
          </div>
        ))}
      </div>

      <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-slate-500">About-right feedback</dt>
          <dd className="mt-1 font-semibold">{percentage(evidence.about_right_percentage)}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Recommended size matched purchase</dt>
          <dd className="mt-1 font-semibold">
            {percentage(evidence.recommended_size_purchase_match_percentage)}
          </dd>
          <dd className="mt-0.5 text-xs text-slate-500">
            {evidence.recommended_size_purchased_count} of{" "}
            {evidence.recommended_size_feedback_count} with a reported recommendation
          </dd>
        </div>
      </dl>

      <section className="border-t border-slate-100 pt-4" aria-label="Customer-reported purchase outcomes">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-sm font-semibold">Reported purchase outcomes</h4>
          <p className="text-xs text-slate-500">
            {evidence.reported_outcome_count ?? 0} purchase reports
          </p>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            ["Kept", evidence.kept_report_count ?? 0, keptUnits],
            ["Returned", evidence.returned_report_count ?? 0, returnedUnits],
            ["Exchanged", evidence.exchanged_report_count ?? 0, exchangedUnits],
          ].map(([label, reports, units]) => (
            <div key={label} className="rounded-lg bg-[#f7f5f0] px-2 py-3">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-1 font-display text-xl font-semibold">{units}</p>
              <p className="text-xs text-slate-500">{reports} reports</p>
            </div>
          ))}
        </div>
        {Object.keys(outcomeReasonCounts).length > 0 && (
          <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            {Object.entries(outcomeReasonCounts).map(([reason, count]) => (
              <div key={reason} className="flex gap-1">
                <dt>{reasonLabels[reason] ?? reason}:</dt>
                <dd>{count}</dd>
              </div>
            ))}
          </dl>
        )}
        {!(evidence.reported_outcome_count ?? 0) && (
          <p className="mt-2 text-xs text-slate-500">No purchase outcomes reported yet.</p>
        )}
      </section>
    </Card>
  );
}

export default function MerchantFitSummaryPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  const validProductId = Number.isSafeInteger(productId) && productId > 0;
  const product = useProduct(productId);
  const summary = useFitVersionSummary(productId);

  if (!validProductId) {
    return <EmptyState title="Invalid product" body="Choose a product from your catalogue." />;
  }
  if (product.isLoading || summary.isLoading) {
    return <Spinner label="Loading fit outcomes" />;
  }
  if (!product.data) {
    return (
      <>
        <ErrorNote error={product.error ?? summary.error} />
        <EmptyState title="Product unavailable" body="You may not have access to this product." />
      </>
    );
  }

  const outcomes = summary.data?.outcomes ?? [];
  const recommendationCount = outcomes.reduce(
    (total, outcome) => total + outcome.recommendation_event_count,
    0,
  );
  const feedbackCount = outcomes.reduce((total, outcome) => total + outcome.feedback_count, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fit outcomes"
        description={`${product.data.name} · ${product.data.brand.name} · ${product.data.category.name}`}
        actions={
          <Link href="/my-products">
            <Button variant="secondary"><ArrowLeft className="h-4 w-4" /> My products</Button>
          </Link>
        }
      />

      <ErrorNote error={summary.error} />

      <Card className="p-4 text-sm text-slate-600 sm:p-5">
        Purchase review only indicates that an admin reviewed the purchase reference.
        Fit ratings remain customer-reported; sample counts are shown so you can judge
        how much evidence each version has. Unattributed feedback has no linked
        recommendation or could not be matched to one chart result. Purchase
        outcomes and reasons are also customer-reported.
      </Card>

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Fit outcome totals">
        {[
          ["Chart-specific recommendations", recommendationCount],
          ["Linked feedback", feedbackCount],
          ["Unattributed feedback", summary.data?.unattributed_feedback_count ?? 0],
        ].map(([label, count]) => (
          <Card key={label} className="p-4">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{count}</p>
          </Card>
        ))}
      </section>

      {summary.isError ? (
        <Card className="p-5">
          <p className="font-semibold">Fit outcomes could not be loaded.</p>
          <p className="mt-1 text-sm text-slate-500">
            Retry after the backend is available or check that this account can view the product.
          </p>
        </Card>
      ) : outcomes.length === 0 ? (
        <EmptyState
          title="No tracked recommendations yet"
          body="Use the tracked recommendation flow and collect customer feedback to build version-level evidence."
        />
      ) : (
        <section className="space-y-4" aria-label="Outcomes by recommendation version">
          {outcomes.map((outcome, index) => (
            <Card key={`${outcome.engine_version}-${index}`} className="space-y-4 p-4 sm:p-5">
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
                    Recommendation engine
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold">
                    {outcome.engine_version}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {outcome.chart_revisions.length > 0 ? outcome.chart_revisions.map((chart) => (
                      <Badge key={`${chart.chart_id}-${chart.fit_label}-${chart.revision ?? "legacy"}`}>
                        Chart {chart.chart_id} · {cap(chart.fit_label)} ·{" "}
                        {chart.revision === null ? "legacy revision" : `revision ${chart.revision}`}
                      </Badge>
                    )) : <Badge>Chart revision unavailable</Badge>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display text-2xl font-semibold">
                    {outcome.recommendation_event_count}
                  </p>
                  <p className="text-xs text-slate-500">events returning this chart result</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {outcome.feedback_count} linked feedback responses
                  </p>
                </div>
              </header>

              <div className="grid gap-3 lg:grid-cols-2">
                {outcome.evidence_breakdown.map((evidence) => (
                  <EvidenceCard key={evidence.evidence_source} evidence={evidence} />
                ))}
              </div>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}
