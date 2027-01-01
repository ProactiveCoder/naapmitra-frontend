"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, FileSpreadsheet, ShieldCheck, Store } from "lucide-react";
import { useState } from "react";
import { PublicFooter, PublicHeader } from "@/components/public-chrome";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export default function ForBrandsPage() {
  const [monthlyOrders, setMonthlyOrders] = useState(5000);
  const [aov, setAov] = useState(1499);
  const [returnRate, setReturnRate] = useState(22);
  const [sizeShare, setSizeShare] = useState(55);
  const [reduction, setReduction] = useState(25);
  const [handlingCost, setHandlingCost] = useState(180);

  const annualReturns = monthlyOrders * 12 * (returnRate / 100);
  const annualSizeReturns = annualReturns * (sizeShare / 100);
  const avoidedReturns = annualSizeReturns * (reduction / 100);
  const annualSavings = avoidedReturns * (handlingCost + aov * 0.12);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <PublicHeader />

      <section className="border-b border-paper-line bg-brand py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-tape">NaapMitra for Brands</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Every avoided size return protects your margin and your customer.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/80">
            Give shoppers honest, measurement-backed size guidance across your entire catalog. Turn post-purchase fit feedback into sharper size charts.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
          <div className="space-y-6 rounded-2xl border border-paper-line bg-white p-6 sm:p-8">
            <div>
              <h2 className="font-display text-2xl font-bold">Return-Reduction ROI Calculator</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Adjust these assumptions for your store. Estimates are illustrative planning figures (includes reverse-logistics cost plus 12% margin/restocking impact per avoided return).
              </p>
            </div>

            <SliderField label="Monthly apparel orders" value={monthlyOrders} min={500} max={50000} step={500} display={monthlyOrders.toLocaleString("en-IN")} onChange={setMonthlyOrders} />
            <SliderField label="Average order value (₹)" value={aov} min={499} max={8000} step={100} display={formatINR(aov)} onChange={setAov} />
            <SliderField label="Overall return rate (%)" value={returnRate} min={5} max={45} step={1} display={`${returnRate}%`} onChange={setReturnRate} />
            <SliderField label="Share of returns due to sizing (%)" value={sizeShare} min={20} max={80} step={1} display={`${sizeShare}%`} onChange={setSizeShare} />
            <SliderField label="Expected reduction in size returns (%)" value={reduction} min={10} max={50} step={1} display={`${reduction}%`} onChange={setReduction} />
            <SliderField label="Reverse logistics cost per return (₹)" value={handlingCost} min={60} max={450} step={10} display={formatINR(handlingCost)} onChange={setHandlingCost} />
          </div>

          <div className="flex flex-col justify-between rounded-2xl bg-ink p-6 text-white sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-tape">Estimated annual impact</p>
              <p className="mt-3 font-display text-4xl font-bold tabular-nums text-tape sm:text-5xl">
                {formatINR(annualSavings)}
              </p>
              <p className="mt-2 text-sm text-white/70">projected annual savings from fewer size-related returns</p>

              <div className="mt-8 space-y-4 border-t border-white/15 pt-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/70">Current size returns / year</span>
                  <span className="font-semibold tabular-nums">{Math.round(annualSizeReturns).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Returns potentially avoided</span>
                  <span className="font-semibold tabular-nums text-tape">{Math.round(avoidedReturns).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Estimated ROI vs Growth plan (₹14,999/mo)</span>
                  <span className="font-semibold tabular-nums text-emerald-300">
                    {(annualSavings / (14999 * 12)).toFixed(1)}×
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Link
                href="/register"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-tape px-5 py-3 text-sm font-bold text-ink transition hover:bg-tape-deep"
              >
                Create merchant account <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <p className="mt-3 text-center text-xs text-white/55">
                Start with a free pilot. No card required to register.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="integration" className="border-t border-paper-line bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-bold">Everything your brand needs</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              { icon: FileSpreadsheet, title: "CSV Chart Import & Verification", body: "Upload size charts in minutes with line-level validation and revision tracking before going live." },
              { icon: BarChart3, title: "Fit Feedback & Chart Quality", body: "See aggregated self-reported fit ratings grouped by engine version and chart revision—spot sizing drift early." },
              { icon: ShieldCheck, title: "Merchant Portal & Review Workflow", body: "Submit products, manage available size variants, and keep your catalog accurate inside one role-based portal." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-paper-line p-6">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-brand-soft text-brand">
                  <item.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-14">
            <h2 className="font-display text-2xl font-bold">Simple pilot pricing (INR)</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {[
                { name: "Shopper", price: "₹0", note: "Forever free", points: ["Unlimited Fit Passports", "Cross-brand size matrix", "Style Studio & wishlists", "Full data export & deletion"] },
                { name: "Brand Starter", price: "₹4,999/mo", note: "Pilot rate", points: ["Up to 5 verified size charts", "100 published catalog SKUs", "CSV chart import workflow", "Aggregated fit feedback overview"], highlight: true },
                { name: "Brand Growth", price: "₹14,999/mo", note: "Scaling D2C", points: ["Unlimited verified charts", "Unlimited SKUs & variants", "Revision-level chart quality analytics", "Priority onboarding support"] },
              ].map((tier) => (
                <div
                  key={tier.name}
                  className={`rounded-2xl border p-6 ${tier.highlight ? "border-brand bg-brand-soft" : "border-paper-line bg-white"}`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold">{tier.name}</h3>
                    <Store className="h-4 w-4 text-ink-mute" aria-hidden />
                  </div>
                  <p className="mt-3 font-display text-3xl font-bold tabular-nums">{tier.price}</p>
                  <p className="text-xs text-ink-mute">{tier.note}</p>
                  <ul className="mt-5 space-y-2 text-sm text-ink-soft">
                    {tier.points.map((pt) => <li key={pt}>• {pt}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}

function SliderField({
  label, value, min, max, step, display, onChange,
}: {
  label: string; value: number; min: number; max: number; step: number; display: string;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className="font-display font-bold tabular-nums text-brand">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-brand"
      />
    </label>
  );
}
