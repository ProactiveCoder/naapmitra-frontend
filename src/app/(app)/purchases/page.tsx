"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Card, EmptyState, ErrorNote, Field, Input, Select, Spinner } from "@/components/ui";
import {
  useDeletePurchaseReport,
  useProfiles,
  usePurchaseReports,
  useUpdatePurchaseOutcome,
} from "@/lib/hooks";
import { useToast } from "@/components/providers";
import type { PurchaseOutcomeReason, PurchaseOutcomeStatus, PurchaseReport } from "@/lib/types";

const reasonLabels: Record<PurchaseOutcomeReason, string> = {
  fit_too_small: "Fit too small",
  fit_too_large: "Fit too large",
  quality_issue: "Quality issue",
  style_preference: "Style preference",
  other: "Other",
};

const statusLabels: Record<PurchaseOutcomeStatus, string> = {
  kept: "Kept",
  returned: "Returned",
  exchanged: "Exchanged",
};

function PurchaseOutcomeForm({ report }: { report: PurchaseReport }) {
  const [editing, setEditing] = useState(report.outcome_status === null);
  const [status, setStatus] = useState<PurchaseOutcomeStatus>(report.outcome_status ?? "kept");
  const [reason, setReason] = useState<PurchaseOutcomeReason | "">(report.outcome_reason ?? "");
  const [exchangeSize, setExchangeSize] = useState(report.exchange_size ?? "");
  const [savedReport, setSavedReport] = useState<PurchaseReport | null>(null);
  const updateOutcome = useUpdatePurchaseOutcome();
  const toast = useToast();
  const displayedReport = savedReport ?? report;

  async function submitOutcome(event: React.FormEvent) {
    event.preventDefault();
    try {
      const updatedReport = await updateOutcome.mutateAsync({
        reportId: report.id,
        outcome: {
          outcome_status: status,
          outcome_reason: status === "kept" ? null : reason || null,
          exchange_size: status === "exchanged" ? exchangeSize.trim() : null,
        },
      });
      setSavedReport(updatedReport);
      setEditing(false);
      toast("Purchase outcome saved.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save the purchase outcome.", "error");
    }
  }

  if (!editing && displayedReport.outcome_status) {
    return (
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f7f5f0] p-3">
        <div className="text-sm">
          <p className="font-medium">Outcome: {statusLabels[displayedReport.outcome_status]}</p>
          {displayedReport.outcome_reason && <p className="text-xs text-slate-500">{reasonLabels[displayedReport.outcome_reason]}</p>}
          {displayedReport.exchange_size && <p className="text-xs text-slate-500">Exchanged to size {displayedReport.exchange_size}</p>}
          {displayedReport.outcome_reported_at && <p className="mt-1 text-xs text-slate-500">Reported {new Date(displayedReport.outcome_reported_at).toLocaleDateString()}</p>}
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setStatus(displayedReport.outcome_status ?? "kept");
            setReason(displayedReport.outcome_reason ?? "");
            setExchangeSize(displayedReport.exchange_size ?? "");
            setEditing(true);
          }}
        >
          Edit outcome
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submitOutcome} className="mt-3 space-y-3 rounded-lg bg-[#f7f5f0] p-3">
      <p className="text-xs text-slate-500">
        This outcome applies to all {report.quantity} item{report.quantity === 1 ? "" : "s"} in this report.
      </p>
      <Field label="What happened?">
        <Select value={status} onChange={(event) => setStatus(event.target.value as PurchaseOutcomeStatus)}>
          <option value="kept">Kept</option>
          <option value="returned">Returned</option>
          <option value="exchanged">Exchanged</option>
        </Select>
      </Field>
      {status !== "kept" && (
        <Field label="Why did you return or exchange it?">
          <Select
            required
            value={reason}
            onChange={(event) => setReason(event.target.value as PurchaseOutcomeReason | "")}
          >
            <option value="">Choose a reason</option>
            {Object.entries(reasonLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </Field>
      )}
      {status === "exchanged" && (
        <Field label="New size received" hint="Enter a size listed for this product.">
          <Input
            required
            maxLength={20}
            value={exchangeSize}
            onChange={(event) => setExchangeSize(event.target.value)}
            placeholder="e.g. L"
          />
        </Field>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={updateOutcome.isPending}>Save outcome</Button>
        {displayedReport.outcome_status && (
          <Button type="button" variant="secondary" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        )}
      </div>
      {updateOutcome.error && <ErrorNote error={updateOutcome.error} />}
    </form>
  );
}

export default function PurchasesPage() {
  const profiles = useProfiles();
  const [profileId, setProfileId] = useState("");
  const reports = usePurchaseReports(profileId ? Number(profileId) : undefined);
  const remove = useDeletePurchaseReport();
  const toast = useToast();

  async function deleteReport(id: number) {
    try {
      await remove.mutateAsync(id);
      toast("Purchase report deleted.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete the report.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <header><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Your reports</p><h1 className="mt-1 font-display text-3xl font-semibold">Purchase history</h1><p className="mt-2 text-sm text-slate-500">These records are self-reported and are not verified orders or sales.</p></header>
      {profiles.data && profiles.data.length > 0 && <Select aria-label="Filter by profile" value={profileId} onChange={(e) => setProfileId(e.target.value)}><option value="">All profiles</option>{profiles.data.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select>}
      <ErrorNote error={reports.error ?? profiles.error} />
      {reports.isLoading && <Spinner label="Loading reports" />}
      {reports.data?.length === 0 && <EmptyState title="No purchase reports yet" body="You can optionally report a purchased size from a product page." action={<Link href="/products"><Button>Browse products</Button></Link>} />}
      {reports.data?.map((report) => (
        <Card key={report.id} className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold">
                Size {report.purchased_size}
                <span className="font-normal text-slate-500">
                  {" "}· {report.quantity} item{report.quantity === 1 ? "" : "s"}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Reported {report.purchase_date} ·{" "}
                {profiles.data?.find((profile) => profile.id === report.profile_id)?.label ??
                  `Profile #${report.profile_id}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href={`/products/${report.product_id}`} className="text-sm font-semibold text-amber-800 hover:underline">
                View product
              </Link>
              <Button variant="ghost" onClick={() => deleteReport(report.id)} loading={remove.isPending}>
                Delete
              </Button>
            </div>
          </div>
          <PurchaseOutcomeForm report={report} />
        </Card>
      ))}
    </div>
  );
}
