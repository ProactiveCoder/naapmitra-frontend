"use client";

import clsx from "clsx";
import { Loader2, TriangleAlert } from "lucide-react";
import { useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ApiError } from "@/lib/api";

// ---------- Button ----------
type Variant = "primary" | "secondary" | "ghost" | "danger";
// Tape yellow (#F4C430) is reserved strictly for the measuring tape itself.
// Primary actions use Indigo (#22306B) with crisp white text (WCAG AAA).
const variants: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-deep font-semibold",
  secondary: "bg-white text-ink border border-paper-line hover:bg-paper font-medium",
  ghost: "text-ink-soft hover:bg-paper-line/60 font-medium",
  danger: "bg-danger text-white hover:bg-red-900 font-semibold",
};

export function Button({
  variant = "primary", loading, className, children, disabled, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant], className,
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

// ---------- Form fields ----------
const control =
  "w-full rounded-md border border-paper-line bg-white px-3 py-2 text-sm placeholder:text-ink-mute focus:border-ink focus:outline-none focus:ring-2 focus:ring-tape/60";

export function Field({
  label, hint, error, children,
}: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      {error ? <span className="block text-xs text-danger">{error}</span>
        : hint ? <span className="block text-xs text-ink-mute">{hint}</span> : null}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx(control, props.className)} />;
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={clsx(control, props.className)} />;
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={clsx(control, "min-h-[84px]", props.className)} />;
}

// ---------- Layout bits ----------
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("rounded-card border border-paper-line bg-paper-card", className)}>{children}</div>;
}

export function PageHeader({
  title, description, actions,
}: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {description && <p className="mt-1 max-w-prose text-sm text-ink-soft">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="ruler mt-4 text-ink/25" aria-hidden />
    </header>
  );
}

const tones = {
  neutral: "bg-paper-line/70 text-ink-soft border border-paper-line",
  good: "bg-verified-wash text-verified border border-verified/25",
  warn: "bg-brand-soft text-brand border border-brand/20",
  bad: "bg-danger-wash text-danger border border-danger/25",
} as const;
export function Badge({ tone = "neutral", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={clsx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-ink-mute">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {label}…
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-paper-line bg-white px-6 py-12 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      {body && <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">{body}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorNote({ error }: { error: unknown }) {
  if (!error) return null;
  const message = error instanceof ApiError || error instanceof Error ? error.message : "Something went wrong.";
  return (
    <div role="alert" className="flex gap-2 rounded-md bg-danger-wash px-3 py-2 text-sm text-danger">
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span className="whitespace-pre-line">{message}</span>
    </div>
  );
}

// ---------- Modal (native <dialog>: focus trap, Esc and backdrop come for free) ----------
export function Modal({
  open, onClose, title, children, wide,
}: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={clsx("w-[calc(100%-2rem)] rounded-card p-0 shadow-xl", wide ? "max-w-2xl" : "max-w-md")}
    >
      {open && (
        <div className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold">{title}</h2>
          {children}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({
  open, onClose, onConfirm, title, body, confirmLabel = "Delete", loading, error,
}: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string;
  body: string; confirmLabel?: string; loading?: boolean; error?: unknown;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="mb-4 text-sm text-ink-soft">{body}</p>
      <ErrorNote error={error} />
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
