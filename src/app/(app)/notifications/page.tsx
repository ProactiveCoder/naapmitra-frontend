"use client";

import Link from "next/link";
import { CheckCheck, Trash2 } from "lucide-react";
import { Button, Card, EmptyState, ErrorNote, Spinner } from "@/components/ui";
import { useNotificationActions, useNotifications } from "@/lib/hooks";
import { useToast } from "@/components/providers";

export default function NotificationsPage() {
  const notifications = useNotifications();
  const actions = useNotificationActions();
  const toast = useToast();
  const unread = notifications.data?.filter((item) => !item.read_at).length ?? 0;

  async function runAction(action: () => Promise<unknown>, success: string) {
    try {
      await action();
      toast(success);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update notifications.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Updates</p><h1 className="mt-1 font-display text-3xl font-semibold">Notifications</h1><p className="mt-2 text-sm text-slate-500">In-app updates only; no email, SMS, or push messages are sent.</p></div>{unread > 0 && <Button variant="secondary" onClick={() => runAction(() => actions.markAllRead.mutateAsync(), "All notifications marked as read.")} loading={actions.markAllRead.isPending}><CheckCheck className="h-4 w-4" /> Mark all read</Button>}</header>
      <ErrorNote error={notifications.error} />
      {notifications.isLoading && <Spinner label="Loading notifications" />}
      {notifications.data?.length === 0 && <EmptyState title="You’re all caught up" body="New product and account updates will appear here." />}
      <section className="space-y-3">
        {notifications.data?.map((item) => {
          const target = item.resource_type === "product" && item.resource_id ? `/products/${item.resource_id}` : null;
          return <Card key={item.id} className={`p-4 ${!item.read_at ? "border-l-4 border-l-amber-500" : ""}`}>
            <div className="flex items-start justify-between gap-3"><div>
              <div className="flex items-center gap-2">{target ? <Link href={target} className="font-semibold hover:underline">{item.title}</Link> : <h2 className="font-semibold">{item.title}</h2>}{!item.read_at && <span className="h-2 w-2 rounded-full bg-amber-600" aria-label="Unread" />}</div>
              <p className="mt-1 text-sm text-slate-600">{item.message}</p><p className="mt-2 text-xs text-slate-400">{new Date(item.created_at).toLocaleString()}</p>
            </div><div className="flex shrink-0 gap-1">{!item.read_at && <Button variant="ghost" onClick={() => runAction(() => actions.markRead.mutateAsync(item.id), "Notification marked as read.")}>Mark read</Button>}<Button variant="ghost" aria-label="Delete notification" onClick={() => runAction(() => actions.remove.mutateAsync(item.id), "Notification deleted.")}><Trash2 className="h-4 w-4" /></Button></div></div>
          </Card>;
        })}
      </section>
    </div>
  );
}
