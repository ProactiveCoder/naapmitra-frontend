"use client";

import { RotateCcw } from "lucide-react";
import { DIMENSION_LABEL } from "@/lib/measurements";
import { formatMeasurement, type LengthUnit } from "@/lib/measurement-units";
import type { DimensionDetail } from "@/lib/types";

/**
 * Interactive yellow measuring tape for WHAT-IF inspection only.
 * - Tape yellow (#F4C430) is used strictly here.
 * - Never saves over profile measurements and never runs a second sizing engine.
 * - Shows where the dragged value sits against the backend's returned range.
 */
export function LiveTape({
  detail,
  whatIfValueCm,
  unit,
  onChange,
  onReset,
}: {
  detail: DimensionDetail;
  whatIfValueCm: number;
  unit: LengthUnit;
  onChange: (nextCm: number) => void;
  onReset: () => void;
}) {
  const { min, max } = detail.size_range;
  const savedCm = detail.your_value_cm;
  const isDirty = Math.abs(whatIfValueCm - savedCm) >= 0.05;

  const span = Math.max((max - min) * 1.4, 10);
  const lo = Math.max(10, Math.floor(Math.min(min, savedCm, whatIfValueCm) - span * 0.6));
  const hi = Math.ceil(Math.max(max, savedCm, whatIfValueCm) + span * 0.6);
  const pct = (n: number) => `${Math.max(0, Math.min(100, ((n - lo) / (hi - lo)) * 100))}%`;

  const dimLabel = DIMENSION_LABEL[detail.dimension] ?? detail.dimension;
  const cmpNote = !isDirty
    ? detail.status === "within_range"
      ? `Inside ${min}–${max} cm (saved)`
      : detail.status === "above_range"
        ? `${detail.gap_cm} cm over ${max} cm (saved)`
        : `${detail.gap_cm} cm under ${min} cm (saved)`
    : whatIfValueCm < min
      ? `What-if: ${(min - whatIfValueCm).toFixed(1)} cm under ${min} cm`
      : whatIfValueCm > max
        ? `What-if: ${(whatIfValueCm - max).toFixed(1)} cm over ${max} cm`
        : `What-if: inside ${min}–${max} cm`;

  const tickMarks = [lo, Math.round((lo + hi) / 2), hi];

  return (
    <div className="space-y-2.5 rounded-xl border border-paper-line bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[.12em] text-ink-mute">
            {dimLabel} tape · What-if preview (not saved)
          </p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
            {formatMeasurement(whatIfValueCm, "cm", unit)}
            {isDirty && (
              <span className="ml-2 text-xs font-normal text-ink-mute">
                (saved: {formatMeasurement(savedCm, "cm", unit)})
              </span>
            )}
          </p>
        </div>
        {isDirty && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-md border border-paper-line bg-paper px-2.5 py-1 text-xs font-semibold text-brand hover:border-brand"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
          </button>
        )}
      </div>

      {/* Measuring tape strip — ONLY place tape yellow #F4C430 is used */}
      <div className="relative h-12 select-none overflow-hidden rounded-md border border-ink bg-tape">
        {/* Range highlight bracket from backend */}
        <div
          aria-hidden
          className="absolute inset-y-0 border-x-2 border-brand bg-brand/15"
          style={{ left: pct(min), width: `calc(${pct(max)} - ${pct(min)})` }}
        />

        {/* Tick marks */}
        <div aria-hidden className="ruler absolute inset-x-0 bottom-0 text-ink/70" />

        {/* Saved value ghost pin */}
        {isDirty && (
          <div
            aria-hidden
            className="absolute inset-y-0 w-0.5 border-l border-dashed border-ink/70"
            style={{ left: pct(savedCm) }}
          />
        )}

        {/* Native accessible range slider overlaid cleanly */}
        <input
          type="range"
          min={lo}
          max={hi}
          step={0.5}
          value={whatIfValueCm}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={`What-if ${dimLabel} measurement preview (not saved)`}
          className="tape-range absolute inset-0 h-full w-full"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-mute">
        <span className="tabular-nums">{formatMeasurement(tickMarks[0], "cm", unit)}</span>
        <span className="font-semibold text-ink-soft">{cmpNote}</span>
        <span className="tabular-nums">{formatMeasurement(tickMarks[2], "cm", unit)}</span>
      </div>
    </div>
  );
}
