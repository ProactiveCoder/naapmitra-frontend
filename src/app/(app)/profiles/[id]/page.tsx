"use client";

import clsx from "clsx";
import { Camera, Plus } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";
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
import {
  formatMeasurement,
  getDisplayBounds,
  readStoredUnit,
  toCanonicalValue,
  writeStoredUnit,
  type LengthUnit,
} from "@/lib/measurement-units";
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
  const [unit, setUnit] = useState<LengthUnit>("cm");

  useEffect(() => {
    setUnit(readStoredUnit());
  }, []);

  function changeUnit(next: LengthUnit) {
    setUnit(next);
    writeStoredUnit(next);
  }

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
            <div className="inline-flex rounded-md border border-paper-line bg-white p-0.5 text-xs font-semibold" role="group" aria-label="Display unit">
              {(["cm", "in"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => changeUnit(option)}
                  className={clsx(
                    "rounded px-2.5 py-1.5 uppercase transition",
                    unit === option ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
            <Link href={`/recommend?profile=${p.id}`}><Button variant="secondary">Find my size</Button></Link>
            <Button
              variant="secondary"
              onClick={downloadMeasurements}
              loading={exportHistory.isPending}
            >
              Export JSON
            </Button>
            <Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" aria-hidden /> Add measurements</Button>
          </>
        }
      />
      <ErrorNote error={exportHistory.error} />
      <p className="mb-5 text-xs text-ink-mute">
        Values are stored canonically in cm (weight in kg). Toggle cm/in anytime for easier tape reading.
      </p>

      {/* Camera / AR scan roadmap card */}
      <Card className="mb-7 flex flex-wrap items-center justify-between gap-4 border-brand/15 bg-brand-soft p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-tape">
            <Camera className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display text-sm font-bold text-ink">Phone Camera & AR Body Scan</p>
              <Badge tone="warn">Roadmap</Badge>
            </div>
            <p className="mt-0.5 max-w-xl text-xs leading-5 text-ink-soft">
              Guided manual entry gives the highest accuracy today. Optional camera-assisted scanning with explicit privacy controls is planned next.
            </p>
          </div>
        </div>
        <Button variant="secondary" onClick={() => setAdding(true)}>Use guided tape entry</Button>
      </Card>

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
                <Card key={f.key} className="p-3.5">
                  <p className="text-xs text-ink-mute">{f.label}</p>
                  <p className="mt-0.5 font-display text-xl font-semibold tabular-nums">
                    {measurement ? (
                      formatMeasurement(measurement.value, measurement.unit, unit)
                    ) : (
                      <span className="text-ink-mute">–</span>
                    )}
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
      </section>

      <section aria-labelledby="history">
        <h2 id="history" className="mb-3 font-display text-lg font-semibold">History</h2>
        {history.isLoading && <Spinner />}
        <ErrorNote error={history.error} />
        {history.data && history.data.length === 0 && (
          <p className="text-sm text-ink-mute">Saved entries will appear here over time.</p>
        )}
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
                    {filled
                      .map((f) => `${f.label} ${formatMeasurement(m[f.key] as number, f.unit, unit)}`)
                      .join(" · ")}
                  </p>
                </div>
              );
            })}
          </Card>
        )}
      </section>

      {adding && (
        <AddMeasurementModal
          profileId={id}
          initialUnit={unit}
          onUnitChange={changeUnit}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  );
}

function AddMeasurementModal({
  profileId,
  initialUnit,
  onUnitChange,
  onClose,
}: {
  profileId: number;
  initialUnit: LengthUnit;
  onUnitChange: (unit: LengthUnit) => void;
  onClose: () => void;
}) {
  const toast = useToast();
  const add = useAddMeasurement(profileId);
  const [unit, setUnit] = useState<LengthUnit>(initialUnit);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [clientError, setClientError] = useState<string | null>(null);

  function switchUnit(next: LengthUnit) {
    if (next === unit) return;
    // Convert any currently entered numeric values to the new display unit
    const converted: Record<string, string> = {};
    for (const f of MEASUREMENT_FIELDS) {
      const raw = values[f.key]?.trim();
      if (!raw) continue;
      if (f.unit === "kg") {
        converted[f.key] = raw;
        continue;
      }
      const n = Number(raw);
      if (Number.isNaN(n)) {
        converted[f.key] = raw;
        continue;
      }
      const cm = toCanonicalValue(n, f.unit, unit);
      converted[f.key] = String(next === "in" ? Number((cm / 2.54).toFixed(1)) : Number(cm.toFixed(1)));
    }
    setValues(converted);
    setFieldErrors({});
    setUnit(next);
    onUnitChange(next);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: MeasurementValues = {};
    const errors: Record<string, string> = {};
    for (const f of MEASUREMENT_FIELDS) {
      const raw = values[f.key]?.trim();
      if (!raw) continue;
      const n = Number(raw);
      if (Number.isNaN(n)) {
        errors[f.key] = "Enter a valid number.";
        continue;
      }
      const canonical = toCanonicalValue(n, f.unit, unit);
      if (canonical <= f.min || canonical >= f.max) {
        const bounds = getDisplayBounds(f.min, f.max, f.unit, unit);
        errors[f.key] = `Must be between ${bounds.min} and ${bounds.max} ${bounds.unit}.`;
        continue;
      }
      payload[f.key] = canonical;
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setClientError("Please fix the highlighted measurements.");
      return;
    }
    if (Object.keys(payload).length === 0) {
      setClientError("Enter at least one measurement.");
      return;
    }
    setClientError(null);
    add.mutate(payload, {
      onSuccess: () => {
        toast("Measurements saved (stored canonically in cm).");
        onClose();
      },
    });
  }

  return (
    <Modal open onClose={onClose} title="Guided measurements" wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-paper p-3">
          <p className="text-xs text-ink-soft">
            Stand relaxed with a soft tape held snug, not tight. Empty fields keep their previous saved value.
          </p>
          <div className="inline-flex rounded-md border border-paper-line bg-white p-0.5 text-xs font-semibold">
            {(["cm", "in"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => switchUnit(option)}
                className={clsx(
                  "rounded px-2.5 py-1 uppercase transition",
                  unit === option ? "bg-brand text-white" : "text-ink-soft",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        {clientError && <ErrorNote error={new Error(clientError)} />}
        <ErrorNote error={add.error} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {MEASUREMENT_FIELDS.map((f) => {
            const displayUnit = f.unit === "kg" ? "kg" : unit;
            return (
              <Field
                key={f.key}
                label={`${f.label} (${displayUnit})`}
                hint={f.hint}
                error={fieldErrors[f.key]}
              >
                <Input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={values[f.key] ?? ""}
                  onChange={(e) => {
                    setValues({ ...values, [f.key]: e.target.value });
                    if (fieldErrors[f.key]) {
                      const next = { ...fieldErrors };
                      delete next[f.key];
                      setFieldErrors(next);
                    }
                  }}
                />
              </Field>
            );
          })}
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={add.isPending}>Save measurements</Button>
        </div>
      </form>
    </Modal>
  );
}
