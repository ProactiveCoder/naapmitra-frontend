"use client";

import clsx from "clsx";
import dynamic from "next/dynamic";
import { Component, useEffect, useMemo, useState, type ReactNode } from "react";
import { Rotate3d } from "lucide-react";
import { ShirtFitMap } from "@/components/shirt-fit-map";
import type { DimensionDetail } from "@/lib/types";
import type { ShirtZoneView, ZoneKey } from "./shirt-fit-3d";

const LazyShirtFit3D = dynamic(() => import("./shirt-fit-3d"), {
  ssr: false,
  loading: () => (
    <div className="grid h-64 w-full place-items-center rounded-lg bg-paper text-xs font-medium text-ink-mute sm:h-72">
      Loading 3D shirt…
    </div>
  ),
});

class WebGLErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function buildZone(key: ZoneKey, label: string, details: DimensionDetail[]): ShirtZoneView {
  const d = details.find((item) => item.dimension === key);
  if (!d) {
    return { key, label, state: "not_compared", badge: "Not compared", symbol: "—" };
  }
  if (d.status === "within_range") {
    return { key, label, state: "right", badge: "Right", symbol: "✓" };
  }
  if (d.status === "above_range") {
    return { key, label, state: "tight", badge: `Tight · ${d.gap_cm} cm`, symbol: "»«" };
  }
  return { key, label, state: "loose", badge: `Loose · ${d.gap_cm} cm`, symbol: "«»" };
}

function detect3DCapability(): { supported: boolean; reason?: string } {
  if (typeof window === "undefined") return { supported: false };

  // Basic low-power device guard so weak phones stay smooth on the 2D fit map
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) {
    return { supported: false, reason: "Showing 2D fit map on this low-power device." };
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
    return { supported: false, reason: "Showing 2D fit map on this low-memory device." };
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
        canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true })) as
        | WebGLRenderingContext
        | WebGL2RenderingContext
        | null;
    if (!gl) {
      return { supported: false, reason: "Showing 2D fit map (WebGL unavailable)." };
    }
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? "");
      if (/swiftshader|llvmpipe|software/i.test(renderer)) {
        return { supported: false, reason: "Showing 2D fit map (software graphics detected)." };
      }
    }
    // Release probe context promptly
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { supported: true };
  } catch {
    return { supported: false, reason: "Showing 2D fit map (WebGL could not start)." };
  }
}

/**
 * Size-result visual wrapper:
 * - Renders the interactive 3D shirt ONLY on this screen (lazy-loaded chunk).
 * - Automatically falls back to the existing 2D ShirtFitMap on weak devices or WebGL failure.
 * - Highlights chest, shoulder, and length strictly from the backend's fit details,
 *   with colour + symbols + text labels (never colour alone).
 */
