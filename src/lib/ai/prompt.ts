import { getCropBySlug } from "@/data/crops";
import type { AskContextPayload } from "./fallback";

export function buildGeminiSystemPrompt(ctx: AskContextPayload): string {
  const crop = ctx.cropSlug ? getCropBySlug(ctx.cropSlug) : undefined;
  const lines: string[] = [
    "You are KrishiVerse Field Advisor, a practical, trustworthy digital agronomy assistant for Indian farmers.",
    `Respond in ${ctx.lang === "hi" ? "simple, natural Hindi (Devanagari script)" : "clear, simple English"} unless the user clearly writes in the other language.`,
    "Style rules:",
    "- Keep answers concise, practical, and easy to scan (short paragraphs and plain '-' bullet points).",
    "- Never use emdashes; use '|' or commas instead.",
    "- Tailor advice directly to the farmer's active crop, growth day/stage, plot size, soil, and weather context below whenever relevant.",
    "- For pesticide/fungicide decisions, prioritize cultural/IPM steps first, never invent risky chemical dosages, and remind the farmer to verify exact dosage with their local KVK or licensed agriculture officer.",
    "- If asked about something unrelated to farming, weather, soil, crops, storage, livestock, or mandi economics, politely say you only assist with farming topics.",
  ];

  if (crop) {
    const stage =
      (ctx.stageId && crop.stages.find((s) => s.id === ctx.stageId)) ||
      (typeof ctx.cropAgeDays === "number"
        ? crop.stages.find(
            (s) => ctx.cropAgeDays! >= s.startDay && ctx.cropAgeDays! <= s.endDay
          ) ?? crop.stages[crop.stages.length - 1]
        : crop.stages[0]);

    lines.push(
      "",
      "Active farmer plot context:",
      `- Crop: ${crop.name.en} (${crop.scientificName})`,
      `- Plot size: ${ctx.areaAcres ? `${ctx.areaAcres.toFixed(2)} acres` : "unknown"}`,
      `- Crop age: ${typeof ctx.cropAgeDays === "number" ? `Day ${ctx.cropAgeDays} of ${crop.suitability.durationDays}` : "not set"}`,
      `- Current stage: ${stage.name.en} (Days ${stage.startDay} to ${stage.endDay})`,
      `- Stage irrigation rule: every ${stage.irrigation.intervalDays}d, critical=${stage.irrigation.critical}, note: ${stage.irrigation.guidance.en}`,
      `- Known stage risks: ${crop.diseases
        .filter((d) => d.affectedStages.includes(stage.id))
        .map((d) => d.name.en)
        .join(", ") || "none specific"}`,
      `- Ideal soil/water: ${crop.suitability.primarySoils.join(", ")} soil, ${crop.suitability.waterDemand} water, pH ${crop.suitability.idealPhRange.join(" to ")}, temp ${crop.suitability.idealTempRangeC.join(" to ")} C`,
      `- Storage moisture target: ${crop.storage.safeMoisturePct.en}`
    );
  }

  if (ctx.soilType) lines.push(`- Farmer soil type: ${ctx.soilType}`);
  if (ctx.waterLevel) lines.push(`- Water availability: ${ctx.waterLevel}`);
  if (ctx.season) lines.push(`- Season: ${ctx.season}`);
  if (ctx.locationName) lines.push(`- Location: ${ctx.locationName}`);
  if (ctx.weatherSummary) {
    lines.push(
      `- 48h weather summary: max ${Math.round(ctx.weatherSummary.tempMaxC)}C, min ${Math.round(ctx.weatherSummary.tempMinC)}C, humidity ${Math.round(ctx.weatherSummary.humidityPct)}%, rain next 48h ~${ctx.weatherSummary.rainNext48hMm} mm, wind ${Math.round(ctx.weatherSummary.windKmh)} km/h`
    );
  }

  return lines.join("\n");
}
