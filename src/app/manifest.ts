import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KrishiVerse | Farmer Field Almanac",
    short_name: "KrishiVerse",
    description:
      "Free bilingual (English & Hindi) farmer assistant for crop suitability, daily care, weather-triggered disease alerts, safe storage, and profit planning.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f4ee",
    theme_color: "#f6f4ee",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
