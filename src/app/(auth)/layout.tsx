export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_480px]">
      <section className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
        <p className="font-display text-2xl font-bold tracking-tight">Naapmitra</p>
        <div>
          <h2 className="max-w-md font-display text-4xl font-bold leading-tight">
            Your measurements, matched to every brand’s size chart.
          </h2>
          <p className="mt-4 max-w-sm text-white/65">
            Save measurements once for yourself and your family, then see which size fits before you order.
          </p>
        </div>
        <div>
          <div className="ruler text-tape" aria-hidden />
          <div className="mt-1 flex justify-between text-xs text-white/50" aria-hidden>
            <span>0</span><span>50</span><span>100</span><span>150</span><span>200 cm</span>
          </div>
        </div>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </section>
    </div>
  );
}
