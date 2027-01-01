"use client";

import { AnimatedNumber } from "./AnimatedNumber";

interface ScoreDialProps {
  score: number; // 0..100
  tone: "forest" | "ochre" | "brick";
}

/** Engraved field-compass semicircle gauge replacing generic progress bars. */
export function ScoreDial({ score, tone }: ScoreDialProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const r = 30;
  const circumference = Math.PI * r; // semicircle arc length
  const offset = circumference * (1 - clamped / 100);

  const strokeColor =
    tone === "forest" ? "#244f36" : tone === "ochre" ? "#a45610" : "#9a2c22";
  const textClass =
    tone === "forest"
      ? "text-forest"
      : tone === "ochre"
        ? "text-ochre"
        : "text-brick";

  return (
    <div className="relative flex w-[84px] shrink-0 flex-col items-center">
      <svg
        viewBox="0 0 80 48"
        className="w-[84px] overflow-visible"
        aria-hidden="true"
      >
        {/* Subtle engraved compass ticks */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const angle = Math.PI - frac * Math.PI;
          const x1 = 40 + Math.cos(angle) * 35;
          const y1 = 40 - Math.sin(angle) * 35;
          const x2 = 40 + Math.cos(angle) * 39;
          const y2 = 40 - Math.sin(angle) * 39;
          return (
            <line
              key={frac}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#b4ac9a"
              strokeWidth={1.1}
              strokeLinecap="round"
            />
          );
        })}

        {/* Track arc */}
        <path
          d="M 10 40 A 30 30 0 0 1 70 40"
          fill="none"
          stroke="#dcd6c7"
          strokeWidth={4.5}
          strokeLinecap="round"
        />

        {/* Animated value arc */}
        <path
          d="M 10 40 A 30 30 0 0 1 70 40"
          fill="none"
          stroke={strokeColor}
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 620ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>

      <div className="-mt-6 flex items-baseline justify-center tabular">
        <AnimatedNumber
          value={clamped}
          durationMs={520}
          className={`font-serif text-[1.45rem] leading-none font-medium ${textClass}`}
        />
        <span className="ml-[1px] font-mono text-[0.62rem] text-subtle">/100</span>
      </div>
    </div>
  );
}
