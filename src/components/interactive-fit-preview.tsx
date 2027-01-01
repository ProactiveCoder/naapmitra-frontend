"use client";

import clsx from "clsx";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { cmToIn } from "@/lib/measurement-units";

interface SampleSize {
  label: string;
  min: number;
  max: number;
  shoulderDiff: number;
}

const SAMPLE_BRANDS: Record<string, { name: string; sizes: SampleSize[] }> = {
  zara: {
    name: "Zara",
    sizes: [
      { label: "S", min: 88, max: 93, shoulderDiff: 0 },
      { label: "M", min: 94, max: 99, shoulderDiff: 0 },
      { label: "L", min: 100, max: 105, shoulderDiff: 1 },
      { label: "XL", min: 106, max: 112, shoulderDiff: 2 },
    ],
  },
  hm: {
    name: "H&M",
    sizes: [
      { label: "S", min: 90, max: 96, shoulderDiff: 0 },
      { label: "M", min: 97, max: 103, shoulderDiff: 0.5 },
      { label: "L", min: 104, max: 110, shoulderDiff: 1.5 },
    ],
  },
  fabindia: {
    name: "Fabindia",
    sizes: [
      { label: "M", min: 95, max: 101, shoulderDiff: 0.5 },
      { label: "L", min: 102, max: 108, shoulderDiff: 1 },
      { label: "XL", min: 109, max: 115, shoulderDiff: 2 },
    ],
  },
};

function pickSampleSize(sizes: SampleSize[], chest: number): SampleSize {
  let best = sizes[0];
  let bestGap = Number.POSITIVE_INFINITY;
  for (const s of sizes) {
    const gap = chest < s.min ? s.min - chest : chest > s.max ? chest - s.max : 0;
    const midDist = Math.abs(chest - (s.min + s.max) / 2);
    const bestMidDist = Math.abs(chest - (best.min + best.max) / 2);
    if (gap < bestGap || (gap === bestGap && midDist < bestMidDist)) {
      best = s;
      bestGap = gap;
    }
  }
  return best;
}

/**
 * Interactive "The tailor's table" demo for visitors.
 * Uses clearly labelled illustrative sample data — never stored or sent anywhere.
 */
