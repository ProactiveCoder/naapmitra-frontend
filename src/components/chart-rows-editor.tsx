"use client";

import { Plus, Trash2 } from "lucide-react";
import { DIMENSION_LABEL } from "@/lib/measurements";
import type { ChartRow, ChartRowIn, Dimension } from "@/lib/types";
import { Button, Input } from "./ui";

export interface DraftRow {
  size_label: string;
  values: Partial<Record<Dimension, { min: string; max: string }>>;
}

export const emptyRow = (): DraftRow => ({ size_label: "", values: {} });

export function rowsToDraft(rows: ChartRow[]): DraftRow[] {
  return rows.map((r) => ({
    size_label: r.size_label,
    values: Object.fromEntries(
      Object.entries(r.ranges).map(([d, rg]) => [d, { min: String(rg!.min), max: String(rg!.max) }]),
    ),
  }));
}

export function dimensionsOf(rows: ChartRow[]): Dimension[] {
  return [...new Set(rows.flatMap((r) => Object.keys(r.ranges) as Dimension[]))];
}

/** Turn the editable draft into the payload the backend expects, or explain what's wrong. */
export function draftToRows(
  draft: DraftRow[], dims: Dimension[],
): { rows: ChartRowIn[]; error: null } | { rows: null; error: string } {
  if (dims.length === 0) return { rows: null, error: "Choose at least one measurement for this chart." };
  if (draft.length === 0) return { rows: null, error: "Add at least one size." };

  const seen = new Set<string>();
  const rows: ChartRowIn[] = [];
  for (const [i, r] of draft.entries()) {
    const label = r.size_label.trim();
    if (!label) return { rows: null, error: `Row ${i + 1} needs a size name.` };
    if (seen.has(label.toLowerCase())) return { rows: null, error: `Size “${label}” appears twice.` };
    seen.add(label.toLowerCase());

    const ranges: ChartRowIn["ranges"] = {};
    for (const d of dims) {
      const min = Number(r.values[d]?.min);
      const max = Number(r.values[d]?.max);
      if (!r.values[d]?.min || !r.values[d]?.max || Number.isNaN(min) || Number.isNaN(max)) {
        return { rows: null, error: `Size ${label}: fill in both ends of the ${DIMENSION_LABEL[d].toLowerCase()} range.` };
      }
      if (min > max) return { rows: null, error: `Size ${label}: ${DIMENSION_LABEL[d].toLowerCase()} min is higher than max.` };
      ranges[d] = { min, max };
    }
    rows.push({ size_label: label, sort_order: i, ranges });
  }
  return { rows, error: null };
}

export function ChartRowsEditor({
  allowed, dims, onDims, rows, onRows,
}: {
  allowed: Dimension[];
  dims: Dimension[];
  onDims: (d: Dimension[]) => void;
  rows: DraftRow[];
  onRows: (r: DraftRow[]) => void;
}) {
  const toggle = (d: Dimension) =>
    onDims(dims.includes(d) ? dims.filter((x) => x !== d) : allowed.filter((a) => a === d || dims.includes(a)));

  const setLabel = (i: number, v: string) => onRows(rows.map((r, j) => (j === i ? { ...r, size_label: v } : r)));
  const setValue = (i: number, d: Dimension, end: "min" | "max", v: string) =>
    onRows(rows.map((r, j) => j === i
      ? { ...r, values: { ...r.values, [d]: { min: r.values[d]?.min ?? "", max: r.values[d]?.max ?? "", [end]: v } } }
      : r));

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Measurements this chart uses</legend>
        <div className="flex flex-wrap gap-2">
          {allowed.map((d) => (
            <label key={d} className="flex cursor-pointer items-center gap-1.5 rounded-md border border-paper-line bg-white px-2.5 py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-tape-wash">
              <input type="checkbox" checked={dims.includes(d)} onChange={() => toggle(d)} className="accent-ink" />
              {DIMENSION_LABEL[d]}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-ink-mute">All values are body measurements in cm.</p>
      </fieldset>

      <div className="overflow-x-auto rounded-card border border-paper-line bg-white">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="bg-paper text-left text-xs text-ink-soft">
            <tr>
              <th className="px-3 py-2 font-medium">Size</th>
              {dims.map((d) => <th key={d} className="px-3 py-2 font-medium">{DIMENSION_LABEL[d]} min – max</th>)}
              <th className="w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="px-3 py-2">
                  <Input aria-label={`Size name, row ${i + 1}`} className="w-24" placeholder="M" value={r.size_label} onChange={(e) => setLabel(i, e.target.value)} />
                </td>
                {dims.map((d) => (
                  <td key={d} className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <Input aria-label={`${DIMENSION_LABEL[d]} min, ${r.size_label || `row ${i + 1}`}`} type="number" step="0.1" className="w-20" value={r.values[d]?.min ?? ""} onChange={(e) => setValue(i, d, "min", e.target.value)} />
                      <span className="text-ink-mute">–</span>
                      <Input aria-label={`${DIMENSION_LABEL[d]} max, ${r.size_label || `row ${i + 1}`}`} type="number" step="0.1" className="w-20" value={r.values[d]?.max ?? ""} onChange={(e) => setValue(i, d, "max", e.target.value)} />
                    </div>
                  </td>
                ))}
                <td className="px-2">
                  <Button type="button" variant="ghost" aria-label={`Remove size ${r.size_label || i + 1}`} onClick={() => onRows(rows.filter((_, j) => j !== i))}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button type="button" variant="secondary" onClick={() => onRows([...rows, emptyRow()])}>
        <Plus className="h-4 w-4" aria-hidden /> Add size
      </Button>
    </div>
  );
}
