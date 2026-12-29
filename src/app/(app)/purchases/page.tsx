"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Card, EmptyState, ErrorNote, Select, Spinner } from "@/components/ui";
import { useDeletePurchaseReport, useProfiles, usePurchaseReports } from "@/lib/hooks";
import { useToast } from "@/components/providers";

export default function PurchasesPage() {
  const profiles = useProfiles();
  const [profileId, setProfileId] = useState("");
  const reports = usePurchaseReports(profileId ? Number(profileId) : undefined);
  const remove = useDeletePurchaseReport();
  const toast = useToast();

  async function deleteReport(id: number) {
    try {
      await remove.mutateAsync(id);
      toast("Purchase report deleted.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not delete the report.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <header><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Your reports</p><h1 className="mt-1 font-display text-3xl font-semibold">Purchase history</h1><p className="mt-2 text-sm text-slate-500">These records are self-reported and are not verified orders or sales.</p></header>
      {profiles.data && profiles.data.length > 0 && <Select aria-label="Filter by profile" value={profileId} onChange={(e) => setProfileId(e.target.value)}><option value="">All profiles</option>{profiles.data.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select>}
      <ErrorNote error={reports.error ?? profiles.error} />
      {reports.isLoading && <Spinner label="Loading reports" />}
      {reports.data?.length === 0 && <EmptyState title="No purchase reports yet" body="You can optionally report a purchased size from a product page." action={<Link href="/products"><Button>Browse products</Button></Link>} />}
      {reports.data?.map((report) => <Card key={report.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div><p className="font-semibold">Size {report.purchased_size} <span className="font-normal text-slate-500">· {report.quantity} item{report.quantity === 1 ? "" : "s"}</span></p><p className="mt-1 text-xs text-slate-500">Reported {report.purchase_date} · {profiles.data?.find((p) => p.id === report.profile_id)?.label ?? `Profile #${report.profile_id}`}</p></div>
        <div className="flex items-center gap-2"><Link href={`/products/${report.product_id}`} className="text-sm font-semibold text-amber-800 hover:underline">View product</Link><Button variant="ghost" onClick={() => deleteReport(report.id)} loading={remove.isPending}>Delete</Button></div>
      </Card>)}
    </div>
  );
}
