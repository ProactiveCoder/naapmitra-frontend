"use client";

import clsx from "clsx";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, Ruler, Shirt } from "lucide-react";
import { useState } from "react";

const SAMPLE_PROFILES = [
  {
    id: "slim-medium",
    label: "Chest 96 cm · Slim fit",
    chest: 96,
    waist: 80,
    fit: "Slim",
    brands: [
      { brand: "Zara", size: "M", range: "94–99 cm", signal: "Strong match" },
      { brand: "H&M", size: "S", range: "92–97 cm", signal: "Strong match" },
      { brand: "Uniqlo", size: "M", range: "93–98 cm", signal: "Strong match" },
      { brand: "Fabindia", size: "M", range: "96–101 cm", signal: "Moderate match" },
    ],
  },
  {
    id: "regular-large",
    label: "Chest 102 cm · Regular fit",
    chest: 102,
    waist: 86,
    fit: "Regular",
    brands: [
      { brand: "Zara", size: "L", range: "100–105 cm", signal: "Strong match" },
      { brand: "H&M", size: "M", range: "98–103 cm", signal: "Strong match" },
      { brand: "Uniqlo", size: "L", range: "100–106 cm", signal: "Strong match" },
      { brand: "Fabindia", size: "L", range: "102–107 cm", signal: "Strong match" },
    ],
  },
  {
    id: "relaxed-xl",
    label: "Chest 108 cm · Relaxed fit",
    chest: 108,
    waist: 94,
    fit: "Relaxed",
    brands: [
      { brand: "Zara", size: "XL", range: "106–112 cm", signal: "Strong match" },
      { brand: "H&M", size: "L", range: "104–109 cm", signal: "Moderate match" },
      { brand: "Uniqlo", size: "XL", range: "107–113 cm", signal: "Strong match" },
      { brand: "Fabindia", size: "XL", range: "108–114 cm", signal: "Strong match" },
    ],
  },
];

export function InteractiveFitPreview() {
  const [selectedId, setSelectedId] = useState(SAMPLE_PROFILES[1].id);
  const current = SAMPLE_PROFILES.find((p) => p.id === selectedId) ?? SAMPLE_PROFILES[0];

  return (
    <div className="rounded-2xl border border-paper-line bg-white p-5 shadow-[0_24px_60px_-32px_rgba(34,48,107,.35)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line pb-4">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-tape">
            <Ruler className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="font-display text-sm font-bold text-ink">Fit Passport Preview</p>
            <p className="text-[11px] text-ink-mute">Illustrative sample · Shirt sizing</p>
          </div>
        </div>
        <span className="rounded-full bg-verified-wash px-2.5 py-0.5 text-[11px] font-semibold text-verified">
          1 profile → 4 brands
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Sample body profiles">
        {SAMPLE_PROFILES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            role="tab"
            aria-selected={selectedId === sample.id}
            onClick={() => setSelectedId(sample.id)}
            className={clsx(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition",
              selectedId === sample.id
                ? "border-brand bg-brand text-white"
                : "border-paper-line bg-paper text-ink-soft hover:border-brand/40",
            )}
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-paper p-3 text-center">
        <div>
          <p className="text-[11px] text-ink-mute">Chest</p>
          <p className="font-display text-base font-bold tabular-nums">{current.chest} cm</p>
        </div>
        <div>
          <p className="text-[11px] text-ink-mute">Waist</p>
          <p className="font-display text-base font-bold tabular-nums">{current.waist} cm</p>
        </div>
        <div>
          <p className="text-[11px] text-ink-mute">Preference</p>
          <p className="font-display text-base font-bold">{current.fit}</p>
        </div>
      </div>

      <div className="mt-4 divide-y divide-paper-line rounded-xl border border-paper-line">
        {current.brands.map((row) => (
          <div key={row.brand} className="flex items-center justify-between px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <Shirt className="h-4 w-4 text-ink-mute" aria-hidden />
              <div>
                <p className="text-sm font-semibold text-ink">{row.brand}</p>
                <p className="text-[11px] text-ink-mute">Chart range {row.range}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1 text-[11px] text-verified sm:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> {row.signal}
              </span>
              <span className="grid min-w-[42px] place-items-center rounded-md bg-tape px-2 py-1 font-display text-sm font-bold text-ink">
                {row.size}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-ink-mute">
        <span className="inline-flex items-center gap-1">
          <Check className="h-3.5 w-3.5 text-verified" aria-hidden /> No guesswork. No fake probabilities.
        </span>
        <Link href="/register" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
          Create yours <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
