"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/providers";
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorNote, Field, Input, Modal, PageHeader, Spinner } from "@/components/ui";
import { useBrands, useDeleteBrand, useSaveBrand } from "@/lib/hooks";
import type { Brand } from "@/lib/types";

export default function BrandsPage() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [showHidden, setShowHidden] = useState(true);
  const brands = useBrands({ q, includeInactive: showHidden });
  const del = useDeleteBrand();
  const [editing, setEditing] = useState<Brand | "new" | null>(null);
  const [deleting, setDeleting] = useState<Brand | null>(null);

  return (
    <>
      <PageHeader
        title="Brands"
        description="Hidden brands disappear for users but keep their size charts."
        actions={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Add brand</Button>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Input aria-label="Search brands" placeholder="Search brands" className="max-w-xs" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-ink" checked={showHidden} onChange={(e) => setShowHidden(e.target.checked)} />
          Show hidden brands
        </label>
      </div>

      {brands.isLoading && <Spinner />}
      <ErrorNote error={brands.error} />
      {brands.data?.length === 0 && <EmptyState title="No brands found" body={q ? "Try a different search." : "Add the first brand to start building size charts."} />}

      {brands.data && brands.data.length > 0 && (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-paper text-left text-xs text-ink-soft">
              <tr><th className="px-4 py-2 font-medium">Brand</th><th className="px-4 py-2 font-medium">Country</th><th className="px-4 py-2 font-medium">Status</th><th className="w-40" /></tr>
            </thead>
            <tbody className="divide-y divide-paper-line">
              {brands.data.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{b.name}</p>
                    {b.website && <a href={b.website} target="_blank" rel="noreferrer" className="text-xs text-ink-mute underline">{b.website.replace(/^https?:\/\//, "")}</a>}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">{b.country ?? "–"}</td>
                  <td className="px-4 py-3">
                    <ToggleActive brand={b} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" aria-label={`Edit ${b.name}`} onClick={() => setEditing(b)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" aria-label={`Delete ${b.name}`} onClick={() => setDeleting(b)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {editing && <BrandModal key={editing === "new" ? "new" : editing.id} brand={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => { setDeleting(null); del.reset(); }}
        title={`Delete ${deleting?.name ?? "brand"}?`}
        body="Brands that still have size charts can’t be deleted. Hide the brand instead if you only want it out of sight."
        loading={del.isPending}
        error={del.error}
        onConfirm={() => deleting && del.mutate(deleting.id, { onSuccess: () => { toast("Brand deleted"); setDeleting(null); } })}
      />
    </>
  );
}

function ToggleActive({ brand }: { brand: Brand }) {
  const toast = useToast();
  const save = useSaveBrand(brand.id);
  return (
    <button
      disabled={save.isPending}
      onClick={() => save.mutate({ is_active: !brand.is_active }, {
        onSuccess: () => toast(brand.is_active ? `${brand.name} hidden from users` : `${brand.name} is visible again`),
        onError: (e) => toast(e.message, "error"),
      })}
      aria-label={brand.is_active ? `Hide ${brand.name}` : `Show ${brand.name}`}
      className="rounded-full focus-visible:outline-offset-4"
    >
      <Badge tone={brand.is_active ? "good" : "neutral"}>{brand.is_active ? "Visible" : "Hidden"}</Badge>
    </button>
  );
}

function BrandModal({ brand, onClose }: { brand?: Brand; onClose: () => void }) {
  const toast = useToast();
  const save = useSaveBrand(brand?.id);
  const [f, setF] = useState({
    name: brand?.name ?? "", country: brand?.country ?? "", website: brand?.website ?? "", logo_url: brand?.logo_url ?? "",
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <Modal open onClose={onClose} title={brand ? "Edit brand" : "Add brand"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(
            { name: f.name.trim(), country: f.country.trim() || null, website: f.website.trim() || null, logo_url: f.logo_url.trim() || null },
            { onSuccess: () => { toast(brand ? "Brand saved" : "Brand added"); onClose(); } },
          );
        }}
      >
        <ErrorNote error={save.error} />
        <Field label="Name"><Input required maxLength={100} value={f.name} onChange={set("name")} /></Field>
        <Field label="Country"><Input maxLength={60} value={f.country} onChange={set("country")} /></Field>
        <Field label="Website" hint="Starts with https://"><Input type="url" pattern="https?://.*" maxLength={255} value={f.website} onChange={set("website")} /></Field>
        <Field label="Logo URL" hint="Starts with https://"><Input type="url" pattern="https?://.*" maxLength={255} value={f.logo_url} onChange={set("logo_url")} /></Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>{brand ? "Save changes" : "Add brand"}</Button>
        </div>
      </form>
    </Modal>
  );
}
