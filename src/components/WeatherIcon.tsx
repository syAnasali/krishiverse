import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Sun,
} from "lucide-react";
import type { WeatherIconKind } from "@/lib/weather";

export function WeatherIcon({
  kind,
  className = "h-4 w-4",
}: {
  kind: WeatherIconKind;
  className?: string;
}) {
  switch (kind) {
    case "sun":
      return <Sun className={className} strokeWidth={1.6} />;
    case "partly":
      return <CloudSun className={className} strokeWidth={1.6} />;
    case "fog":
      return <CloudFog className={className} strokeWidth={1.6} />;
    case "rain":
      return <CloudRain className={className} strokeWidth={1.6} />;
    case "storm":
      return <CloudLightning className={className} strokeWidth={1.6} />;
    default:
      return <Cloud className={className} strokeWidth={1.6} />;
  }
}
