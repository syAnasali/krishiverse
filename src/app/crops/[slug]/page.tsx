import { notFound } from "next/navigation";
import { CropAlmanacView } from "@/components/CropAlmanacView";
import { ALL_CROP_SLUGS, getCropBySlug } from "@/data/crops";
import type { CropSlug } from "@/lib/schemas";

export function generateStaticParams() {
  return ALL_CROP_SLUGS.map((slug) => ({ slug }));
}

export default async function CropPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const crop = getCropBySlug(slug);
  if (!crop) notFound();
  return <CropAlmanacView slug={crop.slug as CropSlug} />;
}
