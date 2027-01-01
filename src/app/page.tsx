import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Camera,
  CheckCircle2,
  Layers,
  Lock,
  RefreshCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { InteractiveFitPreview } from "@/components/interactive-fit-preview";
import { PublicFooter, PublicHeader } from "@/components/public-chrome";
import { BACKEND_URL } from "@/lib/config";
import type { PublicCatalogSummary } from "@/lib/types";

async function loadCatalogSummary(): Promise<PublicCatalogSummary | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/public/catalog-summary`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicCatalogSummary;
  } catch {
    return null;
  }
}

const STEPS = [
  {
    number: "01",
    title: "Create your Fit Passport once",
    body: "Enter measurements in cm or inches for yourself or family members. Set slim, regular, or relaxed fit preference. Camera/AR body scanning is next on our roadmap.",
    icon: Ruler,
  },
  {
    number: "02",
    title: "Translate across every brand",
    body: "Compare verified size charts side by side. See your exact size, ruler-bar breakdown, closest alternative, and honest rule-based match signal—before you buy.",
    icon: Layers,
  },
  {
    number: "03",
    title: "Turn inspiration into outfits",
    body: "Save looks you love from Instagram or any public link. Match them against our catalog by occasion and keywords, paired automatically with your recommended size.",
    icon: Bookmark,
  },
];

const FAQS = [
  {
    q: "How does NaapMitra recommend my size?",
    a: "We compare your saved body measurements against verified brand size charts using a transparent, rule-based engine. It adjusts girth measurements slightly for slim, regular, or relaxed preference and shows you the exact ruler comparison—never a black-box guess or fake probability.",
  },
  {
    q: "Are my body measurements kept private?",
    a: "Yes. Only you can access your profiles, measurements, wishlists, and saved style references. You can export your complete measurement history in JSON or permanently delete your account and data anytime from Account Settings.",
  },
  {
    q: "Can NaapMitra scan Instagram photos or do virtual try-on yet?",
    a: "Right now, you can save public inspiration links with occasion and style notes, and match catalog items by keywords with personalized size recommendations. Automated image scanning and AR virtual try-on are planned next—we are always transparent about what is live today.",
  },
  {
    q: "Is NaapMitra free for shoppers?",
    a: "Yes. Personal Fit Passports, cross-brand sizing, wishlists, and Style Studio are free for individual shoppers. Our revenue model focuses on partnering with clothing brands to reduce costly size-related returns.",
  },
];

export default async function LandingPage() {
  const summary = await loadCatalogSummary();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <PublicHeader />

      {/* Hero */}
      <section className="border-b border-paper-line bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.08fr_.92fr] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
              Personal fit & styling assistant for India
            </p>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
              One body profile.
              <br />
              <span className="text-brand">Right size</span> in every brand.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-ink-soft sm:text-lg">
              Stop guessing between M and L across brands. Save your measurements once, translate them across verified size charts, and turn fashion inspiration into outfits that actually fit.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-tape px-5 py-3 text-sm font-bold text-ink transition hover:bg-tape-deep"
              >
                Create free Fit Passport <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/for-brands"
                className="inline-flex items-center gap-2 rounded-xl border border-paper-line bg-white px-5 py-3 text-sm font-semibold text-brand transition hover:bg-brand-soft"
              >
                <Store className="h-4 w-4" aria-hidden /> For clothing brands
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-ink-mute">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-verified" aria-hidden /> Free for shoppers</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-verified" aria-hidden /> Verified charts only</span>
              <span className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4 text-verified" aria-hidden /> Private & deletable data</span>
            </div>
          </div>

          <InteractiveFitPreview />
        </div>
      </section>

      {/* Live Catalog Trust Strip */}
      {summary && (summary.active_brands > 0 || summary.verified_charts > 0) && (
        <section className="border-b border-paper-line bg-brand text-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-7 sm:grid-cols-4 sm:px-6">
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-tape">{summary.active_brands}</p>
              <p className="mt-0.5 text-xs uppercase tracking-wider text-white/75">Active brands</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-tape">{summary.verified_charts}</p>
              <p className="mt-0.5 text-xs uppercase tracking-wider text-white/75">Verified size charts</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-tape">{summary.categories}</p>
              <p className="mt-0.5 text-xs uppercase tracking-wider text-white/75">Garment categories</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold tabular-nums text-tape">{summary.published_products}</p>
              <p className="mt-0.5 text-xs uppercase tracking-wider text-white/75">Published products</p>
            </div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">How it works</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            From measuring tape to confident checkout.
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="rounded-2xl border border-paper-line bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
                  <step.icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="font-display text-2xl font-bold text-paper-line">{step.number}</span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-soft">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Two pillars */}
      <section id="features" className="border-y border-paper-line bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl bg-brand p-7 text-white sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-tape">Pillar 1 · Fit engine</p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                “What size will fit me in this brand?”
              </h2>
              <ul className="mt-6 space-y-3 text-sm text-white/85">
                <li className="flex gap-2.5"><Ruler className="mt-0.5 h-4 w-4 shrink-0 text-tape" aria-hidden /> Guided cm / inch input stored canonically in cm</li>
                <li className="flex gap-2.5"><Layers className="mt-0.5 h-4 w-4 shrink-0 text-tape" aria-hidden /> Instant cross-brand size comparison matrix</li>
                <li className="flex gap-2.5"><Users className="mt-0.5 h-4 w-4 shrink-0 text-tape" aria-hidden /> Multiple family profiles & slim/regular/relaxed preferences</li>
                <li className="flex gap-2.5"><RefreshCcw className="mt-0.5 h-4 w-4 shrink-0 text-tape" aria-hidden /> Feedback loop tracking real fit outcomes and chart revisions</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-paper-line bg-paper p-7 sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">Pillar 2 · Style studio</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
                “How do I build a look I’ll love wearing?”
              </h2>
              <ul className="mt-6 space-y-3 text-sm text-ink-soft">
                <li className="flex gap-2.5"><Bookmark className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden /> Save Instagram or social inspiration links per profile</li>
                <li className="flex gap-2.5"><ShoppingBag className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden /> Match catalog pieces by occasion and style keywords</li>
                <li className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-verified" aria-hidden /> Every matched item displays your recommended size</li>
                <li className="flex gap-2.5"><Camera className="mt-0.5 h-4 w-4 shrink-0 text-ink-mute" aria-hidden /> Roadmap: phone camera scan & AR virtual try-on</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* B2B strip */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-brand/20 bg-brand-soft p-7 sm:flex-row sm:items-center sm:p-9">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[.16em] text-brand">For D2C fashion brands</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
              Cut size-related returns & earn buyer trust.
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              Upload charts via CSV, list products, and track real self-reported fit feedback grouped by chart revision—so you know which sizes run tight or loose.
            </p>
          </div>
          <Link
            href="/for-brands"
            className="shrink-0 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep"
          >
            Calculate your ROI
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-paper-line bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Frequently asked questions</h2>
          <div className="mt-8 divide-y divide-paper-line border-y border-paper-line">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-semibold text-ink">
                  {item.q}
                  <span className="text-xl text-brand transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2.5 text-sm leading-6 text-ink-soft">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Ready to stop guessing your size?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm text-ink-soft sm:text-base">
          Set up your Fit Passport in under two minutes and compare your size across verified brands right away.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-tape px-6 py-3 text-sm font-bold text-ink transition hover:bg-tape-deep"
          >
            Get started free <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center rounded-xl border border-paper-line bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-paper"
          >
            Sign in
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
