"use client";

/** Golden-hour Indian farmland hero with calm depth parallax layers. */
export function FarmHeroBackdrop({
  parallaxX = 0,
  parallaxY = 0,
  scrollOffset = 0,
}: {
  parallaxX?: number;
  parallaxY?: number;
  scrollOffset?: number;
}) {
  const s = Math.min(480, Math.max(0, scrollOffset));
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#193524" />
            <stop offset="48%" stopColor="#264d34" />
            <stop offset="82%" stopColor="#7a683c" />
            <stop offset="100%" stopColor="#b8843f" />
          </linearGradient>
          <radialGradient id="sun-glow" cx="82%" cy="28%" r="42%">
            <stop offset="0%" stopColor="#ffe7a8" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#e6a953" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#e6a953" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hill-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#355e43" />
            <stop offset="100%" stopColor="#1f3e2b" />
          </linearGradient>
          <linearGradient id="hill-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2e5938" />
            <stop offset="100%" stopColor="#162e1f" />
          </linearGradient>
          <linearGradient id="field-near" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#162d1f" />
            <stop offset="60%" stopColor="#244f36" />
            <stop offset="100%" stopColor="#3a633e" />
          </linearGradient>
          <linearGradient id="left-scrim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#13261a" stopOpacity="0.68" />
            <stop offset="56%" stopColor="#13261a" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#13261a" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        <rect width="1200" height="420" fill="url(#sky)" />

        {/* Sky + rising sun (slowest parallax + gently descends as you scroll) */}
        <g
          style={{
            transform: `translate3d(${parallaxX * -6}px, ${parallaxY * -4 + s * 0.22}px, 0)`,
            transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <rect width="1200" height="420" fill="url(#sun-glow)" />
          <circle cx="984" cy="116" r="46" fill="#ffefc1" opacity="0.86" />
          <circle cx="984" cy="116" r="82" fill="#ffe093" opacity="0.16" />
        </g>

        {/* Far hills (mid-slow depth + subtle scroll lag) */}
        <g
          style={{
            transform: `translate3d(${parallaxX * -12}px, ${parallaxY * -6 + s * 0.14}px, 0)`,
            transition: "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <path
            d="M-30 248 Q210 176 470 218 T950 186 Q1090 172 1230 210 L1230 440 L-30 440 Z"
            fill="url(#hill-far)"
            opacity="0.9"
          />
        </g>

        {/* Mid terraced hills + furrow lines */}
        <g
          style={{
            transform: `translate3d(${parallaxX * -18}px, ${parallaxY * -8 + s * 0.08}px, 0)`,
            transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <path
            d="M-30 286 Q280 226 560 274 T1230 240 L1230 440 L-30 440 Z"
            fill="url(#hill-mid)"
          />
          <path d="M360 420 Q610 318 1220 272" stroke="#d7a84e" strokeWidth="1.5" fill="none" opacity="0.32" />
          <path d="M490 420 Q720 330 1220 296" stroke="#d7a84e" strokeWidth="1.5" fill="none" opacity="0.28" />
          <path d="M640 420 Q840 342 1220 322" stroke="#f3d68b" strokeWidth="1.4" fill="none" opacity="0.28" />
        </g>

        {/* Foreground contour + staggered swaying wheat stalks (rises slightly on scroll) */}
        <g
          style={{
            transform: `translate3d(${parallaxX * -24}px, ${parallaxY * -10 - s * 0.05}px, 0)`,
            transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <path
            d="M-30 326 Q290 292 640 336 T1230 308 L1230 440 L-30 440 Z"
            fill="url(#field-near)"
          />
          <g opacity="0.74">
            {[940, 974, 1006, 1038, 1072, 1106, 1138, 1170].map((x, idx) => (
              <path
                key={x}
                className={
                  idx % 3 === 0
                    ? "animate-stalk-1"
                    : idx % 3 === 1
                      ? "animate-stalk-2"
                      : "animate-stalk-3"
                }
                d={`M${x} 420 Q${x - 8} ${360 - (idx % 3) * 18} ${x + 6} ${304 - (idx % 4) * 14}`}
                stroke="#dfba68"
                strokeWidth={idx % 2 === 0 ? 2.4 : 1.7}
                fill="none"
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>

        <rect width="1200" height="420" fill="url(#left-scrim)" />
      </svg>

      {/* Drifting morning mist */}
      <div
        className="animate-mist-drift absolute inset-x-[-10%] bottom-0 h-32"
        style={{
          background:
            "radial-gradient(ellipse at 65% 85%, rgba(255,246,220,0.2) 0%, transparent 68%)",
        }}
      />
    </div>
  );
}

/** Warm sunlit harvest-store banner backdrop for /storage. */
export function StorageHeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        viewBox="0 0 1200 260"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="barn-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#261f15" />
            <stop offset="58%" stopColor="#463723" />
            <stop offset="100%" stopColor="#7a5b32" />
          </linearGradient>
          <linearGradient id="barn-scrim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1b150e" stopOpacity="0.72" />
            <stop offset="58%" stopColor="#1b150e" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#1b150e" stopOpacity="0.14" />
          </linearGradient>
        </defs>
        <rect width="1200" height="260" fill="url(#barn-bg)" />
        <polygon points="820,0 1010,0 740,260 540,260" fill="#f7e2b2" opacity="0.11" />
        <polygon points="990,0 1130,0 920,260 770,260" fill="#f7e2b2" opacity="0.08" />
        <g transform="translate(860,96)" opacity="0.86">
          <rect x="0" y="138" width="290" height="12" rx="2" fill="#2c2116" />
          <rect x="18" y="150" width="26" height="14" fill="#241b12" />
          <rect x="246" y="150" width="26" height="14" fill="#241b12" />
          <rect x="8" y="88" width="88" height="50" rx="14" fill="#a88450" />
          <rect x="102" y="88" width="88" height="50" rx="14" fill="#9a7746" />
          <rect x="196" y="88" width="88" height="50" rx="14" fill="#b38e58" />
          <rect x="44" y="42" width="92" height="48" rx="14" fill="#bc9660" />
          <rect x="142" y="42" width="92" height="48" rx="14" fill="#a47f4c" />
          <rect x="94" y="2" width="92" height="42" rx="13" fill="#c7a26b" />
        </g>
        <rect width="1200" height="260" fill="url(#barn-scrim)" />
      </svg>
    </div>
  );
}
