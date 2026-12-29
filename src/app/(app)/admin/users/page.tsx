"use client";

import { Button, Card, ErrorNote, Select, Spinner } from "@/components/ui";
import { useToast } from "@/components/providers";
import { useAdminUsers, useAssignUserRole } from "@/lib/hooks";

export default function AdminUsersPage() {
  const users = useAdminUsers();
  const updateRole = useAssignUserRole();
  const toast = useToast();

  async function assign(userId: number, role: "user" | "merchant") {
    try {
      await updateRole.mutateAsync({ userId, role });
      toast("User role updated.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update this user.", "error");
    }
  }

  return (
    <div className="space-y-5">
      <header><p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Admin workspace</p><h1 className="mt-1 font-display text-3xl font-semibold">User access</h1><p className="mt-2 text-sm text-slate-500">Assign user or merchant access. Admin privileges cannot be granted here.</p></header>
      <ErrorNote error={users.error} />
      {users.isLoading && <Spinner label="Loading users" />}
      <section className="space-y-3">{users.data?.map((user) => <Card key={user.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div><p className="font-semibold">{user.name}</p><p className="text-sm text-slate-500">{user.email} · account #{user.id}</p></div>
        <div className="flex items-center gap-2"><Select aria-label={`Role for ${user.name}`} value={user.role} disabled={user.role === "admin"} onChange={(e) => assign(user.id, e.target.value as "user" | "merchant")}><option value="user">User</option><option value="merchant">Merchant</option><option value="admin">Admin</option></Select>{updateRole.isPending && <Button disabled>Saving</Button>}</div>
      </Card>)}</section>
    </div>
  );
}
