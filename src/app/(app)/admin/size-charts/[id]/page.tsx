"use client";

import clsx from "clsx";
import {
  BadgeCheck, BarChart3, CheckCircle2, ExternalLink, FlaskConical,
  History, RotateCcw, Trash2, Undo2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useMemo, useState } from "react";
import { ChartRowsEditor, dimensionsOf, draftToRows, rowsToDraft, type DraftRow } from "@/components/chart-rows-editor";
import { RangeBar } from "@/components/range-bar";
import { useToast } from "@/components/providers";
import {
  Badge, Button, Card, ConfirmDialog, EmptyState, ErrorNote, Field, Input,
  PageHeader, Select, Spinner, Textarea,
} from "@/components/ui";
import { cap, fitSignalLabel, fmtDate, fmtDateTime } from "@/lib/format";
import { useChartActions, useChartRevisions, useSizeChart } from "@/lib/hooks";
import { ALLOWED_DIMENSIONS, DIMENSION_LABEL } from "@/lib/measurements";
import type {
  ChartRow, ChartSnapshot, ChartSource, Dimension, DimensionMode,
  EaseRules, FitPref, MeasurementBasis, SizeChart, SizeChartRevision,
} from "@/lib/types";

const GIRTH_DIMS = new Set<Dimension>(["chest", "waist", "hip", "thigh", "neck"]);
const FIT_PREFS: FitPref[] = ["slim", "regular", "relaxed"];

type Tab = "overview" | "sizes" | "test" | "history";

function workingFromChart(chart: SizeChart): ChartSnapshot {
  if (chart.has_unpublished_changes && chart.draft_snapshot) {
    return chart.draft_snapshot;
  }
  return {
    fit_label: chart.fit_label,
    measurement_basis: chart.measurement_basis,
    dimension_modes: chart.dimension_modes,
    ease_rules: chart.ease_rules,
    source: chart.source,
    source_url: chart.source_url,
    notes: chart.notes,
    rows: chart.rows.map((r) => ({
      size_label: r.size_label,
      sort_order: r.sort_order,
      ranges: r.ranges,
    })),
  };
}

export default function ChartDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number(use(params).id);
  const chart = useSizeChart(id);
  if (chart.isLoading) return <Spinner />;
  if (chart.error) return <ErrorNote error={chart.error} />;
  const data = chart.data!;
  // Key on revision + draft_revision + updated_at so local state refreshes after every save/publish/rollback
  return (
    <ChartManager
      key={`${data.revision}-${data.draft_revision ?? "none"}-${data.updated_at}`}
      chart={data}
    />
  );
}

