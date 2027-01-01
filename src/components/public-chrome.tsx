import Link from "next/link";
import { Ruler } from "lucide-react";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-paper-line/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-brand">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-tape">
            <Ruler className="h-4 w-4" aria-hidden />
          </span>
          <span>
            naapmitra<span className="text-tape-deep">.</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink-soft md:flex" aria-label="Public navigation">
          <Link href="/#how-it-works" className="transition hover:text-brand">How it works</Link>
          <Link href="/#features" className="transition hover:text-brand">Features</Link>
          <Link href="/for-brands" className="transition hover:text-brand">For brands</Link>
          <Link href="/#faq" className="transition hover:text-brand">FAQ</Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-paper hover:text-ink">
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-deep"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-paper-line bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="font-display text-xl font-bold text-brand">
              naapmitra<span className="text-tape-deep">.</span>
            </p>
            <p className="max-w-xs text-sm leading-6 text-ink-mute">
              India’s personal fit and styling assistant. Measure once, know your size across brands, and wear looks you feel confident in.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[.14em] text-ink">Product</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li><Link href="/recommend" className="hover:text-brand">Find my size</Link></li>
              <li><Link href="/profiles" className="hover:text-brand">Fit Passport</Link></li>
              <li><Link href="/style-inspirations" className="hover:text-brand">Style Studio</Link></li>
              <li><Link href="/products" className="hover:text-brand">Discover products</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[.14em] text-ink">For Brands</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li><Link href="/for-brands" className="hover:text-brand">Return-reduction ROI</Link></li>
              <li><Link href="/for-brands#integration" className="hover:text-brand">Catalog & chart sync</Link></li>
              <li><Link href="/register" className="hover:text-brand">Partner account</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[.14em] text-ink">Trust & Legal</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li><Link href="/privacy" className="hover:text-brand">Privacy policy</Link></li>
              <li><Link href="/terms" className="hover:text-brand">Terms of service</Link></li>
              <li><Link href="/settings" className="hover:text-brand">Data export & deletion</Link></li>
            </ul>
          </div>
        </div>
        <div className="ruler mt-10 text-ink/15" aria-hidden />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-mute">
          <p>© {new Date().getFullYear()} NaapMitra. Built for better fits and fewer returns.</p>
          <p>DPDP-ready privacy · Transparent rule-based sizing</p>
        </div>
      </div>
    </footer>
  );
}
