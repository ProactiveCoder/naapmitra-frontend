"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { use, useState } from "react";
import { useToast } from "@/components/providers";
import { Badge, Button, Card, EmptyState, ErrorNote, Field, Input, Modal, PageHeader, Spinner } from "@/components/ui";
import { cap, fmtDateTime } from "@/lib/format";
import {
  useAddMeasurement,
  useExportMeasurements,
  useFitPassport,
  useMeasurements,
  useProfile,
} from "@/lib/hooks";
import { MEASUREMENT_FIELDS } from "@/lib/measurements";
import type { MeasurementValues } from "@/lib/types";

export default function ProfileDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number(use(params).id);
  const profile = useProfile(id);
  const passport = useFitPassport(id);
  const history = useMeasurements(id);
  const exportHistory = useExportMeasurements(id);
  const toast = useToast();
  const [adding, setAdding] = useState(false);

  async function downloadMeasurements() {
    try {
      const data = await exportHistory.mutateAsync();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `naapmitra-profile-${id}-measurements.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast("Measurement history downloaded.");
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Could not download measurement history.",
        "error",
      );
    }
  }

  if (profile.isLoading) return <Spinner />;
  if (profile.error) return <ErrorNote error={profile.error} />;
  const p = profile.data!;
  const measurementsByField = new Map(
    passport.data?.measurements.map((measurement) => [measurement.field, measurement] as const) ?? [],
  );
  const hasAny = measurementsByField.size > 0;

  return (
    <>
      <PageHeader
        title={p.label}
        description={`${cap(p.gender)} · ${cap(p.fit_pref)} fit${p.birth_year ? ` · born ${p.birth_year}` : ""}`}
        actions={
          <>
            <Link href={`/recommend?profile=${p.id}`}><Button variant="secondary">Find my size</Button></Link>
            <Button
              variant="secondary"
              onClick={downloadMeasurements}
              loading={exportHistory.isPending}
            >
              Export measurements
            </Button>
            <Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" aria-hidden /> Add measurements</Button>
          </>
        }
      />
      <ErrorNote error={exportHistory.error} />
      <p className="mb-5 text-xs text-ink-mute">
        Your export includes the complete measurement history and any saved camera-estimate provenance.
      </p>

      <section aria-labelledby="current" className="mb-8">
        <h2 id="current" className="mb-1 font-display text-lg font-semibold">Fit Passport</h2>
        <p className="mb-3 text-sm text-ink-soft">
          The latest saved value for each measurement, with its source and recorded date.
        </p>
        {passport.isLoading && <Spinner />}
        <ErrorNote error={passport.error} />
        {passport.data && !hasAny && (
          <EmptyState
            title="No measurements yet"
            body="Add at least one measurement to get size recommendations."
            action={<Button onClick={() => setAdding(true)}>Add measurements</Button>}
          />
        )}
        {hasAny && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {MEASUREMENT_FIELDS.map((f) => {
              const measurement = measurementsByField.get(f.key);
              return (
                <Card key={f.key} className="p-3">
                  <p className="text-xs text-ink-mute">{f.label}</p>
                  <p className="mt-0.5 font-display text-xl font-semibold tabular-nums">
                    {measurement ? <>{measurement.value}<span className="ml-1 text-sm font-normal text-ink-mute">{measurement.unit}</span></> : <span className="text-ink-mute">–</span>}
                  </p>
                  {measurement && (
                    <p className="mt-2 text-[11px] leading-4 text-ink-mute">
                      {measurement.source === "camera_estimate" ? "Client-reported camera estimate" : "Manually entered"}
                      <br />
                      {fmtDateTime(measurement.recorded_at)}
                      {measurement.model_version && <><br />Model {measurement.model_version}</>}
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
        )}
        {hasAny && passport.data?.measurements.some((measurement) => measurement.source === "camera_estimate") && (
          <p className="mt-3 text-xs text-ink-mute">
            Camera-estimate source and model details are client-reported; NaapMitra has not independently validated their measurement accuracy.
          </p>
        )}
      </section>

      <section aria-labelledby="history">
        <h2 id="history" className="mb-3 font-display text-lg font-semibold">History</h2>
        {history.isLoading && <Spinner />}
        <ErrorNote error={history.error} />
        {history.data && history.data.length > 0 && (
          <Card className="divide-y divide-paper-line">
            {history.data.map((m) => {
              const filled = MEASUREMENT_FIELDS.filter((f) => m[f.key] != null);
              return (
                <div key={m.id} className="p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{fmtDateTime(m.created_at)}</p>
                    <Badge>{cap(m.source)}</Badge>
                  </div>
                  <p className="text-sm text-ink-soft">
                    {filled.map((f) => `${f.label} ${m[f.key]} ${f.unit}`).join(" · ")}
                  </p>
                </div>
              );
            })}
          </Card>
        )}
      </section>

      {adding && <AddMeasurementModal profileId={id} onClose={() => setAdding(false)} />}
    </>
  );
}

function AddMeasurementModal({ profileId, onClose }: { profileId: number; onClose: () => void }) {
  const toast = useToast();
  const add = useAddMeasurement(profileId);
  const [values, setValues] = useState<Record<string, string>>({});
  const [clientError, setClientError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: MeasurementValues = {};
    for (const f of MEASUREMENT_FIELDS) {
      const raw = values[f.key]?.trim();
      if (!raw) continue;
      const n = Number(raw);
      if (Number.isNaN(n) || n <= f.min || n >= f.max) {
        setClientError(`${f.label} should be between ${f.min} and ${f.max} ${f.unit}.`);
        return;
      }
      payload[f.key] = n;
    }
    if (Object.keys(payload).length === 0) {
      setClientError("Enter at least one measurement.");
      return;
    }
    setClientError(null);
    add.mutate(payload, { onSuccess: () => { toast("Measurements saved"); onClose(); } });
  }

  return (
    <Modal open onClose={onClose} title="Add measurements" wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <p className="text-sm text-ink-soft">Fill in what you know. Anything you leave empty keeps its previous value.</p>
        {clientError && <ErrorNote error={new Error(clientError)} />}
        <ErrorNote error={add.error} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {MEASUREMENT_FIELDS.map((f) => (
            <Field key={f.key} label={`${f.label} (${f.unit})`} hint={f.hint}>
              <Input
                type="number" inputMode="decimal" step="0.1"
                value={values[f.key] ?? ""}
                onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
              />
            </Field>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={add.isPending}>Save measurements</Button>
        </div>
      </form>
    </Modal>
  );
}
