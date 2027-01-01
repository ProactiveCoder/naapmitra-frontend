import { PublicFooter, PublicHeader } from "@/components/public-chrome";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Terms of Service</h1>
        <p className="mt-2 text-sm text-ink-mute">Last updated: January 2027</p>

        <div className="mt-8 space-y-6 rounded-2xl border border-paper-line bg-white p-6 text-sm leading-7 text-ink-soft sm:p-8">
          <section>
            <h2 className="font-display text-lg font-bold text-ink">1. Service scope</h2>
            <p className="mt-2">
              NaapMitra provides rule-based clothing size recommendations by comparing user-supplied body measurements with verified brand size charts, along with personal style-reference organization and catalog matching.
            </p>
          </section>
          <section>
            <h2 className="font-display text-lg font-bold text-ink">2. Recommendation disclaimer</h2>
            <p className="mt-2">
              Fit signals (“Strong range match”, “Moderate range match”, “Weak range match”) are deterministic comparisons against published chart ranges—not calibrated probabilities or guarantees of fit. Actual garment fit may vary by fabric stretch, manufacturing tolerance, and personal comfort preference.
            </p>
          </section>
          <section>
            <h2 className="font-display text-lg font-bold text-ink">3. Third-party links & self-reported data</h2>
            <p className="mt-2">
              Style inspiration links point to external third-party pages; NaapMitra does not host, scan, or claim ownership of third-party imagery. Purchase reports and fit ratings are self-reported by users unless explicitly marked verified.
            </p>
          </section>
          <section>
            <h2 className="font-display text-lg font-bold text-ink">4. Account responsibility</h2>
            <p className="mt-2">
              You are responsible for keeping your credentials secure and ensuring that any profiles you create (e.g., for family members) are added with their consent. Merchants must submit accurate product and size-chart data.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
