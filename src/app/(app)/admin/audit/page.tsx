"use client";

import { Card, ErrorNote, Spinner } from "@/components/ui";
import { useAuditEvents } from "@/lib/hooks";

export default function AdminAuditPage() {
  const events = useAuditEvents();
  return (
    <div className="space-y-5">
      <header><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Admin workspace</p><h1 className="mt-1 font-display text-3xl font-semibold">Audit log</h1><p className="mt-2 text-sm text-slate-500">Append-only records of sensitive administrative actions.</p></header>
      <ErrorNote error={events.error} />
      {events.isLoading && <Spinner label="Loading audit events" />}
      <section className="space-y-3">{events.data?.map((event) => <Card key={event.id} className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold">{event.action}</p><p className="mt-1 text-xs text-slate-500">{event.entity_type}{event.entity_id ? ` #${event.entity_id}` : ""} · actor {event.actor_user_id ?? "system"}</p></div><time className="text-xs text-slate-400">{new Date(event.created_at).toLocaleString()}</time></div>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-[#f7f5f0] p-3 text-xs">{JSON.stringify(event.details, null, 2)}</pre>
      </Card>)}</section>
      {events.data?.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">No audit events recorded yet.</Card>}
    </div>
  );
}
