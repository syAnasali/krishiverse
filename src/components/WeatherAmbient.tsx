"use client";

import type { WeatherIconKind } from "@/lib/weather";

const RAIN_DROPS = [
  { left: "6%", delay: "0s", dur: "1.05s" },
  { left: "14%", delay: "0.4s", dur: "0.9s" },
  { left: "23%", delay: "0.18s", dur: "1.15s" },
  { left: "34%", delay: "0.62s", dur: "0.95s" },
  { left: "44%", delay: "0.12s", dur: "1.1s" },
  { left: "53%", delay: "0.75s", dur: "0.88s" },
  { left: "64%", delay: "0.3s", dur: "1.05s" },
  { left: "72%", delay: "0.55s", dur: "0.92s" },
  { left: "81%", delay: "0.08s", dur: "1.12s" },
  { left: "89%", delay: "0.48s", dur: "0.96s" },
  { left: "95%", delay: "0.26s", dur: "1.02s" },
];

export type AmbientMode = "rain" | "heat" | "mist" | "sun" | "calm";

export function deriveAmbientMode(
  icon: WeatherIconKind | undefined,
  tempMaxC: number | undefined,
  humidityPct: number | undefined
): AmbientMode {
  if (icon === "rain" || icon === "storm") return "rain";
  if ((tempMaxC ?? 0) >= 35) return "heat";
  if ((humidityPct ?? 0) >= 82 || icon === "fog") return "mist";
  if (icon === "sun" || icon === "partly") return "sun";
  return "calm";
}

/** Subtle GPU-accelerated atmospheric overlay placed inside dark/tinted hero banners. */
export function WeatherAmbient({ mode }: { mode: AmbientMode }) {
  if (mode === "rain") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {RAIN_DROPS.map((drop) => (
          <span
            key={drop.left}
            className="kv-rain-drop"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.dur,
            }}
          />
        ))}
        <div className="absolute inset-0 bg-[#11241c]/18" />
      </div>
    );
  }

  if (mode === "heat") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="animate-heat-pulse absolute -top-20 -right-12 h-72 w-72 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(245,168,66,0.52) 0%, rgba(217,119,6,0.08) 55%, transparent 75%)",
          }}
        />
      </div>
    );
  }

  if (mode === "mist") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="animate-mist-drift absolute inset-x-[-10%] bottom-0 h-2/3"
          style={{
            background:
              "radial-gradient(ellipse at 35% 75%, rgba(235,242,238,0.42) 0%, transparent 65%), radial-gradient(ellipse at 75% 55%, rgba(220,234,226,0.34) 0%, transparent 60%)",
          }}
        />
      </div>
    );
  }

  if (mode === "sun") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="animate-sun-spin absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-35"
          style={{
            background:
              "conic-gradient(from 0deg, rgba(255,232,163,0.38), transparent 22%, rgba(255,232,163,0.22) 45%, transparent 65%, rgba(255,232,163,0.32) 85%, transparent)",
          }}
        />
      </div>
    );
  }

  return null;
}

/** Tiny pulsing radar dot used strictly on High-Risk disease alerts. */
export function RiskPulseDot({ level }: { level: "high" | "moderate" | "low" }) {
  if (level === "high") {
    return (
      <span className="relative inline-flex h-2.5 w-2.5 shrink-0 items-center justify-center">
        <span className="animate-radar absolute inline-flex h-full w-full rounded-full bg-brick" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-brick" />
      </span>
    );
  }
  if (level === "moderate") {
    return (
      <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-ochre" />
    );
  }
  return <span className="inline-flex h-2 w-2 shrink-0 rounded-full bg-forest/45" />;
}
