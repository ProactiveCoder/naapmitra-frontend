import clsx from "clsx";
import type { DimensionDetail, GarmentDimensionComparison } from "@/lib/types";
import { DIMENSION_LABEL } from "@/lib/measurements";

/** Shows where your measurement (or target garment range) sits against the size's range. */
export function RangeBar({ d }: { d: DimensionDetail }) {
  const isGarment = d.measurement_basis === "garment";
  const { min, max } = d.size_range;
  const value = d.used_value_cm;
  const tMin = d.target_range_cm?.min ?? value;
  const tMax = d.target_range_cm?.max ?? value;
  const pad = Math.max((max - min) * 0.6, 3);
  const lo = Math.min(min, tMin, value) - pad;
  const hi = Math.max(max, tMax, value) + pad;
  const pct = (n: number) => `${((n - lo) / (hi - lo)) * 100}%`;
  const inside = d.status === "within_range";

  const verdict = inside
    ? isGarment ? "Overlaps your target garment range" : "Inside this size’s range"
    : d.status === "below_range"
      ? `${d.gap_cm.toFixed(1)} cm under ${isGarment ? "target" : "this size’s range"}`
      : `${d.gap_cm.toFixed(1)} cm over ${isGarment ? "target" : "this size’s range"}`;

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">{DIMENSION_LABEL[d.dimension] ?? d.dimension}</span>
        <span className="tabular-nums text-ink-soft">
          {d.your_value_cm} cm body
          {!isGarment && d.used_value_cm !== d.your_value_cm && (
            <span className="text-ink-mute"> (fit-adjusted {d.used_value_cm})</span>
          )}
          {isGarment && d.ease_range_cm && d.target_range_cm && (
            <span className="text-ink-mute">
              {" "}→ target {d.target_range_cm.min}–{d.target_range_cm.max} cm (ease {d.ease_range_cm.min_cm >= 0 ? "+" : ""}{d.ease_range_cm.min_cm} to {d.ease_range_cm.max_cm >= 0 ? "+" : ""}{d.ease_range_cm.max_cm})
            </span>
          )}
        </span>
      </div>
      <div
        className="relative h-3 rounded-sm bg-paper-line"
        role="img"
        aria-label={`${DIMENSION_LABEL[d.dimension] ?? d.dimension}: size range ${min} to ${max} cm. ${verdict}.`}
      >
        <div
          className="absolute inset-y-0 rounded-sm bg-tape"
          style={{ left: pct(min), width: `calc(${pct(max)} - ${pct(min)})` }}
        />
        {isGarment && d.target_range_cm ? (
          <div
            className={clsx(
              "absolute inset-y-[-2px] rounded-sm border-2",
              inside ? "border-brand bg-brand/25" : "border-danger bg-danger/20",
            )}
            style={{
              left: pct(tMin),
              width: `max(6px, calc(${pct(tMax)} - ${pct(tMin)}))`,
            }}
          />
        ) : (
          <div
            className={clsx("absolute -inset-y-1 w-0.5 rounded", inside ? "bg-ink" : "bg-danger")}
            style={{ left: pct(value) }}
          />
        )}
      </div>
      <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-ink-mute">
        <span>
          {min} cm
          {isGarment && d.input_mode === "flat_width" && d.raw_size_range && (
            <span> ({d.raw_size_range.min} flat)</span>
          )}
        </span>
        <span className={clsx(!inside && "text-danger")}>{verdict}</span>
        <span>
          {max} cm
          {isGarment && d.input_mode === "flat_width" && d.raw_size_range && (
            <span> ({d.raw_size_range.max} flat)</span>
          )}
        </span>
      </div>
    </div>
  );
}

/** Reuses the tape-ruler visual for direct garment-to-garment comparisons (zero ease). */
export function GarmentRangeBar({ d }: { d: GarmentDimensionComparison }) {
  const { min, max } = d.chart_range_cm;
  const value = d.your_shirt_cm;
  const pad = Math.max((max - min) * 0.7, Math.abs(d.signed_diff_cm) + 2, 3);
  const lo = Math.min(min, value) - pad;
  const hi = Math.max(max, value) + pad;
  const pct = (n: number) => `${((n - lo) / (hi - lo)) * 100}%`;
  const ok = d.status === "exact_match" || d.status === "within_tolerance";

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold text-ink">{DIMENSION_LABEL[d.dimension] ?? d.dimension}</span>
        <span className="tabular-nums text-xs text-ink-soft">
          Your shirt: <strong>{d.your_shirt_cm} cm</strong>
          {d.dimension === "chest" && (
            <span className="text-ink-mute"> ({d.your_shirt_raw_cm} cm flat × 2)</span>
          )}
        </span>
      </div>
      <div
        className="relative h-3.5 rounded-sm bg-paper-line"
        role="img"
        aria-label={d.message}
      >
        {/* Chart size range band */}
        <div
          className="absolute inset-y-0 rounded-sm bg-tape"
          style={{ left: pct(min), width: `max(6px, calc(${pct(max)} - ${pct(min)}))` }}
        />
        {/* User's saved shirt marker */}
        <div
          className={clsx("absolute -inset-y-1 w-1 rounded-sm", ok ? "bg-brand" : "bg-danger")}
          style={{ left: pct(value) }}
        />
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <span className="tabular-nums text-ink-mute">
          {min} cm{d.chart_input_mode === "flat_width" ? ` (${d.chart_raw_range_cm.min} flat)` : ""}
        </span>
        <span className={clsx("font-medium", d.status === "exact_match" ? "text-verified" : d.status === "within_tolerance" ? "text-brand" : "text-danger")}>
          {d.message}
        </span>
        <span className="tabular-nums text-ink-mute">
          {max} cm{d.chart_input_mode === "flat_width" ? ` (${d.chart_raw_range_cm.max} flat)` : ""}
        </span>
      </div>
    </div>
  );
}
