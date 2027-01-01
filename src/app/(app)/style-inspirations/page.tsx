"use client";

import { Camera, ExternalLink, Pencil, Plus, Search, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/providers";
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorNote,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Spinner,
  Textarea,
} from "@/components/ui";
import { fitSignalLabel, fmtDateTime } from "@/lib/format";
import {
  useCategories,
  useDeleteStyleInspiration,
  useProfiles,
  useSaveStyleInspiration,
  useStyleInspirations,
  useStyleMatch,
} from "@/lib/hooks";
import type { StyleInspiration } from "@/lib/types";

const OCCASIONS = ["Everyday", "Work", "Smart casual", "Festive", "Wedding", "Date night", "Weekend"];

export default function StyleInspirationsPage() {
  const toast = useToast();
  const profiles = useProfiles();
  const categories = useCategories();
  const [profileFilter, setProfileFilter] = useState("");
  const [editing, setEditing] = useState<StyleInspiration | "new" | null>(null);
  const [deleting, setDeleting] = useState<StyleInspiration | null>(null);

  const [matchProfileId, setMatchProfileId] = useState("");
  const [matchOccasion, setMatchOccasion] = useState("");
  const [matchKeywords, setMatchKeywords] = useState("");
  const [matchCategoryId, setMatchCategoryId] = useState("");

  const inspirations = useStyleInspirations(profileFilter ? Number(profileFilter) : undefined);
  const remove = useDeleteStyleInspiration();
  const match = useStyleMatch();

  const defaultProfileId =
    matchProfileId || String(profiles.data?.find((p) => p.is_default)?.id ?? profiles.data?.[0]?.id ?? "");

  function runMatch(overrides?: { inspirationId?: number; occasion?: string; keywords?: string; profileId?: number }) {
    const pid = overrides?.profileId ?? Number(defaultProfileId);
    if (!pid) return;
    match.mutate({
      profile_id: pid,
      inspiration_id: overrides?.inspirationId ?? null,
      occasion: (overrides?.occasion ?? matchOccasion).trim() || null,
      keywords: (overrides?.keywords ?? matchKeywords).trim() || null,
      category_id: matchCategoryId ? Number(matchCategoryId) : null,
      limit: 6,
    });
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Style Studio"
        description="Save fashion looks you like and match them with catalog items paired with your recommended size."
        actions={
          <Button onClick={() => setEditing("new")} disabled={!profiles.data?.length}>
            <Plus className="h-4 w-4" aria-hidden /> Save a look
          </Button>
        }
      />

      {/* Roadmap transparency banner */}
      <Card className="flex flex-wrap items-center justify-between gap-3 border-brand/15 bg-brand-soft p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand text-tape">
            <Camera className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display text-sm font-bold text-ink">AI Image Look-Scan & AR Virtual Try-On</p>
              <Badge tone="warn">Coming soon</Badge>
            </div>
            <p className="text-xs text-ink-soft">
              Today, Style Studio matches your occasion and text notes against published catalog items and shows your exact recommended size.
            </p>
          </div>
        </div>
      </Card>

      {/* Live Outfit Matcher */}
      {Boolean(profiles.data?.length) && (
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold text-ink">Match a look to your size</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Describe the vibe from Instagram or anywhere else, pick an occasion, and we’ll suggest catalog pieces with your fit.
          </p>

          <form
            className="mt-4 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              runMatch();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Profile">
                <Select value={defaultProfileId} onChange={(e) => setMatchProfileId(e.target.value)}>
                  {profiles.data?.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Category (optional)">
                <Select value={matchCategoryId} onChange={(e) => setMatchCategoryId(e.target.value)}>
                  <option value="">Any category</option>
                  {categories.data?.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Keywords (fabric, color, fit)">
                <Input
                  placeholder="e.g. linen ivory shirt, oversized"
                  value={matchKeywords}
                  onChange={(e) => setMatchKeywords(e.target.value)}
                />
              </Field>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setMatchOccasion(matchOccasion === occ ? "" : occ)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    matchOccasion === occ
                      ? "border-brand bg-brand text-white"
                      : "border-paper-line bg-paper text-ink-soft hover:border-brand/40"
                  }`}
                >
                  {occ}
                </button>
              ))}
              <Button type="submit" loading={match.isPending} className="ml-auto">
                <Search className="h-4 w-4" aria-hidden /> Find matching pieces
              </Button>
            </div>
          </form>

          <ErrorNote error={match.error} />

          {match.data && (
            <div className="mt-6 space-y-4 border-t border-paper-line pt-5">
              <p className="text-xs text-ink-mute">{match.data.note}</p>
              {match.data.items.length === 0 ? (
                <EmptyState
                  title="No matching catalog items yet"
                  body="Try broader keywords or remove the category filter."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {match.data.items.map((item) => (
                    <Link key={item.product_id} href={`/products/${item.product_id}`} className="group">
                      <Card className="flex h-full flex-col overflow-hidden transition hover:border-brand">
                        <div className="aspect-[16/10] bg-paper">
                          {item.image_url ? (
                            <img src={item.image_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="grid h-full place-items-center text-ink-mute">
                              <ShoppingBag className="h-8 w-8" aria-hidden />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs text-ink-mute">{item.brand_name} · {item.category_name}</p>
                            <Badge>{item.match_score}% match</Badge>
                          </div>
                          <h3 className="mt-1 font-display text-base font-bold text-ink group-hover:text-brand">
                            {item.name}
                          </h3>
                          <p className="mt-1 text-xs text-ink-soft">{item.match_reasons.join(" · ")}</p>

                          <div className="mt-auto pt-4">
                            <div className="flex items-center justify-between rounded-lg bg-brand-soft px-3 py-2">
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-brand">Your fit</p>
                                <p className="text-xs text-ink-soft">
                                  {item.confidence_label ? fitSignalLabel(item.confidence_label) : item.fit_note}
                                </p>
                              </div>
                              {item.recommended_size && (
                                <span className="rounded-md bg-brand px-2.5 py-1 font-display text-base font-bold text-tape">
                                  {item.recommended_size}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {/* Saved reference board */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Saved inspiration board</h2>
            <p className="text-sm text-ink-soft">Private links & notes per profile.</p>
          </div>
          <div className="w-full max-w-[220px]">
            <Select aria-label="Filter by profile" value={profileFilter} onChange={(e) => setProfileFilter(e.target.value)}>
              <option value="">All profiles</option>
              {profiles.data?.map((profile) => (
                <option key={profile.id} value={profile.id}>{profile.label}</option>
              ))}
            </Select>
          </div>
        </div>

        <ErrorNote error={profiles.error ?? inspirations.error} />
        {inspirations.isLoading && <Spinner label="Loading style references" />}
        {profiles.data?.length === 0 && (
          <EmptyState
            title="Create a profile first"
            body="Style references are saved for a person so you can keep their inspiration separate."
            action={<Link href="/profiles"><Button>Create a profile</Button></Link>}
          />
        )}
        {Boolean(profiles.data?.length) && inspirations.data?.length === 0 && (
          <EmptyState
            title="No saved looks yet"
            body="Save a link from Instagram or another platform, then match it against our catalog."
            action={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Save your first look</Button>}
          />
        )}
        {inspirations.data && inspirations.data.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {inspirations.data.map((item) => {
              const profile = profiles.data?.find((candidate) => candidate.id === item.profile_id);
              return (
                <Card key={item.id} className="flex flex-col p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-display text-lg font-semibold">{item.title}</h3>
                      <p className="mt-1 text-xs text-ink-soft">
                        {profile?.label ?? `Profile #${item.profile_id}`} · {fmtDateTime(item.created_at)}
                      </p>
                    </div>
                    {item.occasion && <Badge>{item.occasion}</Badge>}
                  </div>
                  {item.notes && <p className="mt-3 whitespace-pre-wrap text-sm text-ink-soft">{item.notes}</p>}
                  <a
                    href={item.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex w-fit items-center gap-1.5 break-all text-sm font-semibold text-brand underline underline-offset-2"
                  >
                    Open original reference <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  </a>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Button
                      onClick={() => {
                        setMatchProfileId(String(item.profile_id));
                        setMatchOccasion(item.occasion ?? "");
                        setMatchKeywords(item.title);
                        runMatch({
                          inspirationId: item.id,
                          profileId: item.profile_id,
                          occasion: item.occasion ?? "",
                          keywords: `${item.title} ${item.notes ?? ""}`,
                        });
                      }}
                    >
                      <Search className="h-3.5 w-3.5" aria-hidden /> Match this look
                    </Button>
                    <Button variant="secondary" onClick={() => setEditing(item)} aria-label={`Edit ${item.title}`}>
                      <Pencil className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                    <Button variant="ghost" onClick={() => setDeleting(item)} aria-label={`Delete ${item.title}`}>
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {editing && (
        <StyleInspirationModal
          key={editing === "new" ? "new" : editing.id}
          profiles={profiles.data ?? []}
          inspiration={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => { setDeleting(null); remove.reset(); }}
        title={`Delete ${deleting?.title ?? "style reference"}?`}
        body="This removes the saved reference and notes from your account."
        loading={remove.isPending}
        error={remove.error}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast("Style reference deleted.");
              setDeleting(null);
            },
          })
        }
      />
    </div>
  );
}

function StyleInspirationModal({
  profiles, inspiration, onClose,
}: {
  profiles: Array<{ id: number; label: string }>;
  inspiration?: StyleInspiration;
  onClose: () => void;
}) {
  const toast = useToast();
  const save = useSaveStyleInspiration(inspiration?.id);
  const [profileId, setProfileId] = useState(String(inspiration?.profile_id ?? profiles[0]?.id ?? ""));
  const [title, setTitle] = useState(inspiration?.title ?? "");
  const [sourceUrl, setSourceUrl] = useState(inspiration?.source_url ?? "");
  const [occasion, setOccasion] = useState(inspiration?.occasion ?? "");
  const [notes, setNotes] = useState(inspiration?.notes ?? "");

  return (
    <Modal open onClose={onClose} title={inspiration ? "Edit style reference" : "Save a style reference"} wide>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(
            {
              profile_id: Number(profileId),
              title: title.trim(),
              source_url: sourceUrl.trim(),
              occasion: occasion.trim() || null,
              notes: notes.trim() || null,
            },
            {
              onSuccess: () => {
                toast(inspiration ? "Style reference updated." : "Style reference saved.");
                onClose();
              },
            },
          );
        }}
      >
        <ErrorNote error={save.error} />
        <Field label="Profile">
          <Select required value={profileId} onChange={(e) => setProfileId(e.target.value)}>
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </Select>
        </Field>
        <Field label="Name this look">
          <Input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Relaxed linen weekend look" />
        </Field>
        <Field label="Reference link" hint="Paste the original public page URL (Instagram, Pinterest, blog…).">
          <Input type="url" required pattern="https?://.*" maxLength={2000} value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://…" />
        </Field>
        <Field label="Occasion (optional)">
          <Input list="occasion-list" maxLength={80} value={occasion} onChange={(e) => setOccasion(e.target.value)} placeholder="Work, festive, everyday…" />
          <datalist id="occasion-list">{OCCASIONS.map((o) => <option key={o} value={o} />)}</datalist>
        </Field>
        <Field label="What do you like about it? (optional)">
          <Textarea maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Colors, fabric, silhouette, layering notes…" />
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>{inspiration ? "Save changes" : "Save reference"}</Button>
        </div>
      </form>
    </Modal>
  );
}
