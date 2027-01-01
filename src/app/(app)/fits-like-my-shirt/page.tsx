"use client";

import clsx from "clsx";
import { ArrowLeft, ArrowRight, Check, Pencil, Plus, Ruler, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ShirtMeasureIllustration } from "@/components/garment-illustrations";
import { GarmentRangeBar } from "@/components/range-bar";
import { useToast } from "@/components/providers";
import {
  Badge, Button, ConfirmDialog, ErrorNote, Field, Input, PageHeader, Select, Spinner, Textarea,
} from "@/components/ui";
import { ApiError } from "@/lib/api";
import { cap } from "@/lib/format";
import {
  useCategories, useCompareGarment, useDeleteGarment,
  useSaveGarment, useSaveGarmentFeedback, useSavedGarments,
} from "@/lib/hooks";
import {
  cmToIn, formatMeasurement, getDisplayBounds, inToCm,
  readStoredUnit, toCanonicalValue, writeStoredUnit, type LengthUnit,
} from "@/lib/measurement-units";
import type {
  FitRating, GarmentChartMatch, SavedGarment,
} from "@/lib/types";

type ViewMode = "list" | "wizard" | "results";
type WizardStep = 1 | 2 | 3 | 4;

const BOUNDS = {
  flat_chest_cm: { min: 25, max: 100, label: "Flat chest width" },
  shoulder_cm: { min: 25, max: 75, label: "Shoulder width" },
  length_cm: { min: 40, max: 120, label: "Shirt length" },
};

function signalText(label: "high" | "medium" | "low") {
  if (label === "high") return "Strong match";
  if (label === "medium") return "Moderate match";
  return "Weak match";
}

