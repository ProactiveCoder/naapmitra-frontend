"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/providers";
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorNote, Field, Input, Modal, PageHeader, Select, Spinner } from "@/components/ui";
import { cap } from "@/lib/format";
import { useCategories, useDeleteCategory, useSaveCategory } from "@/lib/hooks";
import { ALLOWED_DIMENSIONS, DIMENSION_LABEL } from "@/lib/measurements";
import type { Category, CategoryKind } from "@/lib/types";

export default function CategoriesPage() {
  const toast = useToast();
  const categories = useCategories();
  const del = useDeleteCategory();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  return (
    <>
      <PageHeader
        title="Categories"
        description="The kind of a category decides which measurements its size charts can use."
        actions={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Add category</Button>}
      />
      {categories.isLoading && <Spinner />}
      <ErrorNote error={categories.error} />
      {categories.data?.length === 0 && <EmptyState title="No categories yet" body="Add types of clothing such as Shirt, Jeans or Shoes." />}

      {categories.data && categories.data.length > 0 && (
        <Card className="divide-y divide-paper-line">
          {categories.data.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-ink-mute">
                  Uses {ALLOWED_DIMENSIONS[c.kind].map((d) => DIMENSION_LABEL[d].toLowerCase()).join(", ")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge>{cap(c.kind)}</Badge>
                <Button variant="ghost" aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}
        </Card>
      )}

      {editing && <CategoryModal key={editing === "new" ? "new" : editing.id} category={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => { setDeleting(null); del.reset(); }}
        title={`Delete ${deleting?.name ?? "category"}?`}
        body="Categories that still have size charts can’t be deleted."
        loading={del.isPending}
        error={del.error}
        onConfirm={() => deleting && del.mutate(deleting.id, { onSuccess: () => { toast("Category deleted"); setDeleting(null); } })}
      />
    </>
  );
}

function CategoryModal({ category, onClose }: { category?: Category; onClose: () => void }) {
  const toast = useToast();
  const save = useSaveCategory(category?.id);
  const [name, setName] = useState(category?.name ?? "");
  const [kind, setKind] = useState<CategoryKind>(category?.kind ?? "top");

  return (
    <Modal open onClose={onClose} title={category ? "Edit category" : "Add category"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate({ name: name.trim(), kind }, { onSuccess: () => { toast(category ? "Category saved" : "Category added"); onClose(); } });
        }}
      >
        <ErrorNote error={save.error} />
        <Field label="Name"><Input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Kind" hint={`Charts can use: ${ALLOWED_DIMENSIONS[kind].map((d) => DIMENSION_LABEL[d].toLowerCase()).join(", ")}`}>
          <Select value={kind} onChange={(e) => setKind(e.target.value as CategoryKind)}>
            <option value="top">Top (shirts, kurtas, jackets)</option>
            <option value="bottom">Bottom (jeans, trousers)</option>
            <option value="footwear">Footwear</option>
          </Select>
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>{category ? "Save changes" : "Add category"}</Button>
        </div>
      </form>
    </Modal>
  );
}
