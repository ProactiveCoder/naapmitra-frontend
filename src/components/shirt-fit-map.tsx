"use client";

import type { DimensionDetail } from "@/lib/types";

type ZoneKey = "chest" | "waist" | "shoulder" | "sleeve";

interface ZoneView {
  key: ZoneKey;
  label: string;
  state: "right" | "tight" | "loose" | "not_compared";
  badge: string;
}

function buildZone(key: ZoneKey, label: string, details: DimensionDetail[]): ZoneView {
  const d = details.find((item) => item.dimension === key);
  if (!d) {
    return { key, label, state: "not_compared", badge: "Not compared" };
  }
  if (d.status === "within_range") {
    return { key, label, state: "right", badge: "Right" };
  }
  if (d.status === "above_range") {
    return { key, label, state: "tight", badge: `Tight · ${d.gap_cm} cm` };
  }
  return { key, label, state: "loose", badge: `Loose · ${d.gap_cm} cm` };
}

/**
 * Tailor's flat line-drawing shirt fit map.
 * - Shows ONLY zones backed by the API response; others read "Not compared".
 * - Never relies on colour alone: pairs colour with hatch/dash patterns, arrows, and text.
 * - Zero gradients or glass effects.
 */
export function ShirtFitMap({
  details,
  measurementBasis,
  activeDimension,
  onSelectDimension,
  sizeLabel,
}: {
  details: DimensionDetail[];
  measurementBasis: "body" | "garment";
  activeDimension?: string;
  onSelectDimension?: (dim: string) => void;
  sizeLabel: string;
}) {
  const zones: ZoneView[] = [
    buildZone("shoulder", "Shoulder", details),
    buildZone("chest", "Chest", details),
    buildZone("waist", "Waist", details),
    buildZone("sleeve", "Sleeve", details),
  ];

  const byKey = Object.fromEntries(zones.map((z) => [z.key, z])) as Record<ZoneKey, ZoneView>;

  const colorFor = (state: ZoneView["state"]) => {
    if (state === "right") return "#2F6B4F";
    if (state === "tight") return "#A3293D";
    if (state === "loose") return "#22306B";
    return "#9AA2B1";
  };

  const markerFor = (state: ZoneView["state"]) => {
    if (state === "right") return "✓";
    if (state === "tight") return "»«";
    if (state === "loose") return "«»";
    return "—";
  };

  const basisCaption =
    measurementBasis === "garment"
      ? "Garment-chart fit comparison"
      : "Body-chart range comparison (not exact garment fit)";

  return (
    <figure className="relative rounded-xl border border-paper-line bg-white p-4">
      {/* Pattern-draft corner ticks */}
      <span aria-hidden className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-ink/30" />
      <span aria-hidden className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-ink/30" />
      <span aria-hidden className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-ink/30" />
      <span aria-hidden className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 border-b border-r border-ink/30" />

      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-ink-mute">
        <span className="uppercase tracking-[.12em]">{basisCaption}</span>
        <span>Size {sizeLabel}</span>
      </div>

      <svg
        viewBox="0 0 280 230"
        className="mx-auto h-52 w-full max-w-[280px] sm:h-60"
        role="img"
        aria-label={`Shirt fit map for size ${sizeLabel}. ${zones.map((z) => `${z.label}: ${z.badge}`).join(". ")}.`}
      >
        <defs>
          {/* Redundant hatch pattern for "Tight" so colour is never the only cue */}
          <pattern id="tight-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#A3293D" strokeWidth="1.4" strokeOpacity="0.35" />
          </pattern>
        </defs>

        {/* Quiet chalk grid baseline (subtle pattern-draft feel) */}
        <line x1="140" y1="16" x2="140" y2="212" stroke="#E1E4EA" strokeWidth="1" strokeDasharray="3 4" />

        {/* Flat shirt silhouette */}
        <path
          d="M104 34 L70 48 L24 88 L52 114 L82 88 L82 204 L198 204 L198 88 L228 114 L256 88 L210 48 L176 34 Q140 54 104 34 Z"
          fill="#F6F7F9"
          stroke="#16171B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Fine collar stitch */}
        <path d="M104 34 Q140 66 176 34" fill="none" stroke="#16171B" strokeWidth="1.2" strokeDasharray="3 3" />

        {/* CHEST band */}
        <g
          className={byKey.chest.state !== "not_compared" && onSelectDimension ? "cursor-pointer" : undefined}
          onClick={() => byKey.chest.state !== "not_compared" && onSelectDimension?.("chest")}
        >
          <rect
            x="84"
            y="92"
            width="112"
            height="34"
            fill={byKey.chest.state === "tight" ? "url(#tight-hatch)" : byKey.chest.state === "right" ? "#E3F1EA" : byKey.chest.state === "loose" ? "#EDF0F8" : "transparent"}
            stroke={colorFor(byKey.chest.state)}
            strokeWidth={activeDimension === "chest" ? "2.5" : "1.5"}
            strokeDasharray={byKey.chest.state === "loose" || byKey.chest.state === "not_compared" ? "4 3" : undefined}
            className="motion-safe:transition-colors motion-safe:duration-200"
          />
          <text x="140" y="107" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={colorFor(byKey.chest.state)}>
            {markerFor(byKey.chest.state)} CHEST
          </text>
          <text x="140" y="119" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#16171B">
            {byKey.chest.badge}
          </text>
        </g>

        {/* WAIST band */}
        <g
          className={byKey.waist.state !== "not_compared" && onSelectDimension ? "cursor-pointer" : undefined}
          onClick={() => byKey.waist.state !== "not_compared" && onSelectDimension?.("waist")}
        >
          <rect
            x="84"
            y="148"
            width="112"
            height="32"
            fill={byKey.waist.state === "tight" ? "url(#tight-hatch)" : byKey.waist.state === "right" ? "#E3F1EA" : byKey.waist.state === "loose" ? "#EDF0F8" : "transparent"}
            stroke={colorFor(byKey.waist.state)}
            strokeWidth={activeDimension === "waist" ? "2.5" : "1.5"}
            strokeDasharray={byKey.waist.state === "loose" || byKey.waist.state === "not_compared" ? "4 3" : undefined}
            className="motion-safe:transition-colors motion-safe:duration-200"
          />
          <text x="140" y="162" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={colorFor(byKey.waist.state)}>
            {markerFor(byKey.waist.state)} WAIST
          </text>
          <text x="140" y="174" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#16171B">
            {byKey.waist.badge}
          </text>
        </g>

        {/* SHOULDER seam line */}
        <g
          className={byKey.shoulder.state !== "not_compared" && onSelectDimension ? "cursor-pointer" : undefined}
          onClick={() => byKey.shoulder.state !== "not_compared" && onSelectDimension?.("shoulder")}
        >
          <line
            x1="70"
            y1="48"
            x2="210"
            y2="48"
            stroke={colorFor(byKey.shoulder.state)}
            strokeWidth={activeDimension === "shoulder" ? "3.5" : "2.5"}
            strokeDasharray={byKey.shoulder.state === "loose" || byKey.shoulder.state === "not_compared" ? "4 3" : undefined}
          />
          <circle cx="70" cy="48" r="3.5" fill={colorFor(byKey.shoulder.state)} />
          <circle cx="210" cy="48" r="3.5" fill={colorFor(byKey.shoulder.state)} />
          <rect x="86" y="12" width="108" height="19" rx="3" fill="#FFFFFF" stroke={colorFor(byKey.shoulder.state)} strokeWidth="1" />
          <text x="140" y="25" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={colorFor(byKey.shoulder.state)}>
            {markerFor(byKey.shoulder.state)} {byKey.shoulder.badge}
          </text>
        </g>

        {/* SLEEVE marker on right sleeve */}
        <g
          className={byKey.sleeve.state !== "not_compared" && onSelectDimension ? "cursor-pointer" : undefined}
          onClick={() => byKey.sleeve.state !== "not_compared" && onSelectDimension?.("sleeve")}
        >
          <line
            x1="210"
            y1="48"
            x2="256"
            y2="88"
            stroke={colorFor(byKey.sleeve.state)}
            strokeWidth={activeDimension === "sleeve" ? "3.5" : "2.5"}
            strokeDasharray={byKey.sleeve.state === "loose" || byKey.sleeve.state === "not_compared" ? "4 3" : undefined}
          />
        </g>
      </svg>

      {/* Accessible text legend (never colour alone) */}
      <figcaption className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-paper-line pt-2.5 text-[11px] text-ink-soft">
        <span className="inline-flex items-center gap-1 font-medium text-verified">✓ Right</span>
        <span className="inline-flex items-center gap-1 font-medium text-danger">»« Tight</span>
        <span className="inline-flex items-center gap-1 font-medium text-brand">«» Loose</span>
        <span className="inline-flex items-center gap-1 text-ink-mute">— Not compared</span>
      </figcaption>
    </figure>
  );
}
