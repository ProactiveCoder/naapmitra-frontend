"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Badge, Button, Card, EmptyState, ErrorNote, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/ui";
import { useToast } from "@/components/providers";
import {
  useCreatePurchaseReport, useFeedbackOverview, useMyFeedback, useProduct, useProfiles,
  useSaveFeedback, useSaveWishlist, useTrackedRecommendation,
} from "@/lib/hooks";
import type { FitRating, ProductRecommendation } from "@/lib/types";
import { cap, fitSignalLabel } from "@/lib/format";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  const product = useProduct(productId);
  const profiles = useProfiles();
  const toast = useToast();
  const defaultProfile = profiles.data?.find((p) => p.is_default) ?? profiles.data?.[0];
  const [profileId, setProfileId] = useState("");
  const selectedProfile = Number(profileId || defaultProfile?.id || 0);
  const feedback = useMyFeedback(productId, selectedProfile || undefined);
  const overview = useFeedbackOverview(productId);
  const recommend = useTrackedRecommendation(productId);
  const saveWishlist = useSaveWishlist();
  const createPurchase = useCreatePurchaseReport();
  const saveFeedback = useSaveFeedback(productId, feedback.data?.id);
  const [recommendation, setRecommendation] = useState<ProductRecommendation | null>(null);
  const [purchasedSize, setPurchasedSize] = useState("");
  const [fit, setFit] = useState<FitRating>("about_right");
  const [selectedChartId, setSelectedChartId] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [purchaseReportId, setPurchaseReportId] = useState<number | null>(null);
  const [hasTried, setHasTried] = useState(false);
  const availableSizes = useMemo(
    () => product.data?.variants.filter((variant) => variant.is_available) ?? [],
    [product.data],
  );

  function choosePurchasedSize(size: string) {
    setPurchasedSize(size);
    setPurchaseReportId(null);
  }

  if (product.isLoading) return <Spinner label="Loading product" />;
  if (!product.data) return <><ErrorNote error={product.error} /><EmptyState title="Product unavailable" body="This product may have been removed or is no longer published." action={<Link href="/products"><Button>Browse products</Button></Link>} /></>;
  const item = product.data;
  const profileOptions = profiles.data ?? [];
  const feedbackRecord = feedback.data;
  const selectedRecommendation = recommendation?.results.find(
    (result) => result.chart_id === selectedChartId,
  );

  async function handleRecommendation() {
    setRecommendation(null);
    setSelectedChartId(null);
    try {
      const result = await recommend.mutateAsync({ profileId: selectedProfile });
      setRecommendation(result);
      if (result.results.length === 1) {
        setSelectedChartId(result.results[0].chart_id);
      }
      toast("Recommendation ready. You can include it with your fit feedback.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not calculate a recommendation.", "error");
    }
  }

  async function handleWishlist() {
    try {
      await saveWishlist.mutateAsync({ productId, profileId: selectedProfile });
      toast("Saved to your wishlist.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save this product.", "error");
    }
  }

  async function handlePurchase(e: React.FormEvent) {
    e.preventDefault();
    try {
      const report = await createPurchase.mutateAsync({ productId, profileId: selectedProfile, purchasedSize, purchaseDate: purchaseDate || undefined, quantity: 1 });
      setPurchaseReportId(report.id);
      toast("Purchase report saved as self-reported.");
      setPurchasedSize("");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save your report.", "error");
    }
  }

  async function handleFeedback(e: React.FormEvent) {
    e.preventDefault();
    const eventId = recommendation
      ? selectedRecommendation
        ? recommendation.recommendation_event_id
        : null
      : feedbackRecord?.recommendation_event_id ?? null;
    const recommendedSize = recommendation
      ? selectedRecommendation?.recommended_size ?? null
      : feedbackRecord?.recommended_size ?? null;
    const chartId = recommendation
      ? selectedRecommendation?.chart_id ?? null
      : feedbackRecord?.recommendation_chart_id ?? null;
    try {
      await saveFeedback.mutateAsync({
        profile_id: selectedProfile,
        purchased_size: purchasedSize || feedbackRecord?.purchased_size || "",
        recommended_size: recommendedSize,
        recommendation_event_id: eventId,
        recommendation_chart_id: eventId === null ? null : chartId,
        purchase_report_id: purchaseReportId ?? feedbackRecord?.purchase_report_id ?? null,
        ...(feedbackRecord ? {} : { has_tried: true as const }),
        fit,
        comment: comment || null,
      });
      toast(feedbackRecord ? "Feedback updated." : "Thank you for sharing your fit feedback.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save feedback.", "error");
    }
  }

  return (
    <div className="space-y-7">
      <ErrorNote error={profiles.error ?? feedback.error} />
      <PageHeader title={item.name} description={`${item.brand.name} · ${item.category.name}`} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,.8fr)]">
        <Card className="overflow-hidden">
          <div className="aspect-[4/3] bg-[#f0eee8]">
            {item.image_url ? <img src={item.image_url} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-slate-400">Product image not provided</div>}
          </div>
          <div className="space-y-4 p-5">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-amber-800">{item.brand.name} · {item.category.name}</p><h2 className="mt-1 font-display text-2xl font-semibold">{item.name}</h2></div>
            <p className="whitespace-pre-line text-sm leading-6 text-slate-600">{item.description || "No product description provided."}</p>
            <div><p className="mb-2 text-sm font-semibold">Available sizes</p><div className="flex flex-wrap gap-2">{availableSizes.map((variant) => <Badge key={variant.id}>{variant.size_label}</Badge>)}{availableSizes.length === 0 && <Badge tone="bad">Currently unavailable</Badge>}</div></div>
            {item.product_url && <a href={item.product_url} target="_blank" rel="noreferrer" className="inline-flex rounded-lg bg-[#202a35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Visit retailer</a>}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="space-y-4 p-5">
            <div><h2 className="font-display text-xl font-semibold">Your fit</h2><p className="mt-1 text-sm text-slate-500">Recommendations use your saved profile measurements.</p></div>
            {profileOptions.length > 0 ? <>
              <Field label="Profile">
                <Select value={selectedProfile || ""} onChange={(e) => { setProfileId(e.target.value); setRecommendation(null); setSelectedChartId(null); setPurchaseReportId(null); setPurchasedSize(""); }}>
                  {profileOptions.map((profile) => <option key={profile.id} value={profile.id}>{profile.label}</option>)}
                </Select>
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleRecommendation} loading={recommend.isPending} disabled={!availableSizes.length}>Get my size</Button>
                <Button variant="secondary" onClick={handleWishlist} loading={saveWishlist.isPending}>Save to wishlist</Button>
              </div>
              {recommend.error && <ErrorNote error={recommend.error} />}
              {recommendation && <div className="space-y-3 rounded-xl bg-[#f7f5f0] p-4">
                <p className="text-xs text-slate-500">Tracked recommendation · event {recommendation.recommendation_event_id ?? "not recorded"}</p>
                <p className="text-xs text-slate-500">
                  This is a rule-based chart comparison, not a probability that the garment will fit.
                </p>
                {recommendation.results.length ? (
                  <fieldset className="space-y-3">
                    <legend className="text-sm font-medium">Choose the result that matches the fit you used</legend>
                    {recommendation.results.map((result) => (
                      <label key={result.chart_id} className="flex cursor-pointer gap-3 rounded-lg border border-slate-200 bg-white p-3">
                        <input
                          type="radio"
                          name={`recommendation-chart-${recommendation.recommendation_event_id}`}
                          checked={selectedChartId === result.chart_id}
                          onChange={() => setSelectedChartId(result.chart_id)}
                          className="mt-1 accent-amber-700"
                        />
                        <span>
                          <span className="block text-sm text-slate-600">
                            {cap(result.fit_label)} fit · {fitSignalLabel(result.confidence_label)}
                          </span>
                          <span className="block font-display text-2xl font-bold">{result.recommended_size}</span>
                          <span className="block text-sm text-slate-600">{result.summary}</span>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                ) : <p className="text-sm">No matching verified chart was found.</p>}
                {recommendation.results[0]?.missing_measurements.length ? <p className="text-xs text-slate-500">Missing measurements: {recommendation.results[0].missing_measurements.join(", ")}</p> : null}
              </div>}
            </> : <EmptyState title="Create a profile first" body="Add your measurements before requesting a fit recommendation." action={<Link href="/profiles"><Button>Set up profile</Button></Link>} />}
          </Card>

          <Card className="space-y-4 p-5">
            <div><h2 className="font-display text-xl font-semibold">Report a purchase</h2><p className="mt-1 text-xs text-amber-800">This is a self-reported record, not a verified order.</p></div>
            {profileOptions.length > 0 && <form onSubmit={handlePurchase} className="space-y-3">
              <Field label="Purchased size"><Select required value={purchasedSize} onChange={(e) => choosePurchasedSize(e.target.value)}><option value="">Choose size</option>{item.variants.map((variant) => <option key={variant.id} value={variant.size_label}>{variant.size_label}</option>)}</Select></Field>
              <Field label="Purchase date (optional)"><Input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} /></Field>
              <Button type="submit" loading={createPurchase.isPending} disabled={!selectedProfile}>Save purchase report</Button>
              {createPurchase.error && <ErrorNote error={createPurchase.error} />}
            </form>}
          </Card>

          <Card className="space-y-4 p-5">
            <div><h2 className="font-display text-xl font-semibold">How did it fit?</h2><p className="mt-1 text-sm text-slate-500">Your feedback is self-reported and helps improve fit guidance.</p></div>
            {profileOptions.length > 0 && !feedbackRecord && !hasTried && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-paper-line bg-paper p-3">
                <p className="text-sm font-medium text-ink">Have you tried this item?</p>
                <Button type="button" variant="secondary" onClick={() => setHasTried(true)}>Yes, I tried it</Button>
              </div>
            )}
            {profileOptions.length > 0 && (Boolean(feedbackRecord) || hasTried) && <form onSubmit={handleFeedback} className="space-y-3">
              <Field label="Purchased size"><Select required value={purchasedSize || feedbackRecord?.purchased_size || ""} onChange={(e) => choosePurchasedSize(e.target.value)}><option value="">Choose size</option>{item.variants.map((variant) => <option key={variant.id} value={variant.size_label}>{variant.size_label}</option>)}</Select></Field>
              <Field label="How did it fit?"><Select value={fit} onChange={(e) => setFit(e.target.value as FitRating)}><option value="about_right">Right</option><option value="too_small">Too tight</option><option value="too_large">Too loose</option></Select></Field>
              <Field label="Comment (optional)"><Textarea maxLength={1000} value={comment || feedbackRecord?.comment || ""} onChange={(e) => setComment(e.target.value)} placeholder="Share any helpful fit details" /></Field>
              <Button type="submit" loading={saveFeedback.isPending} disabled={!selectedProfile || feedback.isLoading || Boolean(recommendation?.results.length && !selectedRecommendation)}>{feedbackRecord ? "Update feedback" : "Send feedback"}</Button>
              {feedbackRecord?.recommendation_event_id && <p className="text-xs text-slate-500">Linked to recommendation event {feedbackRecord.recommendation_event_id}.</p>}
              {saveFeedback.error && <ErrorNote error={saveFeedback.error} />}
            </form>}
          </Card>
        </div>
      </div>

      <Card className="p-5">
        <h2 className="font-display text-xl font-semibold">Community fit feedback</h2>
        <p className="mt-1 text-xs text-slate-500">Aggregated self-reported feedback · {overview.data?.feedback_count ?? 0} responses</p>
        {overview.error && <ErrorNote error={overview.error} />}
        {overview.data && <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {([
            ["Too small", overview.data.too_small_percentage, overview.data.too_small_count],
            ["About right", overview.data.about_right_percentage, overview.data.about_right_count],
            ["Too large", overview.data.too_large_percentage, overview.data.too_large_count],
          ] as const).map(([label, percent, count]) => <div key={label} className="rounded-xl bg-[#f7f5f0] p-4"><div className="flex items-center justify-between"><span className="text-sm font-medium">{label}</span><Badge>{count}</Badge></div><p className="mt-2 font-display text-2xl font-semibold">{percent.toFixed(1)}%</p><div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-amber-600" style={{ width: `${percent}%` }} /></div></div>)}
        </div>}
      </Card>
    </div>
  );
}
