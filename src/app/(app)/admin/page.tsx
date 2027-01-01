"use client";

import clsx from "clsx";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { AdminCommandPalette } from "@/components/admin-command-palette";
import { Badge, Button, ErrorNote, Spinner } from "@/components/ui";
import { useAdminChartQuality, useSizeCharts } from "@/lib/hooks";
import type { SizeChart } from "@/lib/types";

type QueueFilter = "all" | "drafts" | "missing_ease" | "low_feedback";

function isMissingEase(c: SizeChart): boolean {
  if (c.measurement_basis !== "garment") return false;
  const working = c.has_unpublished_changes && c.draft_snapshot ? c.draft_snapshot : c;
  const dims = new Set(working.rows.flatMap((r) => Object.keys(r.ranges)));
  const ease = working.ease_rules;
  if (!ease) return true;
  for (const fp of ["slim", "regular", "relaxed"] as const) {
    const map = ease[fp];
    if (!map) return true;
    for (const d of dims) {
      if (!(map as Record<string, unknown>)[d]) return true;
    }
  }
  return false;
}

export default function AdminHome() {
  const [filter, setFilter] = useState<QueueFilter>("all");
  const allCharts = useSizeCharts();
  const quality = useAdminChartQuality({ limit: 100 });

  const loading = allCharts.isLoading || quality.isLoading;
  const error = allCharts.error ?? quality.error;

  const queueItems = useMemo(() => {
    const items: Array<{
      key: string;
      kind: Exclude<QueueFilter, "all">;
      title: string;
      detail: string;
      href: string;
      badge: string;
      tone: "warn" | "bad";
    }> = [];

    for (const c of allCharts.data ?? []) {
      if (c.status === "draft" || c.has_unpublished_changes) {
        items.push({
          key: `draft-${c.id}`,
          kind: "drafts",
          title: `${c.brand.name} · ${c.category.name}`,
          detail: c.has_unpublished_changes
            ? `Live v${c.revision} · pending draft v${c.draft_revision}`
            : `Draft v${c.revision} · ${c.gender} · ${c.fit_label}`,
          href: `/admin/size-charts/${c.id}`,
          badge: c.has_unpublished_changes ? "Draft pending" : "Unverified draft",
          tone: "warn",
        });
      }
      if (isMissingEase(c)) {
        items.push({
          key: `ease-${c.id}`,
          kind: "missing_ease",
          title: `${c.brand.name} · ${c.category.name}`,
          detail: `Garment chart missing complete slim/regular/relaxed ease rules`,
          href: `/admin/size-charts/${c.id}`,
          badge: "Missing ease",
          tone: "bad",
        });
      }
    }

    for (const rev of quality.data?.chart_revisions ?? []) {
      let totalFb = 0;
      let rightFb = 0;
      for (const s of rev.size_insights) {
        for (const ev of s.evidence_breakdown) {
          totalFb += ev.feedback_count;
          rightFb += ev.about_right_count;
        }
      }
      if (totalFb >= 3 && rightFb / totalFb < 0.6) {
        items.push({
          key: `fb-${rev.chart_id}-${rev.chart_revision}`,
          kind: "low_feedback",
          title: `${rev.brand_name} · ${rev.category_name} (v${rev.chart_revision ?? "?"})`,
          detail: `${((rightFb / totalFb) * 100).toFixed(1)}% Right across n=${totalFb} responses`,
          href: `/admin/size-charts/${rev.chart_id}`,
          badge: "Poor feedback",
          tone: "bad",
        });
      }
    }
    return items;
  }, [allCharts.data, quality.data]);

  const filteredQueue = filter === "all" ? queueItems : queueItems.filter((i) => i.kind === filter);

  // Real brand-level accuracy rollup from size-chart-quality — always showing n!
  const brandAccuracy = useMemo(() => {
    const map = new Map<string, { brand: string; total: number; right: number }>();
    for (const rev of quality.data?.chart_revisions ?? []) {
      let total = 0;
      let right = 0;
      for (const s of rev.size_insights) {
        for (const ev of s.evidence_breakdown) {
          total += ev.feedback_count;
          right += ev.about_right_count;
        }
      }
      if (total === 0) continue;
      const cur = map.get(rev.brand_name) ?? { brand: rev.brand_name, total: 0, right: 0 };
      cur.total += total;
      cur.right += right;
      map.set(rev.brand_name, cur);
    }
    return [...map.values()].sort((a, b) => b.total - a.total);
  }, [quality.data]);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-paper-line pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-ink-mute">Administration · Work queue</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">
            Catalogue desk
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AdminCommandPalette />
          <Link href="/admin/size-charts/new">
            <Button><Plus className="h-4 w-4" aria-hidden /> New chart</Button>
          </Link>
        </div>
      </header>

      <ErrorNote error={error} />

      {loading ? (
        <Spinner label="Loading work queue" />
      ) : (
        <>
          {/* WORK QUEUE FIRST */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-ink">
                Needs attention ({queueItems.length})
              </h2>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Queue filter">
                {([
                  ["all", "All"],
                  ["drafts", "Drafts"],
                  ["missing_ease", "Missing ease"],
                  ["low_feedback", "Poor feedback"],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={filter === key}
                    onClick={() => setFilter(key)}
                    className={clsx(
                      "rounded-md border px-2.5 py-1 text-xs font-semibold",
                      filter === key
                        ? "border-brand bg-brand text-white"
                        : "border-paper-line bg-white text-ink-soft hover:border-brand",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredQueue.length === 0 ? (
              <p className="rounded-xl border border-dashed border-paper-line bg-white px-5 py-8 text-center text-sm text-ink-mute">
                Nothing waiting in this queue.
              </p>
            ) : (
              <ul className="divide-y divide-paper-line rounded-xl border border-paper-line bg-white">
                {filteredQueue.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 motion-safe:transition-colors hover:bg-paper"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">{item.title}</p>
                        <p className="text-xs text-ink-mute">{item.detail}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone={item.tone}>{item.badge}</Badge>
                        <ArrowRight className="h-4 w-4 text-ink-mute" aria-hidden />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ACCURACY BY BRAND (always showing real response count n) */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">Accuracy by brand</h2>
                <p className="text-xs text-ink-mute">
                  Aggregated from real self-reported fit feedback via `/admin/size-chart-quality`. Always shown with response count (`n`).
                </p>
              </div>
              <Link href="/admin/chart-quality" className="text-xs font-semibold text-brand hover:underline">
                Full chart quality →
              </Link>
            </div>

            {brandAccuracy.length === 0 ? (
              <p className="rounded-xl border border-dashed border-paper-line bg-white px-5 py-8 text-center text-sm text-ink-mute">
                No linked fit-feedback responses recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-paper-line bg-white">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="bg-paper text-xs text-ink-soft">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Brand</th>
                      <th className="px-4 py-2.5 font-medium">Responses (n)</th>
                      <th className="px-4 py-2.5 font-medium">Right %</th>
                      <th className="px-4 py-2.5 font-medium">Bar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-paper-line">
                    {brandAccuracy.map((row) => {
                      const pct = (row.right / row.total) * 100;
                      const smallSample = row.total < 5;
                      return (
                        <tr key={row.brand}>
                          <td className="px-4 py-3 font-semibold text-ink">{row.brand}</td>
                          <td className="px-4 py-3 tabular-nums text-ink-soft">
                            n={row.total}
                            {smallSample && <span className="ml-1.5 text-[11px] text-ink-mute">(small sample)</span>}
                          </td>
                          <td className="px-4 py-3 font-mono font-semibold tabular-nums text-ink">
                            {pct.toFixed(1)}%
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-2.5 w-40 overflow-hidden rounded bg-paper">
                              <div
                                className={clsx(
                                  "h-full",
                                  pct >= 70 ? "bg-verified" : pct >= 55 ? "bg-brand" : "bg-danger",
                                )}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