export default function FitsLikeMyShirtPage() {
  const toast = useToast();
  const categories = useCategories();
  const garments = useSavedGarments();
  const remove = useDeleteGarment();

  const [view, setView] = useState<ViewMode>("list");
  const [unit, setUnit] = useState<LengthUnit>("cm");
  const [editing, setEditing] = useState<SavedGarment | null>(null);
  const [deleting, setDeleting] = useState<SavedGarment | null>(null);
  const [activeGarment, setActiveGarment] = useState<SavedGarment | null>(null);

  useEffect(() => {
    setUnit(readStoredUnit());
  }, []);

  function changeUnit(next: LengthUnit) {
    setUnit(next);
    writeStoredUnit(next);
  }

  const topCategories = useMemo(
    () => (categories.data ?? []).filter((c) => c.kind === "top"),
    [categories.data],
  );

  function startNew() {
    setEditing(null);
    setView("wizard");
  }

  function startEdit(garment: SavedGarment) {
    setEditing(garment);
    setView("wizard");
  }

  function startCompare(garment: SavedGarment) {
    setActiveGarment(garment);
    setView("results");
  }

  if (view === "wizard") {
    return (
      <GarmentWizard
        key={editing ? `edit-${editing.id}-${editing.updated_at}` : "new"}
        garment={editing}
        topCategories={topCategories}
        unit={unit}
        onUnitChange={changeUnit}
        onCancel={() => setView("list")}
        onSaved={(saved) => {
          toast(editing ? "Shirt updated." : "Shirt saved.");
          setActiveGarment(saved);
          setView("results");
        }}
      />
    );
  }

  if (view === "results" && activeGarment) {
    return (
      <GarmentResults
        key={activeGarment.id}
        garment={activeGarment}
        unit={unit}
        onBack={() => setView("list")}
        onEdit={() => startEdit(activeGarment)}
        onMeasureAnother={startNew}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl pb-24">
      <PageHeader
        title="Fits like my shirt"
        description="Measure a shirt or T-shirt you already love wearing. We match it directly to verified garment charts — no body profile or body ease needed."
        actions={
          <UnitToggle unit={unit} onChange={changeUnit} />
        }
      />

      <ErrorNote error={garments.error ?? categories.error} />
      {(garments.isLoading || categories.isLoading) && <Spinner label="Loading your saved shirts" />}

      {garments.data && garments.data.length === 0 && (
        <section className="space-y-6 rounded-2xl border border-paper-line bg-white p-6 sm:p-8">
          <ShirtMeasureIllustration step="overview" />
          <div className="space-y-2 text-center">
            <h2 className="font-display text-2xl font-bold text-ink">No saved shirts yet</h2>
            <p className="mx-auto max-w-md text-sm leading-6 text-ink-soft">
              All you need is a flat measuring tape and one well-fitting shirt or T-shirt. We’ll guide you step by step — takes about 60 seconds.
            </p>
          </div>
          <div className="flex justify-center">
            <Button onClick={startNew} disabled={topCategories.length === 0}>
              <Plus className="h-4 w-4" aria-hidden /> Measure a favourite shirt
            </Button>
          </div>
        </section>
      )}

      {garments.data && garments.data.length > 0 && (
        <section className="relative pt-4" aria-label="Saved garments on hanging labels">
          {/* Thin hanger rail line */}
          <div aria-hidden className="h-1 w-full rounded-full bg-ink" />
          <div className="grid gap-6 pt-1 sm:grid-cols-2">
            {garments.data.map((g) => (
              <article key={g.id} className="group flex flex-col items-center">
                {/* Hanging cord */}
                <div aria-hidden className="h-6 w-px bg-ink" />
                <div
                  className="relative w-full space-y-3 border border-paper-line bg-white px-5 pb-5 pt-7 motion-safe:origin-top motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-rotate-[0.8deg]"
                  style={{ clipPath: "polygon(10% 0%, 90% 0%, 100% 10%, 100% 100%, 0% 100%, 0% 10%)" }}
                >
                  {/* Eyelet hole */}
                  <span aria-hidden className="absolute left-1/2 top-2.5 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-ink bg-paper" />

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[.14em] text-ink-mute">
                        {g.category.name}{g.brand_name ? ` · ${g.brand_name}` : ""}{g.size_label ? ` · ${g.size_label}` : ""}
                      </p>
                      <h2 className="mt-0.5 font-display text-lg font-bold text-ink">{g.name}</h2>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <Button variant="ghost" aria-label={`Edit ${g.name}`} onClick={() => startEdit(g)}>
                        <Pencil className="h-4 w-4" aria-hidden />
                      </Button>
                      <Button variant="ghost" aria-label={`Delete ${g.name}`} onClick={() => setDeleting(g)}>
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </Button>
                    </div>
                  </div>

                  <dl className="stitch flex flex-wrap gap-x-5 gap-y-1 pt-3 text-sm tabular-nums text-ink-soft">
                    <div>
                      <dt className="inline text-ink-mute">Flat chest: </dt>
                      <dd className="inline font-semibold text-ink">
                        {formatMeasurement(g.flat_chest_cm, "cm", unit)}
                      </dd>
                    </div>
                    {g.shoulder_cm !== null && (
                      <div>
                        <dt className="inline text-ink-mute">Shoulder: </dt>
                        <dd className="inline font-medium text-ink">{formatMeasurement(g.shoulder_cm, "cm", unit)}</dd>
                      </div>
                    )}
                    {g.length_cm !== null && (
                      <div>
                        <dt className="inline text-ink-mute">Length: </dt>
                        <dd className="inline font-medium text-ink">{formatMeasurement(g.length_cm, "cm", unit)}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => startCompare(g)}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-deep"
                    >
                      <Ruler className="h-4 w-4" aria-hidden /> Compare with verified brands
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Fixed bottom primary action on mobile */}
      <div className="fixed inset-x-0 bottom-[57px] z-20 border-t border-paper-line bg-white px-4 py-3 lg:bottom-0">
        <div className="mx-auto max-w-2xl">
          <Button
            className="w-full py-3 text-base font-bold"
            onClick={startNew}
            disabled={topCategories.length === 0}
          >
            <Plus className="h-5 w-5" aria-hidden /> Measure a favourite shirt
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => { setDeleting(null); remove.reset(); }}
        title={`Delete “${deleting?.name ?? "shirt"}”?`}
        body="Removes this saved shirt and any linked match feedback."
        loading={remove.isPending}
        error={remove.error}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast("Saved shirt deleted.");
              setDeleting(null);
            },
          })
        }
      />
    </div>
  );
}

function UnitToggle({ unit, onChange }: { unit: LengthUnit; onChange: (u: LengthUnit) => void }) {
  return (
    <div className="inline-flex rounded-md border border-paper-line bg-white p-0.5 text-xs font-bold" role="group" aria-label="Unit">
      {(["cm", "in"] as const).map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={clsx(
            "rounded px-2.5 py-1.5 uppercase transition",
            unit === opt ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function GarmentWizard({
  garment,
  topCategories,
  unit,
  onUnitChange,
  onCancel,
  onSaved,
}: {
  garment: SavedGarment | null;
  topCategories: Array<{ id: number; name: string }>;
  unit: LengthUnit;
  onUnitChange: (u: LengthUnit) => void;
  onCancel: () => void;
  onSaved: (saved: SavedGarment) => void;
}) {
  const save = useSaveGarment(garment?.id);
  const [step, setStep] = useState<WizardStep>(1);
  const [categoryId, setCategoryId] = useState(
    String(garment?.category.id ?? topCategories[0]?.id ?? ""),
  );
  const [name, setName] = useState(garment?.name ?? "");
  const [brandName, setBrandName] = useState(garment?.brand_name ?? "");
  const [sizeLabel, setSizeLabel] = useState(garment?.size_label ?? "");
  const [notes, setNotes] = useState(garment?.notes ?? "");

  const fmtInit = (cm: number | null | undefined) =>
    cm == null ? "" : String(unit === "in" ? cmToIn(cm) : Number(cm.toFixed(1)));

  const [flatChest, setFlatChest] = useState(fmtInit(garment?.flat_chest_cm));
  const [shoulder, setShoulder] = useState(fmtInit(garment?.shoulder_cm));
  const [length, setLength] = useState(fmtInit(garment?.length_cm));
  const [stepError, setStepError] = useState<string | null>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => setKeyboardOpen(vv.height < 520);
    onResize();
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  function switchUnit(next: LengthUnit) {
    if (next === unit) return;
    const convert = (raw: string) => {
      const t = raw.trim();
      if (!t) return "";
      const n = Number(t);
      if (Number.isNaN(n)) return t;
      const cm = unit === "in" ? inToCm(n) : n;
      return String(next === "in" ? cmToIn(cm) : Number(cm.toFixed(1)));
    };
    setFlatChest(convert(flatChest));
    setShoulder(convert(shoulder));
    setLength(convert(length));
    setStepError(null);
    onUnitChange(next);
  }

  function validateRange(raw: string, key: keyof typeof BOUNDS, required: boolean): number | null {
    const trimmed = raw.trim();
    if (!trimmed) {
      if (required) {
        setStepError(`${BOUNDS[key].label} is required so we never guess from shoulder or length alone.`);
      }
      return null;
    }
    const n = Number(trimmed);
    if (Number.isNaN(n)) {
      setStepError(`Enter a valid number for ${BOUNDS[key].label.toLowerCase()}.`);
      return null;
    }
    const canonical = toCanonicalValue(n, "cm", unit);
    if (canonical < BOUNDS[key].min || canonical > BOUNDS[key].max) {
      const b = getDisplayBounds(BOUNDS[key].min, BOUNDS[key].max, "cm", unit);
      setStepError(`${BOUNDS[key].label} should be between ${b.min} and ${b.max} ${b.unit}.`);
      return null;
    }
    return canonical;
  }

  function goNext() {
    setStepError(null);
    if (step === 1) {
      if (!categoryId) { setStepError("Choose a garment type."); return; }
      if (!name.trim()) { setStepError("Give this shirt a short name so you can find it later."); return; }
      setStep(2);
    } else if (step === 2) {
      const val = validateRange(flatChest, "flat_chest_cm", true);
      if (val === null) return;
      setStep(3);
    } else if (step === 3) {
      if (shoulder.trim() && validateRange(shoulder, "shoulder_cm", false) === null) return;
      setStep(4);
    } else if (step === 4) {
      const chestVal = validateRange(flatChest, "flat_chest_cm", true);
      if (chestVal === null) { setStep(2); return; }
      const shoulderVal = shoulder.trim() ? validateRange(shoulder, "shoulder_cm", false) : null;
      if (shoulder.trim() && shoulderVal === null) { setStep(3); return; }
      const lengthVal = length.trim() ? validateRange(length, "length_cm", false) : null;
      if (length.trim() && lengthVal === null) return;

      save.mutate(
        {
          category_id: Number(categoryId),
          name: name.trim(),
          brand_name: brandName.trim() || null,
          size_label: sizeLabel.trim() || null,
          flat_chest_cm: chestVal,
          shoulder_cm: shoulderVal,
          length_cm: lengthVal,
          notes: notes.trim() || null,
        },
        { onSuccess: onSaved },
      );
    }
  }

  const parsedChestCm = useMemo(() => {
    const n = Number(flatChest.trim());
    if (!flatChest.trim() || Number.isNaN(n) || n <= 0) return null;
    return toCanonicalValue(n, "cm", unit);
  }, [flatChest, unit]);

  const progressPct = `${(step / 4) * 100}%`;

  return (
    <div className={clsx("mx-auto max-w-xl space-y-6", keyboardOpen ? "pb-8" : "pb-36")}>
      {/* Top step bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => (step === 1 ? onCancel() : setStep((step - 1) as WizardStep))}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> {step === 1 ? "Cancel" : "Back"}
        </button>
        <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-ink-mute">
          Step {step} of 4
        </span>
        <UnitToggle unit={unit} onChange={switchUnit} />
      </div>

      {/* Solid flat progress bar (zero gradients) */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-paper-line" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={4}>
        <div className="h-full bg-brand transition-all duration-200" style={{ width: progressPct }} />
      </div>

      <ErrorNote error={stepError ? new Error(stepError) : save.error} />

      {step === 1 && (
        <section className="space-y-5">
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
              Which shirt fits you best?
            </h1>
            <p className="text-sm text-ink-soft">
              No body measurements needed. Pick a shirt or T-shirt you already enjoy wearing.
            </p>
          </div>
          <Field label="Garment type">
            <Select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {topCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Name this shirt" hint="Example: Navy Oxford shirt or Black everyday tee">
            <Input
              required
              maxLength={120}
              placeholder="My navy Oxford shirt"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Brand (optional)">
              <Input maxLength={100} placeholder="Uniqlo" value={brandName} onChange={(e) => setBrandName(e.target.value)} />
            </Field>
            <Field label="Tag size (optional)">
              <Input maxLength={20} placeholder="M" value={sizeLabel} onChange={(e) => setSizeLabel(e.target.value)} />
            </Field>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-5">
          <ShirtMeasureIllustration step="flat_chest" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-ink">Flat chest width</h1>
              <Badge tone="warn">Required</Badge>
            </div>
            <p className="text-sm leading-6 text-ink-soft">
              Lay the shirt flat and smooth out wrinkles. Measure straight across from armpit seam to armpit seam, about 2 cm below the sleeve join.
            </p>
          </div>
          <Field label={`Flat chest (${unit})`}>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease flat chest by 0.5"
                onClick={() => {
                  const base = Number(flatChest) || (unit === "in" ? 20.5 : 52);
                  setFlatChest(String(Number(Math.max(1, base - 0.5).toFixed(1))));
                  setStepError(null);
                }}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-paper-line bg-white text-xl font-bold text-ink hover:border-brand"
              >
                −
              </button>
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                className="py-3 text-center text-lg font-semibold tabular-nums"
                placeholder={unit === "in" ? "20.5" : "52.0"}
                value={flatChest}
                onChange={(e) => { setFlatChest(e.target.value); setStepError(null); }}
              />
              <button
                type="button"
                aria-label="Increase flat chest by 0.5"
                onClick={() => {
                  const base = Number(flatChest) || (unit === "in" ? 20.5 : 52);
                  setFlatChest(String(Number((base + 0.5).toFixed(1))));
                  setStepError(null);
                }}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-paper-line bg-white text-xl font-bold text-ink hover:border-brand"
              >
                +
              </button>
            </div>
          </Field>
          {parsedChestCm !== null && (
            <p className="rounded-lg border border-paper-line bg-brand-soft px-3.5 py-2.5 text-sm font-medium text-brand">
              Full chest circumference (×2): <strong>{formatMeasurement(parsedChestCm * 2, "cm", unit)}</strong>
              {unit === "in" && <span className="ml-1 text-xs font-normal text-ink-soft">({(parsedChestCm * 2).toFixed(1)} cm)</span>}
            </p>
          )}
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5">
          <ShirtMeasureIllustration step="shoulder" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-ink">Shoulder width</h1>
              <Badge>Optional</Badge>
            </div>
            <p className="text-sm leading-6 text-ink-soft">
              Turn the shirt face down. Measure straight across from the left shoulder seam tip to the right shoulder seam tip. Adding shoulder enables a stronger match signal.
            </p>
          </div>
          <Field label={`Shoulder (${unit})`} hint="Leave blank to skip">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease shoulder by 0.5"
                onClick={() => {
                  const base = Number(shoulder) || (unit === "in" ? 17.5 : 45);
                  setShoulder(String(Number(Math.max(1, base - 0.5).toFixed(1))));
                  setStepError(null);
                }}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-paper-line bg-white text-xl font-bold text-ink hover:border-brand"
              >
                −
              </button>
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                className="py-3 text-center text-lg font-semibold tabular-nums"
                placeholder={unit === "in" ? "17.7" : "45.0"}
                value={shoulder}
                onChange={(e) => { setShoulder(e.target.value); setStepError(null); }}
              />
              <button
                type="button"
                aria-label="Increase shoulder by 0.5"
                onClick={() => {
                  const base = Number(shoulder) || (unit === "in" ? 17.5 : 45);
                  setShoulder(String(Number((base + 0.5).toFixed(1))));
                  setStepError(null);
                }}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-paper-line bg-white text-xl font-bold text-ink hover:border-brand"
              >
                +
              </button>
            </div>
          </Field>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-5">
          <ShirtMeasureIllustration step="length" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-ink">Shirt length & notes</h1>
              <Badge>Optional</Badge>
            </div>
            <p className="text-sm leading-6 text-ink-soft">
              Measure straight down from the highest point next to the collar seam to the bottom hem. Never compared to your body height.
            </p>
          </div>
          <Field label={`Length (${unit})`} hint="Leave blank to skip">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease length by 0.5"
                onClick={() => {
                  const base = Number(length) || (unit === "in" ? 28.5 : 73);
                  setLength(String(Number(Math.max(1, base - 0.5).toFixed(1))));
                  setStepError(null);
                }}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-paper-line bg-white text-xl font-bold text-ink hover:border-brand"
              >
                −
              </button>
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                className="py-3 text-center text-lg font-semibold tabular-nums"
                placeholder={unit === "in" ? "28.7" : "73.0"}
                value={length}
                onChange={(e) => { setLength(e.target.value); setStepError(null); }}
              />
              <button
                type="button"
                aria-label="Increase length by 0.5"
                onClick={() => {
                  const base = Number(length) || (unit === "in" ? 28.5 : 73);
                  setLength(String(Number((base + 0.5).toFixed(1))));
                  setStepError(null);
                }}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-paper-line bg-white text-xl font-bold text-ink hover:border-brand"
              >
                +
              </button>
            </div>
          </Field>
          <Field label="Notes (optional)">
            <Textarea maxLength={1000} placeholder="Slightly boxy fit, shrunk once…" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
        </section>
      )}

      {/* Action bar: fixed when full screen, flows inline when soft keyboard shrinks viewport */}
      <div
        className={clsx(
          "border-t border-paper-line bg-white px-4 py-3",
          keyboardOpen
            ? "static mt-4 rounded-xl border"
            : "fixed inset-x-0 bottom-[57px] z-20 lg:bottom-0",
        )}
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          {step === 3 && (
            <Button type="button" variant="secondary" className="shrink-0 py-3" onClick={() => { setShoulder(""); setStep(4); }}>
              Skip
            </Button>
          )}
          <Button type="button" className="min-w-0 flex-1 py-3 text-base font-bold" loading={save.isPending} onClick={goNext}>
            {step === 1 && <>Next: Flat chest <ArrowRight className="h-4 w-4 shrink-0" aria-hidden /></>}
            {step === 2 && <>Next: Shoulder <ArrowRight className="h-4 w-4 shrink-0" aria-hidden /></>}
            {step === 3 && <>Next: Length <ArrowRight className="h-4 w-4 shrink-0" aria-hidden /></>}
            {step === 4 && <>{garment ? "Save & compare" : "Save & find my size"} <Check className="h-4 w-4 shrink-0" aria-hidden /></>}
          </Button>
        </div>
      </div>
    </div>
  );
}

function GarmentResults({
  garment,
  unit,
  onBack,
  onEdit,
  onMeasureAnother,
}: {
  garment: SavedGarment;
  unit: LengthUnit;
  onBack: () => void;
  onEdit: () => void;
  onMeasureAnother: () => void;
}) {
  const compare = useCompareGarment(garment.id);

  useEffect(() => {
    compare.mutate({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [garment.id]);

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-28">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Saved shirts
        </button>
        <Button variant="secondary" onClick={onEdit}>
          <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit {garment.name}
        </Button>
      </div>

      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{garment.name}</h1>
        <p className="mt-1 text-sm tabular-nums text-ink-soft">
          {garment.category.name} · Flat chest {formatMeasurement(garment.flat_chest_cm, "cm", unit)} ({formatMeasurement(garment.chest_circumference_cm, "cm", unit)} circ)
          {garment.shoulder_cm !== null ? ` · Shoulder ${formatMeasurement(garment.shoulder_cm, "cm", unit)}` : ""}
          {garment.length_cm !== null ? ` · Length ${formatMeasurement(garment.length_cm, "cm", unit)}` : ""}
        </p>
      </div>

      {compare.isPending && <Spinner label="Comparing with verified garment charts" />}

      {compare.error && (
        <section className="rounded-2xl border border-paper-line bg-white p-6">
          {compare.error instanceof ApiError && compare.error.status === 404 ? (
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-ink">
                No verified garment charts for {garment.category.name} yet
              </h2>
              <p className="text-sm leading-6 text-ink-soft">
                Fits Like My Shirt compares only against verified garment-measurement charts (never body charts). We will not guess a size.
              </p>
            </div>
          ) : (
            <ErrorNote error={compare.error} />
          )}
        </section>
      )}

      {compare.data && (
        <div aria-live="polite" className="space-y-6">
          <p className="rounded-lg border border-paper-line bg-paper px-3.5 py-2.5 text-xs leading-5 text-ink-soft">
            Direct garment-to-garment comparison — <strong>no body ease added</strong>. Hand-measuring tolerance: <strong>{compare.data.tolerance_cm} cm</strong>.
          </p>

          {compare.data.matches.map((m) => (
            <GarmentMatchBlock key={m.chart_id} garmentId={garment.id} match={m} />
          ))}

          {compare.data.skipped_charts.length > 0 && (
            <section className="rounded-xl border border-paper-line bg-white p-4 text-xs text-ink-soft">
              <p className="font-semibold text-ink">Skipped charts (missing chest data)</p>
              <ul className="mt-1.5 space-y-1">
                {compare.data.skipped_charts.map((s) => (
                  <li key={s.chart_id}>• {s.brand}: {s.reason}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-[57px] z-20 border-t border-paper-line bg-white px-4 py-3 lg:bottom-0">
        <div className="mx-auto max-w-2xl">
          <Button variant="secondary" className="w-full py-3 font-bold" onClick={onMeasureAnother}>
            <Plus className="h-4 w-4" aria-hidden /> Measure another shirt
          </Button>
        </div>
      </div>
    </div>
  );
}

function GarmentMatchBlock({ garmentId, match }: { garmentId: number; match: GarmentChartMatch }) {
  const toast = useToast();
  const feedback = useSaveGarmentFeedback(garmentId);
  const [hasTried, setHasTried] = useState(Boolean(match.existing_feedback));
  const [selectedFit, setSelectedFit] = useState<FitRating | null>(match.existing_feedback?.fit ?? null);
  const [comment, setComment] = useState(match.existing_feedback?.comment ?? "");
  const [savedFb, setSavedFb] = useState(match.existing_feedback);

  const tone = match.confidence_label === "high" ? "good" : match.confidence_label === "medium" ? "warn" : "bad";

  function submitFeedback(fit: FitRating) {
    setSelectedFit(fit);
    feedback.mutate(
      {
        chart_id: match.chart_id,
        chart_revision: match.chart_revision,
        recommended_size: match.recommended_size,
        has_tried: true,
        fit,
        comment: comment.trim() || null,
      },
      {
        onSuccess: (fb) => {
          setSavedFb(fb);
          toast("Thanks — your fit feedback was saved.");
        },
      },
    );
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-paper-line bg-white">
      {/* Flat solid indigo band with large tape-yellow size — zero gradients */}
      <div className="flex flex-wrap items-end justify-between gap-4 bg-brand p-5 text-white sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-white/70">
            {match.brand.name} · {cap(match.fit_label)} fit · v{match.chart_revision}
          </p>
          <p className="mt-1 font-display text-6xl font-bold leading-none text-tape">
            {match.recommended_size}
          </p>
        </div>
        <div className="text-right">
          <Badge tone={tone}>{signalText(match.confidence_label)}</Badge>
          <p className="mt-1.5 text-xs text-white/75">
            Compared: {match.compared_dimensions.join(", ")}
          </p>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        <p className="text-sm font-medium leading-6 text-ink">{match.summary}</p>

        {match.chest_only_note && (
          <p className="rounded-lg border border-tape-deep/40 bg-tape-wash px-3.5 py-2.5 text-xs font-medium text-ink">
            {match.chest_only_note}
          </p>
        )}

        {/* Reused tape ruler bars */}
        <div className="space-y-5">
          {match.dimensions.map((d) => (
            <GarmentRangeBar key={d.dimension} d={d} />
          ))}
        </div>

        {(match.missing_from_chart.length > 0 || match.missing_from_garment.length > 0) && (
          <div className="space-y-1 border-t border-paper-line pt-4 text-xs text-ink-mute">
            {match.missing_from_chart.map((dim) => (
              <p key={`mc-${dim}`}>• {cap(dim)} is not listed on this chart.</p>
            ))}
            {match.missing_from_garment.map((dim) => (
              <p key={`mg-${dim}`}>• Add {dim} to your saved shirt to compare it too.</p>
            ))}
          </div>
        )}

        {/* Runner-up */}
        {match.runner_up && (
          <div className="border-t border-paper-line pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">Runner-up</p>
            <p className="mt-1 font-display text-lg font-bold text-ink">Size {match.runner_up.size}</p>
            <p className="mt-0.5 text-sm text-ink-soft">{match.runner_up.summary}</p>
          </div>
        )}

        {/* Feedback gated behind "Have you tried this size?" */}
        <div className="space-y-3 border-t border-paper-line pt-4">
          {!hasTried ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-ink">Have you tried {match.brand.name} {match.recommended_size}?</p>
              <Button variant="secondary" onClick={() => setHasTried(true)}>
                Yes, I tried it
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-ink">
                How did {match.brand.name} {match.recommended_size} fit?
              </p>
              <div className="flex flex-wrap gap-2">
                {([
                  ["too_small", "Too tight"],
                  ["about_right", "Right"],
                  ["too_large", "Too loose"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    disabled={feedback.isPending}
                    onClick={() => submitFeedback(value)}
                    className={clsx(
                      "rounded-lg border px-4 py-2 text-sm font-semibold transition",
                      selectedFit === value
                        ? "border-brand bg-brand text-white"
                        : "border-paper-line bg-paper text-ink hover:border-brand",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <Input
                maxLength={1000}
                placeholder="Optional note (e.g. slightly snug across chest)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              {savedFb && (
                <p className="text-xs font-medium text-verified">
                  Saved feedback: {savedFb.fit === "about_right" ? "Right" : savedFb.fit === "too_small" ? "Too tight" : "Too loose"}
                </p>
              )}
              <ErrorNote error={feedback.error} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
