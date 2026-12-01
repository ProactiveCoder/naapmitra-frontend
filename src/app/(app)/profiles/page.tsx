"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProfileFormModal } from "@/components/profile-form";
import { useToast } from "@/components/providers";
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorNote, PageHeader, Spinner } from "@/components/ui";
import { cap } from "@/lib/format";
import { useDeleteProfile, useProfiles } from "@/lib/hooks";
import type { Profile } from "@/lib/types";

export default function ProfilesPage() {
  const toast = useToast();
  const { data, isLoading, error } = useProfiles();
  const del = useDeleteProfile();
  const [editing, setEditing] = useState<Profile | "new" | null>(null);
  const [deleting, setDeleting] = useState<Profile | null>(null);

  return (
    <>
      <PageHeader
        title="Profiles"
        description="One profile per person you shop for."
        actions={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Add profile</Button>}
      />
      {isLoading && <Spinner />}
      <ErrorNote error={error} />
      {data?.length === 0 && (
        <EmptyState title="No profiles yet" body="Add yourself to get started." action={<Button onClick={() => setEditing("new")}>Add profile</Button>} />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {data?.map((p) => (
          <Card key={p.id} className="flex flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link href={`/profiles/${p.id}`} className="block truncate font-display text-lg font-semibold underline-offset-2 hover:underline">
                  {p.label}
                </Link>
                <p className="text-sm text-ink-soft">
                  {cap(p.gender)}{p.birth_year ? ` · born ${p.birth_year}` : ""} · {cap(p.fit_pref)} fit
                </p>
              </div>
              {p.is_default && <Badge tone="warn">Default</Badge>}
            </div>
            <div className="mt-4 flex gap-2">
              <Link href={`/profiles/${p.id}`}><Button variant="secondary">Measurements</Button></Link>
              <Button variant="ghost" onClick={() => setEditing(p)} aria-label={`Edit ${p.label}`}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" onClick={() => setDeleting(p)} aria-label={`Delete ${p.label}`}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </Card>
        ))}
      </div>

      {editing && (
        <ProfileFormModal
          key={editing === "new" ? "new" : editing.id}
          open
          onClose={() => setEditing(null)}
          profile={editing === "new" ? undefined : editing}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => { setDeleting(null); del.reset(); }}
        title={`Delete ${deleting?.label ?? "profile"}?`}
        body="This also deletes every measurement saved for this profile. It can’t be undone."
        loading={del.isPending}
        error={del.error}
        onConfirm={() =>
          deleting && del.mutate(deleting.id, {
            onSuccess: () => { toast("Profile deleted"); setDeleting(null); },
          })
        }
      />
    </>
  );
}
