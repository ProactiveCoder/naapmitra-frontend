import clsx from "clsx";
import type { DimensionDetail } from "@/lib/types";
import { DIMENSION_LABEL } from "@/lib/measurements";

/** Shows where your measurement sits against the range a size covers, like a tape against a ruler. */
export function RangeBar({ d }: { d: DimensionDetail }) {
  const { min, max } = d.size_range;
  const value = d.used_value_cm;
  const pad = Math.max((max - min) * 0.6, 3);
  const lo = Math.min(min, value) - pad;
  const hi = Math.max(max, value) + pad;
  const pct = (n: number) => `${((n - lo) / (hi - lo)) * 100}%`;
  const inside = d.status === "within_range";

  const verdict = inside
    ? "Inside this size’s range"
    : d.status === "below_range"
      ? `${d.gap_cm.toFixed(1)} cm under this size’s range`
      : `${d.gap_cm.toFixed(1)} cm over this size’s range`;

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">{DIMENSION_LABEL[d.dimension] ?? d.dimension}</span>
        <span className="tabular-nums text-ink-soft">
          {d.your_value_cm} cm
          {d.used_value_cm !== d.your_value_cm && <span className="text-ink-mute"> (fit-adjusted {d.used_value_cm})</span>}
        </span>
      </div>
      <div
        className="relative h-3 rounded-sm bg-paper-line"
        role="img"
        aria-label={`${DIMENSION_LABEL[d.dimension] ?? d.dimension}: ${value} cm, size range ${min} to ${max} cm. ${verdict}.`}
      >
        <div
          className="absolute inset-y-0 rounded-sm bg-tape"
          style={{ left: pct(min), width: `calc(${pct(max)} - ${pct(min)})` }}
        />
        <div
          className={clsx("absolute -inset-y-1 w-0.5 rounded", inside ? "bg-ink" : "bg-danger")}
          style={{ left: pct(value) }}
        />
      </div>
      <div className="mt-1 flex justify-between text-xs text-ink-mute">
        <span>{min} cm</span>
        <span className={clsx(!inside && "text-danger")}>{verdict}</span>
        <span>{max} cm</span>
      </div>
    </div>
  );
}
