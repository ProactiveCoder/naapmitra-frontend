import Link from "next/link";
import { Ruler } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1fr_480px]">
      <section className="hidden flex-col justify-between bg-brand p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-tape text-ink">
            <Ruler className="h-5 w-5" aria-hidden />
          </span>
          <span>naapmitra<span className="text-tape">.</span></span>
        </Link>
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-tape">Fit & Styling Assistant</p>
          <h2 className="mt-3 max-w-md font-display text-4xl font-bold leading-tight">
            Your measurements, matched to every brand’s size chart.
          </h2>
          <p className="mt-4 max-w-sm text-white/75">
            Save measurements once for yourself and your family, see which size fits before you order, and turn style inspiration into wearable outfits.
          </p>
        </div>
        <div>
          <div className="ruler text-tape" aria-hidden />
          <div className="mt-1 flex justify-between text-xs text-white/55" aria-hidden>
            <span>0</span><span>50</span><span>100</span><span>150</span><span>200 cm</span>
          </div>
        </div>
      </section>
      <section className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 font-display text-xl font-bold text-brand lg:hidden">
            naapmitra<span className="text-tape-deep">.</span>
          </Link>
          {children}
        </div>
      </section>
    </div>
  );
}