export function ShirtFitViewer({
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
  const [mode, setMode] = useState<"2d" | "3d">("2d");
  const [can3D, setCan3D] = useState(false);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);
  const [targetView, setTargetView] = useState<"front" | "back">("front");
  const [viewSeq, setViewSeq] = useState(0);

  useEffect(() => {
    const cap = detect3DCapability();
    setCan3D(cap.supported);
    if (cap.supported) {
      setMode("3d");
    } else if (cap.reason) {
      setFallbackNote(cap.reason);
      setMode("2d");
    }
  }, []);

  const zones = useMemo(
    () => ({
      chest: buildZone("chest", "Chest", details),
      shoulder: buildZone("shoulder", "Shoulder", details),
      length: buildZone("length", "Length", details),
    }),
    [details],
  );

  function triggerFallback(reason: string) {
    setCan3D(false);
    setMode("2d");
    setFallbackNote(reason);
  }

  function jumpView(next: "front" | "back") {
    setTargetView(next);
    setViewSeq((n) => n + 1);
  }

  const basisCaption =
    measurementBasis === "garment"
      ? "Garment-chart fit comparison"
      : "Body-chart range comparison (not exact garment fit)";

  const chipStyle = (state: ShirtZoneView["state"], active: boolean) =>
    clsx(
      "flex flex-col rounded-lg border px-2 py-2 text-left transition-colors sm:px-2.5",
      state === "right" && "border-verified/40 bg-verified-wash text-verified",
      state === "tight" && "border-danger/40 bg-danger-wash text-danger",
      state === "loose" && "border-brand/35 bg-brand-soft text-brand",
      state === "not_compared" && "border-paper-line bg-paper text-ink-mute",
      active && "ring-2 ring-brand ring-offset-1",
      state !== "not_compared" && onSelectDimension ? "cursor-pointer" : "cursor-default",
    );

  return (
    <div className="space-y-2.5">
      {/* Compact view toggle bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-md border border-paper-line bg-white p-0.5 text-xs font-bold"
          role="group"
          aria-label="Shirt view mode"
        >
          <button
            type="button"
            disabled={!can3D}
            onClick={() => setMode("3d")}
            className={clsx(
              "inline-flex items-center gap-1 rounded px-2.5 py-1 transition disabled:cursor-not-allowed disabled:opacity-45",
              mode === "3d" ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
            )}
          >
            <Rotate3d className="h-3.5 w-3.5" aria-hidden /> 3D
          </button>
          <button
            type="button"
            onClick={() => setMode("2d")}
            className={clsx(
              "rounded px-2.5 py-1 transition",
              mode === "2d" ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
            )}
          >
            2D
          </button>
        </div>

        {mode === "3d" && (
          <div className="inline-flex items-center gap-1.5" role="group" aria-label="Shirt angle">
            {(["front", "back"] as const).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => jumpView(side)}
                className={clsx(
                  "rounded-md border px-2.5 py-1 text-xs font-semibold capitalize transition",
                  targetView === side
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-paper-line bg-white text-ink-soft hover:border-brand/50",
                )}
              >
                {side}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "3d" && can3D ? (
        <figure className="relative rounded-xl border border-paper-line bg-white p-3 sm:p-4">
          {/* Tailor pattern-draft corner ticks matching ShirtFitMap */}
          <span aria-hidden className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-ink/30" />
          <span aria-hidden className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-ink/30" />
          <span aria-hidden className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-ink/30" />
          <span aria-hidden className="pointer-events-none absolute bottom-2 right-2 h-2.5 w-2.5 border-b border-r border-ink/30" />

          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-ink-mute">
            <span className="uppercase tracking-[.12em]">{basisCaption}</span>
            <span>Size {sizeLabel}</span>
          </div>

          <WebGLErrorBoundary
            onError={() =>
              triggerFallback("Showing 2D fit map (3D view failed to render).")
            }
          >
            <LazyShirtFit3D
              zones={zones}
              targetView={targetView}
              viewSeq={viewSeq}
              activeDimension={activeDimension}
              onSelectDimension={onSelectDimension}
              onContextLost={() =>
                triggerFallback("Showing 2D fit map (WebGL context was lost).")
              }
              sizeLabel={sizeLabel}
            />
          </WebGLErrorBoundary>

          {/* Accessible colour + symbol + text labels for Chest, Shoulder, Length */}
          <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2" role="group" aria-label="Fit zone status">
            {(["chest", "shoulder", "length"] as const).map((key) => {
              const z = zones[key];
              const isActive = activeDimension === key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={z.state === "not_compared" || !onSelectDimension}
                  onClick={() => z.state !== "not_compared" && onSelectDimension?.(key)}
                  className={chipStyle(z.state, isActive)}
                >
                  <span className="truncate text-[10px] font-bold uppercase tracking-[.08em]">
                    {z.symbol} {z.label}
                  </span>
                  <span className="mt-0.5 text-[11px] font-semibold leading-tight text-ink sm:text-xs">{z.badge}</span>
                </button>
              );
            })}
          </div>

          <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-paper-line pt-2 text-[11px] text-ink-mute">
            <span className="font-semibold text-ink-soft">Illustration, not a virtual try-on</span>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span className="text-verified">✓ Right</span>
              <span className="text-danger">»« Tight</span>
              <span className="text-brand">«» Loose</span>
              <span>— Not compared</span>
            </span>
          </figcaption>
        </figure>
      ) : (
        <div className="space-y-1.5">
          <ShirtFitMap
            details={details}
            measurementBasis={measurementBasis}
            activeDimension={activeDimension}
            onSelectDimension={onSelectDimension}
            sizeLabel={sizeLabel}
          />
          {fallbackNote && (
            <p className="text-[11px] text-ink-mute">{fallbackNote}</p>
          )}
        </div>
      )}
    </div>
  );
}
