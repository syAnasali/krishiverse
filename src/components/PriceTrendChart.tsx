"use client";

import { useState } from "react";
import type { MonthlyPricePoint } from "@/lib/engines/profit";
import { useLanguage } from "@/lib/i18n/context";
import { MONTH_LABELS_SHORT, formatINR } from "@/lib/units";

interface PriceTrendChartProps {
  points: MonthlyPricePoint[];
  harvestMonthIndex: number;
  onSelectHarvestMonth?: (monthIndex: number) => void;
}

export function PriceTrendChart({
  points,
  harvestMonthIndex,
  onSelectHarvestMonth,
}: PriceTrendChartProps) {
  const { lang, t } = useLanguage();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const prices = points.map((p) => p.pricePerQuintal);
  const minVal = Math.min(...prices) * 0.88;
  const maxVal = Math.max(...prices) * 1.06;
  const range = Math.max(1, maxVal - minVal);
  const avgVal = Math.round(prices.reduce((s, v) => s + v, 0) / prices.length);

  const focused =
    hoveredIdx !== null
      ? points[hoveredIdx]
      : points[harvestMonthIndex] ?? points[0];

  const svgW = 640;
  const svgH = 195;
  const padTop = 18;
  const padBottom = 30;
  const chartH = svgH - padTop - padBottom;
  const slotW = svgW / 12;
  const barW = 30;

  const avgY = padTop + chartH - ((avgVal - minVal) / range) * chartH;

  return (
    <div className="border-y border-rule py-4">
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 text-[0.84rem]">
        <p className="tabular text-ink">
          <span className="font-semibold">
            {t(MONTH_LABELS_SHORT[focused.monthIndex])}
          </span>
          :{" "}
          <span className="font-mono text-[1rem] font-semibold text-forest">
            {formatINR(focused.pricePerQuintal)}
          </span>
          <span className="text-subtle">
            {" "}
            / {lang === "en" ? "quintal" : "क्विंटल"}
          </span>
          {focused.isHarvestMonth && (
            <span className="ml-2 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-ochre">
              | {lang === "en" ? "Harvest" : "कटाई"}
            </span>
          )}
          {focused.isPeakMonth && (
            <span className="ml-2 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-forest">
              | {lang === "en" ? "Peak" : "सर्वोच्च"}
            </span>
          )}
        </p>

        <div className="flex items-center gap-4 text-[0.72rem] text-subtle">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-ochre" />
            {lang === "en" ? "Harvest" : "कटाई"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-forest" />
            {lang === "en" ? "Peak" : "सर्वोच्च"}
          </span>
          <span className="font-mono tabular">
            {lang === "en" ? "Avg" : "औसत"} {formatINR(avgVal)}
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        role="img"
        aria-label={
          lang === "en"
            ? "12-month indicative seasonal price trend"
            : "12-माह का अनुमानित मौसमी भाव रुझान"
        }
        className="w-full overflow-visible"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <line
          x1={0}
          x2={svgW}
          y1={avgY}
          y2={avgY}
          stroke="#b4ac9a"
          strokeDasharray="4 4"
          strokeWidth={1}
        />

        <line
          x1={0}
          x2={svgW}
          y1={padTop + chartH}
          y2={padTop + chartH}
          stroke="#d4cec0"
          strokeWidth={1}
        />

        {points.map((pt, idx) => {
          const barH = Math.max(
            8,
            ((pt.pricePerQuintal - minVal) / range) * chartH
          );
          const x = idx * slotW + (slotW - barW) / 2;
          const y = padTop + chartH - barH;
          const fill = pt.isHarvestMonth
            ? "#a45610"
            : pt.isPeakMonth
              ? "#244f36"
              : hoveredIdx === idx
                ? "#50584c"
                : "#cfc8b6";

          return (
            <g
              key={pt.monthIndex}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onClick={() => onSelectHarvestMonth?.(idx)}
            >
              <rect
                x={idx * slotW}
                y={0}
                width={slotW}
                height={svgH}
                fill="transparent"
              />
              <rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                fill={fill}
                rx={3}
                className="animate-bar-grow transition-colors duration-200"
                style={{ animationDelay: `${idx * 28}ms` }}
              />
              <text
                x={idx * slotW + slotW / 2}
                y={svgH - 8}
                textAnchor="middle"
                fontSize={12}
                fill={
                  pt.isHarvestMonth
                    ? "#a45610"
                    : pt.isPeakMonth
                      ? "#244f36"
                      : "#50584c"
                }
                fontWeight={pt.isHarvestMonth || pt.isPeakMonth ? 600 : 400}
              >
                {t(MONTH_LABELS_SHORT[idx])}
              </text>
            </g>
          );
        })}
      </svg>

      <p className="mt-1.5 text-[0.72rem] text-subtle">
        {lang === "en"
          ? "Tap any bar to test a different harvest month. Relative seasonal pattern only | verify live mandi rates."
          : "किसी भी बार पर टैप करके कटाई का माह बदलें। यह अनुमानित मौसमी रुझान है।"}
      </p>
    </div>
  );
}
