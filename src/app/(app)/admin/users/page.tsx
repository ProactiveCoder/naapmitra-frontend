"use client";

import { useState } from "react";
import { Button, Card, ErrorNote, Field, Input, Select, Spinner } from "@/components/ui";
import { useToast } from "@/components/providers";
import {
  useAdminUsers,
  useAssignUserRole,
  useCreateAdminUser,
  useMe,
  useResetAdminUserPassword,
  useUpdateAdminUser,
  useUpdateAdminUserStatus,
} from "@/lib/hooks";
import type { Role } from "@/lib/types";

type ManagedRole = "user" | "merchant";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");
  const [offset, setOffset] = useState(0);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    temporary_password: "",
    role: "user" as ManagedRole,
  });
  const [drafts, setDrafts] = useState<Record<number, { name: string; email: string }>>({});
  const [passwords, setPasswords] = useState<Record<number, string>>({});
  const users = useAdminUsers({
    role: roleFilter === "all" ? undefined : roleFilter,
    is_active: statusFilter === "all" ? undefined : statusFilter === "active",
    q: search.trim() || undefined,
    offset,
  });
  const currentUser = useMe();
  const createUser = useCreateAdminUser();
  const updateUser = useUpdateAdminUser();
  const updateRole = useAssignUserRole();
  const updateStatus = useUpdateAdminUserStatus();
  const resetPassword = useResetAdminUserPassword();
  const toast = useToast();

  async function submitCreate(event: React.FormEvent) {
    event.preventDefault();
    try {
      await createUser.mutateAsync(createForm);
      setCreateForm({ name: "", email: "", temporary_password: "", role: "user" });
      toast("Account created. Provide the temporary password to the user securely.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not create this account.", "error");
    }
  }

  async function saveUser(userId: number, name: string, email: string) {
    try {
      await updateUser.mutateAsync({ userId, name, email });
      setDrafts((existing) => {
        const next = { ...existing };
        delete next[userId];
        return next;
      });
      toast("Account details updated.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update this account.", "error");
    }
  }

  async function assignRole(userId: number, role: ManagedRole) {
    try {
      await updateRole.mutateAsync({ userId, role });
      toast("User role updated.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update this role.", "error");
    }
  }

  async function setActive(userId: number, is_active: boolean) {
    try {
      await updateStatus.mutateAsync({ userId, is_active });
      toast(is_active ? "Account reactivated." : "Account suspended.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not update account status.", "error");
    }
  }

  async function setTemporaryPassword(userId: number) {
    const temporary_password = passwords[userId] ?? "";
    try {
      await resetPassword.mutateAsync({ userId, temporary_password });
      setPasswords((existing) => ({ ...existing, [userId]: "" }));
      toast("Temporary password reset. The user must change it at next sign-in.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not reset the password.", "error");
    }
  }

  const visibleUsers = users.data ?? [];
  const activeCount = visibleUsers.filter((user) => user.is_active).length;
  const pendingPasswordCount = visibleUsers.filter((user) => user.must_change_password).length;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-amber-700">Admin workspace</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">User management</h1>
        <p className="mt-2 text-sm text-slate-500">
          Create accounts, update access, suspend users, and reset temporary passwords.
          Admin privileges cannot be granted here.
        </p>
      </header>

      <Card className="p-5">
        <h2 className="font-semibold">Create account</h2>
        <p className="mt-1 text-sm text-slate-500">
          Temporary passwords require at least 12 characters and must be shared securely.
        </p>
        <form onSubmit={submitCreate} className="mt-4 grid gap-3 md:grid-cols-2">
          <Field label="Name">
            <Input required maxLength={100} value={createForm.name} onChange={(event) =>
              setCreateForm({ ...createForm, name: event.target.value })
            } />
          </Field>
          <Field label="Email">
            <Input type="email" required maxLength={255} value={createForm.email} onChange={(event) =>
              setCreateForm({ ...createForm, email: event.target.value })
            } />
          </Field>
          <Field label="Temporary password">
            <Input
              type="password"
              required
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              value={createForm.temporary_password}
              onChange={(event) => setCreateForm({ ...createForm, temporary_password: event.target.value })}
            />
          </Field>
          <Field label="Role">
            <Select value={createForm.role} onChange={(event) =>
              setCreateForm({ ...createForm, role: event.target.value as ManagedRole })
            }>
              <option value="user">User</option>
              <option value="merchant">Merchant</option>
            </Select>
          </Field>
          <div className="md:col-span-2">
            <Button type="submit" loading={createUser.isPending}>Create account</Button>
          </div>
        </form>
      </Card>

      <Card className="grid gap-3 p-4 sm:grid-cols-3">
        <Field label="Search name or email">
          <Input maxLength={100} value={search} onChange={(event) => {
            setSearch(event.target.value);
            setOffset(0);
          }} />
        </Field>
        <Field label="Role">
          <Select value={roleFilter} onChange={(event) => {
            setRoleFilter(event.target.value as Role | "all");
            setOffset(0);
          }}>
            <option value="all">All roles</option>
            <option value="user">User</option>
            <option value="merchant">Merchant</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>
        <Field label="Status">
          <Select value={statusFilter} onChange={(event) => {
            setStatusFilter(event.target.value as "all" | "active" | "suspended");
            setOffset(0);
          }}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </Select>
        </Field>
        <div className="text-sm text-slate-500 sm:col-span-3">
          Showing {visibleUsers.length ? offset + 1 : 0}–{offset + visibleUsers.length} accounts on this page
          · {activeCount} active · {pendingPasswordCount} requiring a password change
        </div>
        <div className="flex gap-2 sm:col-span-3">
          <Button
            type="button"
            variant="secondary"
            disabled={offset === 0 || users.isFetching}
            onClick={() => setOffset((value) => Math.max(0, value - 200))}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={visibleUsers.length < 200 || users.isFetching}
            onClick={() => setOffset((value) => value + 200)}
          >
            Next
          </Button>
        </div>
      </Card>

      <ErrorNote error={users.error} />
      {users.isLoading && <Spinner label="Loading users" />}
      {!users.isLoading && visibleUsers.length === 0 && (
        <Card className="p-6 text-center text-sm text-slate-500">No accounts match these filters.</Card>
      )}
      <section className="space-y-3">
        {visibleUsers.map((user) => {
          const draft = drafts[user.id] ?? { name: user.name, email: user.email };
          const isSelf = currentUser.data?.id === user.id;
          return (
            <Card key={user.id} className="space-y-4 p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm text-slate-500">{user.email} · account #{user.id}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {user.is_active ? "Active" : "Suspended"}
                    {user.must_change_password ? " · Must change temporary password" : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    aria-label={`Role for ${user.name}`}
                    value={user.role}
                    disabled={user.role === "admin" || updateRole.isPending}
                    onChange={(event) => assignRole(user.id, event.target.value as ManagedRole)}
                  >
                    <option value="user">User</option>
                    <option value="merchant">Merchant</option>
                    {user.role === "admin" && <option value="admin">Admin</option>}
                  </Select>
                  <Button
                    variant={user.is_active ? "danger" : "secondary"}
                    disabled={isSelf || updateStatus.isPending}
                    title={isSelf ? "Use another admin account to suspend your own account" : undefined}
                    onClick={() => setActive(user.id, !user.is_active)}
                  >
                    {user.is_active ? "Suspend" : "Reactivate"}
                  </Button>
                </div>
              </div>

              <details className="border-t border-paper-line pt-3">
                <summary className="cursor-pointer text-sm font-medium">Edit account or reset password</summary>
                <form
                  className="mt-3 grid gap-3 md:grid-cols-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void saveUser(user.id, draft.name, draft.email);
                  }}
                >
                  <Field label="Name">
                    <Input
                      required
                      maxLength={100}
                      value={draft.name}
                      onChange={(event) => setDrafts({
                        ...drafts,
                        [user.id]: { ...draft, name: event.target.value },
                      })}
                    />
                  </Field>
                  <Field label="Email">
                    <Input
                      type="email"
                      required
                      maxLength={255}
                      value={draft.email}
                      onChange={(event) => setDrafts({
                        ...drafts,
                        [user.id]: { ...draft, email: event.target.value },
                      })}
                    />
                  </Field>
                  <div className="md:col-span-2">
                    <Button type="submit" variant="secondary" loading={updateUser.isPending}>
                      Save account details
                    </Button>
                  </div>
                </form>
                <form
                  className="mt-4 flex flex-wrap items-end gap-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void setTemporaryPassword(user.id);
                  }}
                >
                  <Field label="New temporary password">
                    <Input
                      type="password"
                      required
                      minLength={12}
                      maxLength={128}
                      autoComplete="new-password"
                      value={passwords[user.id] ?? ""}
                      onChange={(event) => setPasswords({
                        ...passwords,
                        [user.id]: event.target.value,
                      })}
                    />
                  </Field>
                  <Button type="submit" variant="secondary" loading={resetPassword.isPending}>
                    Reset temporary password
                  </Button>
                </form>
              </details>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
