export type ShirtGuideStep = "flat_chest" | "shoulder" | "length" | "overview";

/** Flat, crisp, accessible line-art SVG shirt illustrations highlighting where to measure. Zero gradients. */
export function ShirtMeasureIllustration({ step }: { step: ShirtGuideStep }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-paper-line bg-paper px-6 py-6">
      <svg
        viewBox="0 0 240 200"
        className="h-44 w-full max-w-[240px]"
        role="img"
        aria-label={
          step === "flat_chest"
            ? "Illustration showing flat chest width measured straight across 2 cm below the armpits"
            : step === "shoulder"
              ? "Illustration showing shoulder width measured straight across from seam to seam"
              : step === "length"
                ? "Illustration showing shirt length measured straight down from collar seam to bottom hem"
                : "Flat shirt diagram"
        }
      >
        {/* Flat shirt outline */}
        <path
          d="M84 30 L56 42 L20 76 L46 98 L68 78 L68 176 L172 176 L172 78 L194 98 L220 76 L184 42 L156 30 Q120 48 84 30 Z"
          fill="#FFFFFF"
          stroke="#16171B"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Collar seam */}
        <path d="M84 30 Q120 58 156 30" fill="none" stroke="#16171B" strokeWidth="1.5" strokeDasharray="3 3" />

        {/* Flat Chest line */}
        {step === "flat_chest" && (
          <g>
            <line x1="68" y1="88" x2="172" y2="88" stroke="#22306B" strokeWidth="3" />
            <polygon points="68,88 78,83 78,93" fill="#22306B" />
            <polygon points="172,88 162,83 162,93" fill="#22306B" />
            <rect x="88" y="64" width="64" height="18" rx="4" fill="#F4C430" />
            <text x="120" y="76" textAnchor="middle" fontSize="10" fontWeight="700" fill="#16171B">
              FLAT CHEST
            </text>
          </g>
        )}

        {/* Shoulder seam-to-seam line */}
        {step === "shoulder" && (
          <g>
            <circle cx="56" cy="42" r="4.5" fill="#F4C430" stroke="#22306B" strokeWidth="2" />
            <circle cx="184" cy="42" r="4.5" fill="#F4C430" stroke="#22306B" strokeWidth="2" />
            <line x1="56" y1="42" x2="184" y2="42" stroke="#22306B" strokeWidth="3" />
            <rect x="88" y="14" width="64" height="18" rx="4" fill="#F4C430" />
            <text x="120" y="26" textAnchor="middle" fontSize="10" fontWeight="700" fill="#16171B">
              SHOULDER
            </text>
          </g>
        )}

        {/* Length collar-to-hem line */}
        {step === "length" && (
          <g>
            <line x1="120" y1="42" x2="120" y2="176" stroke="#22306B" strokeWidth="3" />
            <polygon points="120,42 115,52 125,52" fill="#22306B" />
            <polygon points="120,176 115,166 125,166" fill="#22306B" />
            <rect x="130" y="102" width="52" height="18" rx="4" fill="#F4C430" />
            <text x="156" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#16171B">
              LENGTH
            </text>
          </g>
        )}

        {/* Empty / overview clean markers */}
        {step === "overview" && (
          <g opacity="0.85">
            <line x1="68" y1="88" x2="172" y2="88" stroke="#22306B" strokeWidth="2" strokeDasharray="4 4" />
            <line x1="56" y1="42" x2="184" y2="42" stroke="#22306B" strokeWidth="2" strokeDasharray="4 4" />
            <line x1="120" y1="42" x2="120" y2="176" stroke="#F4C430" strokeWidth="2.5" strokeDasharray="4 4" />
          </g>
        )}
      </svg>
    </div>
  );
}
