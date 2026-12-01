"use client";

import { BadgeCheck, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { ChartRowsEditor, dimensionsOf, draftToRows, rowsToDraft, type DraftRow } from "@/components/chart-rows-editor";
import { useToast } from "@/components/providers";
import { Badge, Button, Card, ConfirmDialog, ErrorNote, Field, Input, PageHeader, Spinner, Textarea } from "@/components/ui";
import { cap, fmtDate } from "@/lib/format";
import { useChartActions, useSizeChart } from "@/lib/hooks";
import { ALLOWED_DIMENSIONS } from "@/lib/measurements";
import type { Dimension, SizeChart } from "@/lib/types";

export default function ChartDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number(use(params).id);
  const chart = useSizeChart(id);
  if (chart.isLoading) return <Spinner />;
  if (chart.error) return <ErrorNote error={chart.error} />;
  // keyed on updated_at so editors reset to the saved values after every save
  return <ChartEditor key={chart.data!.updated_at} chart={chart.data!} />;
}

function ChartEditor({ chart }: { chart: SizeChart }) {
  const router = useRouter();
  const toast = useToast();
  const actions = useChartActions(chart.id);

  const [fit, setFit] = useState(chart.fit_label);
  const [notes, setNotes] = useState(chart.notes ?? "");
  const [dims, setDims] = useState<Dimension[]>(dimensionsOf(chart.rows));
  const [rows, setRows] = useState<DraftRow[]>(rowsToDraft(chart.rows));
  const [rowsError, setRowsError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const verified = chart.status === "verified";

  function saveRows() {
    const parsed = draftToRows(rows, dims);
    if (!parsed.rows) return setRowsError(parsed.error);
    setRowsError(null);
    actions.replaceRows.mutate(parsed.rows, { onSuccess: () => toast("Sizes saved") });
  }

  return (
    <>
      <PageHeader
        title={`${chart.brand.name} · ${chart.category.name}`}
        description={`${cap(chart.gender)} chart · ${cap(chart.source)} · added ${fmtDate(chart.created_at)}`}
        actions={
          <>
            {!verified && (
              <Button
                loading={actions.verify.isPending}
                onClick={() => actions.verify.mutate(undefined, { onSuccess: () => toast("Chart verified. Users can now get advice from it.") })}
              >
                <BadgeCheck className="h-4 w-4" aria-hidden /> Verify chart
              </Button>
            )}
            <Button variant="secondary" onClick={() => setConfirmDelete(true)}><Trash2 className="h-4 w-4" aria-hidden /> Delete</Button>
          </>
        }
      />
      <div className="mb-6 flex items-center gap-2">
        <Badge tone={verified ? "good" : "warn"}>{cap(chart.status)}</Badge>
        {verified && chart.verified_at && <span className="text-sm text-ink-soft">Verified {fmtDate(chart.verified_at)}</span>}
        {!verified && <span className="text-sm text-ink-soft">Not used for recommendations until verified.</span>}
      </div>
      <ErrorNote error={actions.verify.error} />

      <Card className="mb-6 p-5">
        <h2 className="mb-3 font-display text-lg font-semibold">Details</h2>
        <ErrorNote error={actions.update.error} />
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field label="Fit"><Input maxLength={30} value={fit} onChange={(e) => setFit(e.target.value)} /></Field>
          <Field label="Notes"><Textarea maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
        </div>
        <div className="mt-4 flex justify-end">
          <Button
            variant="secondary"
            loading={actions.update.isPending}
            onClick={() => actions.update.mutate({ fit_label: fit.trim().toLowerCase(), notes: notes.trim() || null }, { onSuccess: () => toast("Details saved") })}
          >
            Save details
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-display text-lg font-semibold">Sizes</h2>
        <ChartRowsEditor allowed={ALLOWED_DIMENSIONS[chart.category.kind]} dims={dims} onDims={setDims} rows={rows} onRows={setRows} />
        <div className="mt-4 space-y-3">
          {rowsError && <ErrorNote error={new Error(rowsError)} />}
          <ErrorNote error={actions.replaceRows.error} />
          <div className="flex justify-end">
            <Button loading={actions.replaceRows.isPending} onClick={saveRows}>Save sizes</Button>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => { setConfirmDelete(false); actions.remove.reset(); }}
        title="Delete this size chart?"
        body="All its sizes are deleted too. Users will no longer get recommendations from it."
        loading={actions.remove.isPending}
        error={actions.remove.error}
        onConfirm={() => actions.remove.mutate(undefined, { onSuccess: () => { toast("Chart deleted"); router.push("/admin/size-charts"); } })}
      />
    </>
  );
}
