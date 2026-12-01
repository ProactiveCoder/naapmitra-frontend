"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, ErrorNote, Field, Input } from "@/components/ui";
import { authRequest } from "@/lib/api";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authRequest("register", form);
      window.location.href = "/profiles";
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-ink-soft">It takes a minute. You can add measurements right after.</p>
      </div>
      <ErrorNote error={error} />
      <Field label="Your name">
        <Input required maxLength={100} autoComplete="name" value={form.name} onChange={set("name")} />
      </Field>
      <Field label="Email">
        <Input type="email" required autoComplete="email" value={form.email} onChange={set("email")} />
      </Field>
      <Field label="Password" hint="At least 8 characters">
        <Input type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={form.password} onChange={set("password")} />
      </Field>
      <Button type="submit" loading={loading} className="w-full">Create account</Button>
      <p className="text-center text-sm text-ink-soft">
        Already registered? <Link href="/login" className="font-semibold text-ink underline underline-offset-2">Sign in</Link>
      </p>
    </form>
  );
}
