"use client";

import clsx from "clsx";
import Link from "next/link";
import { KeyRound, ShieldCheck, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/providers";
import { Badge, Button, Card, ConfirmDialog, ErrorNote, PageHeader, Spinner } from "@/components/ui";
import { logout } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useDeleteMyAccount, useMe } from "@/lib/hooks";
import { readStoredUnit, writeStoredUnit, type LengthUnit } from "@/lib/measurement-units";

export default function SettingsPage() {
  const me = useMe();
  const deleteAccount = useDeleteMyAccount();
  const toast = useToast();
  const [unit, setUnit] = useState<LengthUnit>("cm");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setUnit(readStoredUnit());
  }, []);

  function changeUnit(next: LengthUnit) {
    setUnit(next);
    writeStoredUnit(next);
    toast(`Display unit set to ${next.toUpperCase()}.`);
  }

  if (me.isLoading) return <Spinner label="Loading account settings" />;
  if (me.error) return <ErrorNote error={me.error} />;
  const user = me.data!;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Account settings"
        description="Manage your preferences, security, privacy links, and account deletion."
      />

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">{user.name}</h2>
            <p className="text-sm text-ink-soft">{user.email}</p>
            <p className="mt-1 text-xs text-ink-mute">Member since {fmtDate(user.created_at)}</p>
          </div>
          <Badge>{user.role}</Badge>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-paper-line pt-4">
          <Link href="/change-password">
            <Button variant="secondary"><KeyRound className="h-4 w-4" aria-hidden /> Change password</Button>
          </Link>
          <Button variant="ghost" onClick={logout}>Sign out</Button>
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-ink">Measurement display unit</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Choose how lengths appear on your Fit Passport. All values are always stored canonically in centimeters.
        </p>
        <div className="mt-4 inline-flex rounded-lg border border-paper-line bg-paper p-1">
          {(["cm", "in"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => changeUnit(option)}
              className={clsx(
                "rounded-md px-4 py-1.5 text-sm font-semibold uppercase transition",
                unit === option ? "bg-brand text-white" : "text-ink-soft hover:text-ink",
              )}
            >
              {option === "cm" ? "Centimeters (cm)" : "Inches (in)"}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 text-verified" aria-hidden />
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Privacy & data control</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Your body measurements are private to your account. You can export JSON history from any profile page or review our policies anytime.
            </p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-brand">
              <Link href="/profiles" className="hover:underline">Export from Fit Passports</Link>
              <Link href="/privacy" className="hover:underline">Privacy policy</Link>
              <Link href="/terms" className="hover:underline">Terms of service</Link>
            </div>
          </div>
        </div>
      </Card>

      <Card className="border-danger/30 bg-danger-wash/40 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-danger">Delete account</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Permanently deletes your account, profiles, measurement histories, wishlists, and saved style references. This cannot be undone.
        </p>
        <div className="mt-4">
          <Button variant="danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="h-4 w-4" aria-hidden /> Delete my account
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => { setConfirmDelete(false); deleteAccount.reset(); }}
        title="Permanently delete your account?"
        body="All your profiles, body measurements, wishlists, and saved looks will be permanently removed. You will be signed out immediately."
        confirmLabel="Yes, delete permanently"
        loading={deleteAccount.isPending}
        error={deleteAccount.error}
        onConfirm={() => {
          deleteAccount.mutate(undefined, {
            onSuccess: async () => {
              await logout();
            },
          });
        }}
      />
    </div>
  );
}
