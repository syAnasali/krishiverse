import { CropSchema, type Crop, type CropSlug } from "@/lib/schemas";
import { chickpea } from "./chickpea";
import { cotton } from "./cotton";
import { rice } from "./rice";
import { tomato } from "./tomato";
import { wheat } from "./wheat";

export const CROPS: Crop[] = [wheat, rice, cotton, chickpea, tomato];

export const ALL_CROP_SLUGS: CropSlug[] = CROPS.map((crop) => crop.slug);

export function getCropBySlug(slug: string): Crop | undefined {
  return CROPS.find((crop) => crop.slug === slug);
}

export function validateAllCrops(): Crop[] {
  return CROPS.map((crop) => CropSchema.parse(crop));
}