function ChartManager({ chart }: { chart: SizeChart }) {
  const router = useRouter();
  const toast = useToast();
  const actions = useChartActions(chart.id);
  const revisions = useChartRevisions(chart.id);

  const working = useMemo(() => workingFromChart(chart), [chart]);
  const [tab, setTab] = useState<Tab>("overview");

  // Details & source state
  const [fit, setFit] = useState(working.fit_label);
  const [source, setSource] = useState<ChartSource>(working.source);
  const [sourceUrl, setSourceUrl] = useState(working.source_url ?? "");
  const [notes, setNotes] = useState(working.notes ?? "");

  // Guidance (basis, flat width vs circumference, ease rules) state
  const [basis, setBasis] = useState<MeasurementBasis>(working.measurement_basis);
  const [dimModes, setDimModes] = useState<Partial<Record<Dimension, DimensionMode>>>(
    working.dimension_modes ?? {},
  );
  const [easeDraft, setEaseDraft] = useState<Record<string, Record<string, { min: string; max: string }>>>(() => {
    const out: Record<string, Record<string, { min: string; max: string }>> = {};
    for (const fp of FIT_PREFS) {
      out[fp] = {};
      const map = working.ease_rules?.[fp] ?? {};
      for (const [d, rng] of Object.entries(map)) {
        if (rng) out[fp][d] = { min: String(rng.min_cm), max: String(rng.max_cm) };
      }
    }
    return out;
  });
  const [guidanceError, setGuidanceError] = useState<string | null>(null);

  // Sizes editor state (reuses ChartRowsEditor)
  const initialChartRows: ChartRow[] = useMemo(
    () => working.rows.map((r, i) => ({ id: i, size_label: r.size_label, sort_order: r.sort_order, ranges: r.ranges })),
    [working.rows],
  );
  const [dims, setDims] = useState<Dimension[]>(dimensionsOf(initialChartRows));
  const [rows, setRows] = useState<DraftRow[]>(rowsToDraft(initialChartRows));
  const [rowsError, setRowsError] = useState<string | null>(null);

  // Test runner state
  const [testFit, setTestFit] = useState<FitPref>("regular");
  const [testUseDraft, setTestUseDraft] = useState(true);
  const [testMeasurements, setTestMeasurements] = useState<Record<string, string>>({});

  // Confirm dialogs
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [rollbackTarget, setRollbackTarget] = useState<number | null>(null);
  const [previewRev, setPreviewRev] = useState<SizeChartRevision | null>(null);

  const verified = chart.status === "verified";
  const hasDraft = chart.has_unpublished_changes;
  const chartDims = dims.length ? dims : dimensionsOf(initialChartRows);

  function saveDetails() {
    actions.update.mutate(
      {
        fit_label: fit.trim().toLowerCase(),
        source,
        source_url: sourceUrl.trim() || null,
        notes: notes.trim() || null,
      },
      {
        onSuccess: (updated) => {
          toast(
            updated.has_unpublished_changes
              ? `Saved to draft v${updated.draft_revision}. Live v${updated.revision} stays online.`
              : `Details saved (v${updated.revision}).`,
          );
        },
      },
    );
  }

  function saveGuidance() {
    if (basis === "body") {
      setGuidanceError(null);
      actions.updateGuidance.mutate(
        { measurement_basis: "body", dimension_modes: null, ease_rules: null },
        {
          onSuccess: (updated) =>
            toast(
              updated.has_unpublished_changes
                ? `Updated basis in draft v${updated.draft_revision}.`
                : "Updated measurement basis to body.",
            ),
        },
      );
      return;
    }

    const rules: EaseRules = {};
    for (const fp of FIT_PREFS) {
      for (const d of chartDims) {
        const rawMin = easeDraft[fp]?.[d]?.min?.trim() ?? "";
        const rawMax = easeDraft[fp]?.[d]?.max?.trim() ?? "";
        if (!rawMin && !rawMax) continue;
        if (!rawMin || !rawMax) {
          setGuidanceError(`Enter both min and max ease for ${cap(fp)} · ${DIMENSION_LABEL[d]}.`);
          return;
        }
        const minCm = Number(rawMin);
        const maxCm = Number(rawMax);
        if (Number.isNaN(minCm) || Number.isNaN(maxCm)) {
          setGuidanceError(`Ease values for ${cap(fp)} · ${DIMENSION_LABEL[d]} must be numbers.`);
          return;
        }
        if (minCm < -15 || maxCm > 40 || minCm > 40 || maxCm < -15) {
          setGuidanceError(`Ease for ${cap(fp)} · ${DIMENSION_LABEL[d]} must stay between -15 and +40 cm.`);
          return;
        }
        if (minCm > maxCm) {
          setGuidanceError(`${cap(fp)} · ${DIMENSION_LABEL[d]}: ease min (${minCm}) cannot exceed max (${maxCm}).`);
          return;
        }
        if (maxCm - minCm > 40) {
          setGuidanceError(`${cap(fp)} · ${DIMENSION_LABEL[d]}: ease spread cannot exceed 40 cm.`);
          return;
        }
        if (!rules[fp]) rules[fp] = {};
        rules[fp]![d] = { min_cm: minCm, max_cm: maxCm };
      }
    }

    // Only keep flat_width mode on girth dimensions
    const cleanModes: Partial<Record<Dimension, DimensionMode>> = {};
    for (const d of chartDims) {
      if (GIRTH_DIMS.has(d)) {
        cleanModes[d] = dimModes[d] === "flat_width" ? "flat_width" : "circumference";
      }
    }

    setGuidanceError(null);
    actions.updateGuidance.mutate(
      {
        measurement_basis: "garment",
        dimension_modes: Object.keys(cleanModes).length ? cleanModes : null,
        ease_rules: Object.keys(rules).length ? rules : null,
      },
      {
        onSuccess: (updated) =>
          toast(
            updated.has_unpublished_changes
              ? `Saved garment guidance to draft v${updated.draft_revision}. Live v${updated.revision} stays online.`
              : `Garment ease rules saved (v${updated.revision}).`,
          ),
      },
    );
  }

  function saveRows() {
    const parsed = draftToRows(rows, dims);
    if (!parsed.rows) return setRowsError(parsed.error);
    setRowsError(null);
    actions.replaceRows.mutate(parsed.rows, {
      onSuccess: (updated) =>
        toast(
          updated.has_unpublished_changes
            ? `Saved sizes to draft v${updated.draft_revision}. Live v${updated.revision} stays online.`
            : `Sizes saved (v${updated.revision}).`,
        ),
    });
  }

  function runTest(e: React.FormEvent) {
    e.preventDefault();
    const payload: Partial<Record<Dimension, number>> = {};
    for (const d of chartDims) {
      const raw = testMeasurements[d]?.trim();
      if (!raw) continue;
      const n = Number(raw);
      if (!Number.isNaN(n) && n > 0) payload[d] = n;
    }
    actions.testChart.mutate({
      fit_preference: testFit,
      measurements: payload,
      use_draft: hasDraft ? testUseDraft : false,
    });
  }

  const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview & Ease", icon: BadgeCheck },
    { id: "sizes", label: "Sizes & Preview", icon: CheckCircle2 },
    { id: "test", label: "Test Chart", icon: FlaskConical },
    { id: "history", label: "Versions & Rollback", icon: History },
  ];

  const isEaseComplete = useMemo(() => {
    if (basis === "body") return true;
    for (const fp of FIT_PREFS) {
      for (const d of chartDims) {
        if (!easeDraft[fp]?.[d]?.min?.trim() || !easeDraft[fp]?.[d]?.max?.trim()) return false;
      }
    }
    return chartDims.length > 0;
  }, [basis, chartDims, easeDraft]);

  return (
    <>
      <PageHeader
        title={`${chart.brand.name} · ${chart.category.name}`}
        description={`${cap(chart.gender)} · ${cap(working.fit_label)} fit · ${cap(working.measurement_basis)} chart · ${cap(working.source)} source · added ${fmtDate(chart.created_at)}`}
        actions={
          <>
            <Link href={`/admin/chart-quality?brand=${chart.brand.id}&category=${chart.category.id}`}>
              <Button variant="secondary"><BarChart3 className="h-4 w-4" aria-hidden /> Chart quality</Button>
            </Link>
            {(!verified || hasDraft) && (
              <Button
                loading={actions.verify.isPending}
                onClick={() =>
                  actions.verify.mutate(undefined, {
                    onSuccess: (updated) =>
                      toast(`Published v${updated.revision}. Shoppers now receive recommendations from this version.`),
                  })
                }
              >
                <BadgeCheck className="h-4 w-4" aria-hidden />
                {hasDraft ? `Verify & publish v${chart.draft_revision}` : "Verify chart"}
              </Button>
            )}
            <Button variant="secondary" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4" aria-hidden /> Delete
            </Button>
          </>
        }
      />

      {/* Live vs Unpublished Draft Banner */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-paper-line bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={verified ? "good" : "warn"}>
            {verified ? `Live verified · v${chart.revision}` : `Draft · v${chart.revision}`}
          </Badge>
          <Badge tone={working.measurement_basis === "garment" ? "warn" : "neutral"}>
            {working.measurement_basis === "garment" ? "Garment measurements" : "Body measurements"}
          </Badge>
          {hasDraft && chart.draft_revision && (
            <Badge tone="warn">Pending draft · v{chart.draft_revision}</Badge>
          )}
          <span className="text-xs text-ink-soft">
            {verified && hasDraft
              ? `Shoppers are still served live v${chart.revision} until you verify draft v${chart.draft_revision}.`
              : verified && chart.verified_at
                ? `Verified ${fmtDate(chart.verified_at)}. Edits stage into a draft without taking this chart offline.`
                : "Draft charts are not shown to shoppers until verified."}
          </span>
        </div>
        {hasDraft && (
          <Button variant="ghost" onClick={() => setConfirmDiscard(true)}>
            <Undo2 className="h-4 w-4" aria-hidden /> Discard draft
          </Button>
        )}
      </div>

      <ErrorNote error={actions.verify.error ?? actions.discardDraft.error} />

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-1 rounded-xl border border-paper-line bg-white p-1" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={clsx(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition",
              tab === t.id ? "bg-brand text-white" : "text-ink-soft hover:bg-paper hover:text-ink",
            )}
          >
            <t.icon className="h-4 w-4" aria-hidden /> {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview, Source & Ease Rules */}
      {tab === "overview" && (
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-1 font-display text-lg font-semibold">Chart Details & Source Provenance</h2>
            <p className="mb-4 text-xs text-ink-mute">
              Track where these numbers came from so future audits and chart-quality reviews have full context.
            </p>
            <ErrorNote error={actions.update.error} />
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Field label="Fit label"><Input maxLength={30} value={fit} onChange={(e) => setFit(e.target.value)} /></Field>
              <Field label="Source">
                <Select value={source} onChange={(e) => setSource(e.target.value as ChartSource)}>
                  <option value="manual">Manual entry</option>
                  <option value="brand">Official brand spec</option>
                  <option value="ai_extracted">AI extracted (review carefully)</option>
                </Select>
              </Field>
              <Field label="Source URL (optional)" hint="Link to the official brand chart or spec sheet">
                <Input type="url" placeholder="https://…" maxLength={2000} value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} />
              </Field>
              <Field label="Notes (optional)"><Textarea maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              {working.source_url ? (
                <a href={working.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                  Open source reference <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              ) : <span />}
              <Button variant="secondary" loading={actions.update.isPending} onClick={saveDetails}>
                Save details
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold">Measurement Basis & Ease Rules</h2>
                <p className="mt-1 text-xs text-ink-soft">
                  Body charts match body ranges directly. Garment charts compare garment dimensions to body + allowed ease.
                </p>
              </div>
              <Badge tone={basis === "body" || isEaseComplete ? "good" : "warn"}>
                {basis === "body" ? "Body chart (ready)" : isEaseComplete ? "Ease rules complete" : "Incomplete ease rules"}
              </Badge>
            </div>

            <div className="mt-4 inline-flex rounded-lg border border-paper-line bg-paper p-1" role="group" aria-label="Measurement basis">
              {(["body", "garment"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setBasis(option)}
                  className={clsx(
                    "rounded-md px-4 py-1.5 text-sm font-semibold transition",
                    basis === option ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {option === "body" ? "Body measurements" : "Garment measurements"}
                </button>
              ))}
            </div>

            {basis === "garment" && (
              <div className="mt-6 space-y-6">
                {/* Flat width vs Full circumference selector */}
                <div className="rounded-xl border border-paper-line bg-paper p-4">
                  <h3 className="text-sm font-semibold text-ink">Garment Input Mode (Girth Dimensions Only)</h3>
                  <p className="mt-1 text-xs text-ink-soft">
                    Specify whether girth values in the chart are measured <strong>flat across (×2 converted automatically)</strong> or as a <strong>full circumference</strong>. Length dimensions (shoulder, sleeve, height, inseam, foot length) are <strong>never doubled</strong>.
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {chartDims.map((d) => {
                      const isGirth = GIRTH_DIMS.has(d);
                      return (
                        <div key={d} className="flex items-center justify-between gap-2 rounded-lg border border-paper-line bg-white px-3 py-2 text-sm">
                          <span className="font-medium">{DIMENSION_LABEL[d] ?? d}</span>
                          {isGirth ? (
                            <Select
                              className="w-40 py-1 text-xs"
                              aria-label={`${DIMENSION_LABEL[d]} input mode`}
                              value={dimModes[d] ?? "circumference"}
                              onChange={(e) =>
                                setDimModes({ ...dimModes, [d]: e.target.value as DimensionMode })
                              }
                            >
                              <option value="circumference">Full circumference</option>
                              <option value="flat_width">Flat width (×2)</option>
                            </Select>
                          ) : (
                            <span className="text-xs text-ink-mute">Length (never ×2)</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Ease rules editor */}
                <div>
                  <h3 className="text-sm font-semibold text-ink">Allowed Ease Rules (cm)</h3>
                  <p className="mt-1 text-xs text-ink-soft">
                    Set min and max ease added to the shopper’s body measurement (e.g. chest +4 to +8 cm for regular shirts). Negative values down to <strong>-15 cm</strong> are allowed for stretch fabrics; max <strong>+40 cm</strong>. All 3 fits must be complete before verifying a garment chart.
                  </p>
                  <div className="mt-3 overflow-x-auto rounded-card border border-paper-line">
                    <table className="w-full min-w-[600px] text-sm">
                      <thead className="bg-paper text-left text-xs text-ink-soft">
                        <tr>
                          <th className="px-3 py-2 font-medium">Dimension</th>
                          {FIT_PREFS.map((fp) => (
                            <th key={fp} className="px-3 py-2 font-medium">{cap(fp)} ease (min – max cm)</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-paper-line bg-white">
                        {chartDims.map((d) => (
                          <tr key={d}>
                            <td className="px-3 py-2.5 font-medium">{DIMENSION_LABEL[d] ?? d}</td>
                            {FIT_PREFS.map((fp) => (
                              <td key={fp} className="px-3 py-2.5">
                                <div className="flex items-center gap-1.5">
                                  <Input
                                    type="number"
                                    step="0.5"
                                    placeholder="-2"
                                    aria-label={`${DIMENSION_LABEL[d]} ${fp} min ease cm`}
                                    className="w-20"
                                    value={easeDraft[fp]?.[d]?.min ?? ""}
                                    onChange={(e) =>
                                      setEaseDraft({
                                        ...easeDraft,
                                        [fp]: {
                                          ...(easeDraft[fp] ?? {}),
                                          [d]: { min: e.target.value, max: easeDraft[fp]?.[d]?.max ?? "" },
                                        },
                                      })
                                    }
                                  />
                                  <span className="text-ink-mute">to</span>
                                  <Input
                                    type="number"
                                    step="0.5"
                                    placeholder="6"
                                    aria-label={`${DIMENSION_LABEL[d]} ${fp} max ease cm`}
                                    className="w-20"
                                    value={easeDraft[fp]?.[d]?.max ?? ""}
                                    onChange={(e) =>
                                      setEaseDraft({
                                        ...easeDraft,
                                        [fp]: {
                                          ...(easeDraft[fp] ?? {}),
                                          [d]: { min: easeDraft[fp]?.[d]?.min ?? "", max: e.target.value },
                                        },
                                      })
                                    }
                                  />
                                </div>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4 space-y-3">
              {guidanceError && <ErrorNote error={new Error(guidanceError)} />}
              <ErrorNote error={actions.updateGuidance.error} />
              <div className="flex justify-end">
                <Button loading={actions.updateGuidance.isPending} onClick={saveGuidance}>
                  Save basis & ease rules
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: Sizes & Live Converted Preview */}
      {tab === "sizes" && (
        <div className="space-y-6">
          <Card className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold">Edit Sizes</h2>
              <Badge tone={basis === "garment" ? "warn" : "neutral"}>
                Entering {basis === "garment" ? "garment measurements" : "body measurements"} (cm)
              </Badge>
            </div>
            <ChartRowsEditor
              allowed={ALLOWED_DIMENSIONS[chart.category.kind]}
              dims={dims}
              onDims={setDims}
              rows={rows}
              onRows={setRows}
            />
            <div className="mt-4 space-y-3">
              {rowsError && <ErrorNote error={new Error(rowsError)} />}
              <ErrorNote error={actions.replaceRows.error} />
              <div className="flex justify-end">
                <Button loading={actions.replaceRows.isPending} onClick={saveRows}>
                  {verified ? "Save sizes to draft" : "Save sizes"}
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-lg font-semibold">Effective Comparison Preview</h2>
            <p className="mt-1 text-xs text-ink-soft">
              {basis === "garment"
                ? "Flat-width girth columns are automatically shown doubled (×2) as full circumference. Lengths are never doubled."
                : "Body ranges as compared directly by the recommendation engine."}
            </p>
            <div className="mt-4 overflow-x-auto rounded-card border border-paper-line">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="bg-paper text-xs text-ink-soft">
                  <tr>
                    <th className="px-3 py-2 font-medium">Size</th>
                    {dims.map((d) => {
                      const isFlat = basis === "garment" && GIRTH_DIMS.has(d) && dimModes[d] === "flat_width";
                      return (
                        <th key={d} className="px-3 py-2 font-medium">
                          {DIMENSION_LABEL[d] ?? d} {isFlat ? "(flat → circ cm)" : "(cm)"}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-line bg-white">
                  {rows.map((r, i) => (
                    <tr key={`${r.size_label}-${i}`}>
                      <td className="px-3 py-2 font-semibold">{r.size_label || "—"}</td>
                      {dims.map((d) => {
                        const rawMin = Number(r.values[d]?.min);
                        const rawMax = Number(r.values[d]?.max);
                        const valid = r.values[d]?.min && r.values[d]?.max && !Number.isNaN(rawMin) && !Number.isNaN(rawMax);
                        const isFlat = basis === "garment" && GIRTH_DIMS.has(d) && dimModes[d] === "flat_width";
                        return (
                          <td key={d} className="px-3 py-2 tabular-nums text-ink-soft">
                            {!valid
                              ? "—"
                              : isFlat
                                ? `${rawMin}–${rawMax} → ${rawMin * 2}–${rawMax * 2}`
                                : `${rawMin}–${rawMax}`}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: Interactive Test Chart Runner */}
      {tab === "test" && (
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-display text-lg font-semibold">Test Chart (Dry Run)</h2>
            <p className="mt-1 text-xs text-ink-soft">
              Run the real recommendation engine against sample body measurements. Does not record any user recommendation events.
            </p>
            <form onSubmit={runTest} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Fit preference">
                  <Select value={testFit} onChange={(e) => setTestFit(e.target.value as FitPref)}>
                    <option value="slim">Slim</option>
                    <option value="regular">Regular</option>
                    <option value="relaxed">Relaxed</option>
                  </Select>
                </Field>
                {hasDraft && (
                  <Field label="Version to test">
                    <Select value={testUseDraft ? "draft" : "live"} onChange={(e) => setTestUseDraft(e.target.value === "draft")}>
                      <option value="draft">Pending draft v{chart.draft_revision}</option>
                      <option value="live">Live verified v{chart.revision}</option>
                    </Select>
                  </Field>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {chartDims.map((d) => (
                  <Field key={d} label={`${DIMENSION_LABEL[d] ?? d} (cm)`}>
                    <Input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 98"
                      value={testMeasurements[d] ?? ""}
                      onChange={(e) => setTestMeasurements({ ...testMeasurements, [d]: e.target.value })}
                    />
                  </Field>
                ))}
              </div>
              <div className="flex justify-end">
                <Button type="submit" loading={actions.testChart.isPending}>
                  <FlaskConical className="h-4 w-4" aria-hidden /> Run test
                </Button>
              </div>
            </form>
            <ErrorNote error={actions.testChart.error} />
          </Card>

          {actions.testChart.data && (
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-brand p-5 text-white">
                <div>
                  <p className="text-xs text-white/75">
                    Test result · v{actions.testChart.data.revision_tested} ({actions.testChart.data.is_draft ? "draft" : "live verified"}) · {cap(actions.testChart.data.measurement_basis)} · {cap(actions.testChart.data.fit_preference)} fit
                  </p>
                  <p className="font-display text-5xl font-bold text-tape">{actions.testChart.data.recommended_size}</p>
                </div>
                <Badge tone={actions.testChart.data.confidence_label === "high" ? "good" : actions.testChart.data.confidence_label === "medium" ? "warn" : "bad"}>
                  {fitSignalLabel(actions.testChart.data.confidence_label)}
                </Badge>
              </div>
              <div className="space-y-4 p-5">
                <p className="text-sm text-ink-soft">{actions.testChart.data.summary}</p>
                <div className="grid gap-5 sm:grid-cols-2">
                  {actions.testChart.data.details.map((d) => <RangeBar key={d.dimension} d={d} />)}
                </div>
                {actions.testChart.data.alternatives.length > 0 && (
                  <div className="rounded-md bg-tape-wash px-3 py-2 text-sm">
                    {actions.testChart.data.alternatives.map((a) => (
                      <p key={a.size}><span className="font-semibold">{a.size}:</span> {a.note}</p>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* TAB 4: Immutable Version History & Rollback */}
      {tab === "history" && (
        <div className="space-y-4">
          {revisions.isLoading && <Spinner label="Loading version history" />}
          <ErrorNote error={revisions.error ?? actions.rollback.error} />
          {revisions.data && revisions.data.length === 0 && (
            <EmptyState title="No revisions recorded yet" body="Changes to this chart will appear here automatically." />
          )}
          {revisions.data && revisions.data.length > 0 && (
            <Card className="divide-y divide-paper-line">
              {revisions.data.map((rev) => {
                const isLive = chart.revision === rev.revision && chart.status === "verified";
                const isDraft = chart.has_unpublished_changes && chart.draft_revision === rev.revision;
                return (
                  <div key={rev.id} className="flex flex-wrap items-start justify-between gap-4 p-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold">v{rev.revision}</span>
                        <Badge tone={rev.status_at_snapshot === "verified" ? "good" : "warn"}>
                          {cap(rev.status_at_snapshot)}
                        </Badge>
                        {isLive && <Badge tone="good">Currently live</Badge>}
                        {isDraft && <Badge tone="warn">Current draft</Badge>}
                        <Badge>{cap(rev.snapshot.measurement_basis ?? "body")}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-ink">{rev.change_summary}</p>
                      <p className="mt-0.5 text-xs text-ink-mute">
                        {fmtDateTime(rev.created_at)} · Source: {cap(rev.snapshot.source)} · {rev.snapshot.rows.length} sizes
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" onClick={() => setPreviewRev(previewRev?.id === rev.id ? null : rev)}>
                        {previewRev?.id === rev.id ? "Hide snapshot" : "Inspect"}
                      </Button>
                      {!isLive && !isDraft && (
                        <Button variant="secondary" onClick={() => setRollbackTarget(rev.revision)}>
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Roll back to v{rev.revision}
                        </Button>
                      )}
                    </div>
                    {previewRev?.id === rev.id && (
                      <pre className="mt-2 w-full overflow-x-auto rounded-lg bg-paper p-3 text-xs text-ink-soft">
                        {JSON.stringify(rev.snapshot, null, 2)}
                      </pre>
                    )}
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmDiscard}
        onClose={() => { setConfirmDiscard(false); actions.discardDraft.reset(); }}
        title="Discard pending draft?"
        body={`Draft v${chart.draft_revision} will be abandoned. Live verified v${chart.revision} remains untouched and online.`}
        confirmLabel="Discard draft"
        loading={actions.discardDraft.isPending}
        error={actions.discardDraft.error}
        onConfirm={() =>
          actions.discardDraft.mutate(undefined, {
            onSuccess: () => {
              toast("Draft discarded. Live chart unchanged.");
              setConfirmDiscard(false);
            },
          })
        }
      />

      <ConfirmDialog
        open={rollbackTarget !== null}
        onClose={() => { setRollbackTarget(null); actions.rollback.reset(); }}
        title={`Roll back to v${rollbackTarget}?`}
        body={
          verified
            ? `Creates a new draft revision copying v${rollbackTarget}. Live verified v${chart.revision} stays online until you verify and publish the rollback draft.`
            : `Creates a new draft revision copying v${rollbackTarget}. History is never erased.`
        }
        confirmLabel="Create rollback draft"
        loading={actions.rollback.isPending}
        error={actions.rollback.error}
        onConfirm={() =>
          rollbackTarget !== null &&
          actions.rollback.mutate(rollbackTarget, {
            onSuccess: (updated) => {
              toast(
                updated.has_unpublished_changes
                  ? `Rolled back into draft v${updated.draft_revision}. Live v${updated.revision} stays online.`
                  : `Rolled back into draft v${updated.revision}.`,
              );
              setRollbackTarget(null);
            },
          })
        }
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => { setConfirmDelete(false); actions.remove.reset(); }}
        title="Delete this size chart?"
        body="All its sizes and revision history are deleted too. Users will no longer get recommendations from it."
        loading={actions.remove.isPending}
        error={actions.remove.error}
        onConfirm={() =>
          actions.remove.mutate(undefined, {
            onSuccess: () => {
              toast("Chart deleted");
              router.push("/admin/size-charts");
            },
          })
        }
      />
    </>
  );
}
