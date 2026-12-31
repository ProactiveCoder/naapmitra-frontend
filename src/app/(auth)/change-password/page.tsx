"use client";

import { useState } from "react";
import { Button, ErrorNote, Field, Input } from "@/components/ui";
import { authRequest } from "@/lib/api";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError(new Error("New passwords do not match."));
      return;
    }

    setLoading(true);
    try {
      await authRequest("change-password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      window.location.href = "/dashboard";
    } catch (requestError) {
      setError(requestError);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Set a new password</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Your administrator provided a temporary password. Replace it to continue.
        </p>
      </div>
      <ErrorNote error={error} />
      <Field label="Temporary password">
        <Input
          type="password"
          required
          autoComplete="current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
        />
      </Field>
      <Field label="New password" hint="Use at least 12 characters">
        <Input
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
        />
      </Field>
      <Field label="Confirm new password">
        <Input
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
      </Field>
      <Button type="submit" loading={loading} className="w-full">
        Update password
      </Button>
    </form>
  );
}
