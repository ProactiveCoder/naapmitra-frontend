import { PublicFooter, PublicHeader } from "@/components/public-chrome";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-ink-mute">Last updated: January 2027 · Designed for India DPDP Act 2023 readiness</p>

        <div className="mt-8 space-y-6 rounded-2xl border border-paper-line bg-white p-6 text-sm leading-7 text-ink-soft sm:p-8">
          <section>
            <h2 className="font-display text-lg font-bold text-ink">1. What we collect</h2>
            <p className="mt-2">
              NaapMitra collects only the information you actively provide: account details (name, email, hashed password), Fit Passports (label, gender category, birth year, fit preference), body measurements (stored canonically in cm and kg), saved style reference links and notes, wishlists, and optional self-reported purchase or fit feedback.
            </p>
          </section>
          <section>
            <h2 className="font-display text-lg font-bold text-ink">2. How we use your data</h2>
            <p className="mt-2">
              Your measurements are used strictly to calculate size recommendations across verified size charts and display fit comparisons for your own profiles. We never sell your personal body measurements to advertisers or third parties.
            </p>
          </section>
          <section>
            <h2 className="font-display text-lg font-bold text-ink">3. Access isolation</h2>
            <p className="mt-2">
              Profiles, measurement histories, and style inspirations are strictly scoped to the authenticated account owner. Merchants only receive aggregated, anonymized product fit-feedback counts—never your individual measurements or identity.
            </p>
          </section>
          <section>
            <h2 className="font-display text-lg font-bold text-ink">4. Export & permanent deletion</h2>
            <p className="mt-2">
              You can export your complete measurement history in JSON from any profile page, delete individual profiles, or permanently delete your entire account and associated data directly from Account Settings.
            </p>
          </section>
          <section>
            <h2 className="font-display text-lg font-bold text-ink">5. Future camera/AR scanning</h2>
            <p className="mt-2">
              When camera-based body measurement or AR try-on features launch, they will be strictly opt-in with explicit consent, and raw camera captures will not be stored unless you explicitly choose to save them.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