export function InteractiveFitPreview() {
  const [brandKey, setBrandKey] = useState<string>("zara");
  const [fitPref, setFitPref] = useState<"slim" | "regular" | "relaxed">("regular");
  const [chestCm, setChestCm] = useState<number>(97);
  const [unit, setUnit] = useState<"cm" | "in">("cm");

  const brand = SAMPLE_BRANDS[brandKey];
  // Illustrative fit-preference nudge for the sample demo (-1 slim, 0 regular, +2 relaxed)
  const adjustedChest = chestCm + (fitPref === "slim" ? -1 : fitPref === "relaxed" ? 2 : 0);
  const size = useMemo(() => pickSampleSize(brand.sizes, adjustedChest), [brand, adjustedChest]);
  const fmt = (cm: number) => (unit === "in" ? `${cmToIn(cm)} in` : `${cm.toFixed(1)} cm`);

  const state: "right" | "tight" | "loose" =
    adjustedChest > size.max ? "tight" : adjustedChest < size.min ? "loose" : "right";
  const gap =
    state === "tight"
      ? Number((adjustedChest - size.max).toFixed(1))
      : state === "loose"
        ? Number((size.min - adjustedChest).toFixed(1))
        : 0;

  const minPct = ((size.min - 86) / (115 - 86)) * 100;
  const widthPct = ((size.max - size.min) / (115 - 86)) * 100;
  const scale = 0.94 + ((chestCm - 86) / (115 - 86)) * 0.13;

  return (
    <div className="relative rounded-2xl border border-paper-line bg-white p-5 sm:p-6">
      {/* Pattern-draft corner ticks */}
      <span aria-hidden className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t border-ink/25" />
      <span aria-hidden className="pointer-events-none absolute right-2.5 top-2.5 h-3 w-3 border-r border-t border-ink/25" />
      <span aria-hidden className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-ink/25" />
      <span aria-hidden className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-ink/25" />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line pb-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Sample brands">
          {Object.entries(SAMPLE_BRANDS).map(([key, item]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={brandKey === key}
              onClick={() => setBrandKey(key)}
              className={clsx(
                "rounded-md border px-2.5 py-1 text-xs font-bold motion-safe:transition-colors",
                brandKey === key
                  ? "border-brand bg-brand text-white"
                  : "border-paper-line bg-paper text-ink-soft hover:border-brand",
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <span className="font-medium uppercase tracking-wider text-ink-mute">Sample data</span>
          <button
            type="button"
            onClick={() => setUnit(unit === "cm" ? "in" : "cm")}
            className="rounded border border-paper-line px-2 py-0.5 font-bold uppercase text-ink hover:border-brand"
          >
            {unit}
          </button>
        </div>
      </div>

      {/* Live SVG shirt fit map + oversized size numeral */}
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-[1fr_140px]">
        <svg viewBox="0 0 260 185" className="mx-auto h-44 w-full max-w-[260px]" role="img" aria-label={`Sample ${brand.name} size ${size.label} fit map`}>
          <defs>
            <pattern id="demo-tight-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="#A3293D" strokeWidth="1.5" strokeOpacity="0.4" />
            </pattern>
          </defs>
          <line x1="130" y1="16" x2="130" y2="174" stroke="#E1E4EA" strokeDasharray="3 4" />
          <path
            d="M96 28 L66 40 L24 76 L48 98 L72 74 L72 170 L188 170 L188 74 L212 98 L236 76 L194 40 L164 28 Q130 46 96 28 Z"
            fill="#F6F7F9"
            stroke="#16171B"
            strokeWidth="2"
            strokeLinejoin="round"
            style={{ transformOrigin: "130px 100px", transform: `scaleX(${scale.toFixed(3)})` }}
            className="motion-safe:transition-transform motion-safe:duration-200"
          />
          <path d="M96 28 Q130 56 164 28" fill="none" stroke="#16171B" strokeWidth="1.2" strokeDasharray="3 3" />

          {/* Shoulder */}
          <line
            x1="66" y1="40" x2="194" y2="40"
            stroke={size.shoulderDiff === 0 ? "#2F6B4F" : "#22306B"}
            strokeWidth="2.5"
            strokeDasharray={size.shoulderDiff === 0 ? undefined : "4 3"}
          />
          <text x="130" y="16" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={size.shoulderDiff === 0 ? "#2F6B4F" : "#22306B"}>
            {size.shoulderDiff === 0 ? "✓ Shoulder right" : `«» Shoulder +${size.shoulderDiff} cm`}
          </text>

          {/* Chest zone */}
          <rect
            x="76" y="82" width="108" height="38"
            fill={state === "tight" ? "url(#demo-tight-hatch)" : state === "loose" ? "#EDF0F8" : "#E3F1EA"}
            stroke={state === "tight" ? "#A3293D" : state === "loose" ? "#22306B" : "#2F6B4F"}
            strokeWidth="2"
            strokeDasharray={state === "loose" ? "5 3" : undefined}
            className="motion-safe:transition-colors motion-safe:duration-200"
          />
          <text x="130" y="99" textAnchor="middle" fontSize="10" fontWeight="700" fill={state === "tight" ? "#A3293D" : state === "loose" ? "#22306B" : "#2F6B4F"}>
            {state === "tight" ? "»« CHEST" : state === "loose" ? "«» CHEST" : "✓ CHEST"}
          </text>
          <text x="130" y="112" textAnchor="middle" fontSize="9" fontWeight="600" fill="#16171B">
            {state === "tight" ? `Tight · ${gap} cm` : state === "loose" ? `Loose · ${gap} cm` : "Right fit"}
          </text>
        </svg>

        <div className="text-center sm:text-left">
          <p className="text-[11px] font-bold uppercase tracking-[.14em] text-ink-mute">Sample size</p>
          <p key={`${brandKey}-${fitPref}-${size.label}`} className="mt-0.5 font-display text-6xl font-bold leading-none tracking-tight text-brand motion-safe:animate-[scaleIn_180ms_ease-out]">
            {size.label}
          </p>
          <p className="mt-1.5 text-xs text-ink-soft">
            {brand.name} · {fmt(size.min)}–{fmt(size.max)}
          </p>
          <div className="mt-2 inline-flex rounded border border-paper-line bg-paper p-0.5 text-[10px] font-bold uppercase" role="group" aria-label="Sample fit preference">
            {(["slim", "regular", "relaxed"] as const).map((fp) => (
              <button
                key={fp}
                type="button"
                onClick={() => setFitPref(fp)}
                className={clsx(
                  "rounded px-1.5 py-0.5 motion-safe:transition-colors",
                  fitPref === fp ? "bg-brand text-white" : "text-ink-mute hover:text-ink",
                )}
              >
                {fp === "regular" ? "Reg" : fp}
              </button>
            ))}
          </div>
          <div className="mt-2">
            <span
              className={clsx(
                "inline-block rounded border px-2 py-0.5 text-xs font-semibold",
                state === "right"
                  ? "border-verified/30 bg-verified-wash text-verified"
                  : state === "tight"
                    ? "border-danger/30 bg-danger-wash text-danger"
                    : "border-brand/25 bg-brand-soft text-brand",
              )}
            >
              {state === "right" ? "✓ Right" : state === "tight" ? `»« Tight (${gap} cm)` : `«» Loose (${gap} cm)`}
            </span>
          </div>
        </div>
      </div>

      {/* Live interactive yellow measuring tape — ONLY place #F4C430 is used */}
      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-ink">Drag chest tape (sample preview)</span>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold tabular-nums text-ink">{fmt(chestCm)}</span>
            {chestCm !== 97 && (
              <button
                type="button"
                onClick={() => setChestCm(97)}
                className="inline-flex items-center gap-1 rounded border border-paper-line px-1.5 py-0.5 text-[11px] font-semibold text-brand hover:border-brand"
              >
                <RotateCcw className="h-3 w-3" aria-hidden /> Reset
              </button>
            )}
          </div>
        </div>
        <div className="relative h-11 overflow-hidden rounded-md border border-ink bg-tape">
          <div
            aria-hidden
            className="absolute inset-y-0 border-x-2 border-brand bg-brand/15 motion-safe:transition-all motion-safe:duration-200"
            style={{ left: `${Math.max(0, minPct)}%`, width: `${Math.max(4, widthPct)}%` }}
          />
          <div aria-hidden className="ruler absolute inset-x-0 bottom-0 text-ink/70" />
          <input
            type="range"
            min={86}
            max={115}
            step={0.5}
            value={chestCm}
            onChange={(e) => setChestCm(Number(e.target.value))}
            aria-label="Drag sample chest measurement on tape"
            className="tape-range absolute inset-0 h-full w-full"
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-ink-mute">
          <span>{fmt(86)}</span>
          <Link href="/register" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
            Save your real measurements <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
          <span>{fmt(115)}</span>
        </div>
      </div>
    </div>
  );
}
