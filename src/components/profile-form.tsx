"use client";

import { useState } from "react";
import { useSaveProfile } from "@/lib/hooks";
import type { FitPref, Gender, Profile } from "@/lib/types";
import { useToast } from "./providers";
import { Button, ErrorNote, Field, Input, Modal, Select } from "./ui";

export function ProfileFormModal({
  open, onClose, profile,
}: { open: boolean; onClose: () => void; profile?: Profile }) {
  const toast = useToast();
  const save = useSaveProfile(profile?.id);
  const [label, setLabel] = useState(profile?.label ?? "");
  const [gender, setGender] = useState<Gender>(profile?.gender ?? "male");
  const [birthYear, setBirthYear] = useState(profile?.birth_year?.toString() ?? "");
  const [fit, setFit] = useState<FitPref>(profile?.fit_pref ?? "regular");
  const [isDefault, setIsDefault] = useState(profile?.is_default ?? false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate(
      {
        label: label.trim(),
        gender,
        birth_year: birthYear ? Number(birthYear) : null,
        fit_pref: fit,
        is_default: isDefault,
      },
      {
        onSuccess: () => { toast(profile ? "Profile saved" : "Profile added"); onClose(); },
      },
    );
  }

  return (
    <Modal open={open} onClose={onClose} title={profile ? "Edit profile" : "Add a profile"}>
      <form onSubmit={onSubmit} className="space-y-4">
        <ErrorNote error={save.error} />
        <Field label="Whose sizes are these?" hint="For example: Me, Priya, Aarav">
          <Input required maxLength={50} value={label} onChange={(e) => setLabel(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Gender">
            <Select value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </Select>
          </Field>
          <Field label="Birth year" hint="Optional">
            <Input type="number" min={1900} max={2100} value={birthYear} onChange={(e) => setBirthYear(e.target.value)} />
          </Field>
        </div>
        <Field label="How do they like clothes to fit?">
          <Select value={fit} onChange={(e) => setFit(e.target.value as FitPref)}>
            <option value="slim">Slim</option>
            <option value="regular">Regular</option>
            <option value="relaxed">Relaxed</option>
          </Select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} className="h-4 w-4 accent-ink" />
          Use as my default profile
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>{profile ? "Save changes" : "Add profile"}</Button>
        </div>
      </form>
    </Modal>
  );
}
