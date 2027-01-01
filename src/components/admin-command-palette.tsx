"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useBrands, useSizeCharts } from "@/lib/hooks";

/**
 * Keyboard-first Ctrl+K / Cmd+K quick jump across live brands and size charts.
 * Zero backend changes — searches existing authenticated queries.
 */
export function AdminCommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const brands = useBrands({ includeInactive: true });
  const charts = useSizeCharts();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const chartItems = (charts.data ?? []).map((c) => ({
      id: `chart-${c.id}`,
      label: `${c.brand.name} · ${c.category.name}`,
      meta: `${c.gender} · ${c.fit_label} · ${c.measurement_basis} · v${c.revision} (${c.status})`,
      href: `/admin/size-charts/${c.id}`,
    }));
    const brandItems = (brands.data ?? []).map((b) => ({
      id: `brand-${b.id}`,
      label: b.name,
      meta: b.is_active ? "Brand (active)" : "Brand (inactive)",
      href: `/admin/size-charts?brand=${b.id}`,
    }));
    const all = [...chartItems, ...brandItems];
    if (!q) return all.slice(0, 10);
    return all
      .filter((item) => item.label.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q))
      .slice(0, 12);
  }, [brands.data, charts.data, query]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-paper-line bg-paper px-3 py-1.5 text-xs font-medium text-ink-soft hover:border-brand hover:text-ink"
      >
        <Search className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">Search brands &amp; charts</span>
        <kbd className="rounded border border-paper-line bg-white px-1.5 py-0.5 font-mono text-[10px]">Ctrl+K</kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-ink/55 px-4 pt-20"
          role="dialog"
          aria-modal="true"
          aria-label="Search brands and size charts"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-paper-line bg-white">
            <div className="flex items-center gap-2 border-b border-paper-line px-4 py-3">
              <Search className="h-4 w-4 text-ink-mute" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a brand, category, or fit…"
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-mute focus:outline-none"
              />
            </div>
            <ul className="max-h-80 divide-y divide-paper-line overflow-y-auto">
              {results.length === 0 && (
                <li className="px-4 py-6 text-center text-sm text-ink-mute">No matching brands or charts.</li>
              )}
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-paper"
                  >
                    <span className="font-semibold text-ink">{item.label}</span>
                    <span className="truncate text-xs text-ink-mute">{item.meta}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-paper-line bg-paper px-4 py-2 text-[11px] text-ink-mute">
              <span>Click any item to jump directly</span>
              <span>Esc to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
