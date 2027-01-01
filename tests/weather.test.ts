import assert from "node:assert/strict";
import test from "node:test";
import { DISTRICT_PRESETS } from "@/data/districts";
import { getCropBySlug } from "@/data/crops";
import { buildDailyPlan, scanDiseaseRisks } from "@/lib/engines";
import {
  buildScenarioWeather,
  describeWeatherCode,
  parseOpenMeteoResponse,
} from "@/lib/weather";

test("district presets cover diverse Indian agro-climatic zones with valid coordinates", () => {
  assert.ok(DISTRICT_PRESETS.length >= 15);
  const soils = new Set(DISTRICT_PRESETS.map((d) => d.commonSoil));
  assert.ok(soils.has("alluvial"));
  assert.ok(soils.has("black"));
  assert.ok(soils.has("red"));
  assert.ok(soils.has("clay"));
  for (const d of DISTRICT_PRESETS) {
    assert.ok(d.lat >= 8 && d.lat <= 37, `${d.id} latitude out of India range`);
    assert.ok(d.lon >= 68 && d.lon <= 98, `${d.id} longitude out of India range`);
  }
});

test("parseOpenMeteoResponse falls back cleanly to hourly humidity when daily mean is absent", () => {
  const samplePayload = {
    current: { temperature_2m: 26.4, relative_humidity_2m: 62 },
    daily: {
      time: ["2026-12-30", "2026-12-31"],
      temperature_2m_min: [14.2, 13.8],
      temperature_2m_max: [27.5, 28.1],
      precipitation_sum: [0, 5.4],
      precipitation_probability_max: [10, 65],
      wind_speed_10m_max: [9.2, 14.7],
      weather_code: [1, 61],
      et0_fao_evapotranspiration: [3.2, 2.8],
    },
    hourly: {
      time: ["2026-12-30T00:00", "2026-12-30T12:00", "2026-12-31T00:00", "2026-12-31T12:00"],
      relative_humidity_2m: [70, 50, 84, 76],
    },
  };

  const bundle = parseOpenMeteoResponse(
    samplePayload,
    "Indore",
    "2026-12-30T06:00:00.000Z"
  );
  assert.equal(bundle.source, "live");
  assert.equal(bundle.days.length, 2);
  assert.equal(bundle.days[0].humidityPct, 60); // avg(70, 50)
  assert.equal(bundle.days[1].humidityPct, 80); // avg(84, 76)
  assert.equal(bundle.days[1].rainMm, 5.4);
  assert.equal(describeWeatherCode(61).icon, "rain");
  assert.equal(describeWeatherCode(0).icon, "sun");
});

test("demo weather scenarios deterministically trigger expected farm engine responses", () => {
  const tomato = getCropBySlug("tomato")!;
  const wheat = getCropBySlug("wheat")!;

  const humid = buildScenarioWeather("humid_blight", "Indore", "2026-12-30");
  const humidScan = scanDiseaseRisks(tomato, "fruit_set", humid.days);
  assert.equal(humidScan.highestRisk, "high");
  assert.equal(humidScan.alerts[0].rule.id, "tomato-late-blight");

  const rain = buildScenarioWeather("heavy_rain", "Indore", "2026-12-30");
  const rainPlan = buildDailyPlan(wheat, "2026-12-05", "2026-12-30", 1, rain.days);
  assert.equal(rainPlan.irrigation.action, "pause");
  const rainScan = scanDiseaseRisks(wheat, "cri", rain.days);
  assert.ok(rainScan.hazards.some((h) => h.kind === "heavy_rain"));
  assert.equal(rainScan.sprayWindow.status, "avoid");

  const heat = buildScenarioWeather("heatwave", "Indore", "2026-12-30");
  const heatPlan = buildDailyPlan(wheat, "2026-12-05", "2026-12-30", 1, heat.days);
  assert.equal(heatPlan.irrigation.action, "irrigate");
  const heatScan = scanDiseaseRisks(wheat, "grain_fill", heat.days);
  assert.ok(heatScan.hazards.some((h) => h.kind === "heatwave"));
});
