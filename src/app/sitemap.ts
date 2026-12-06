import type { MetadataRoute } from "next";
import { getRepository } from "@/lib/db";
import { getSiteUrl } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${base}/accommodation`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/gallery`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/enquire`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const repo = await getRepository();
    const apartments = await repo.listApartments();
    const apartmentRoutes: MetadataRoute.Sitemap = apartments.map((apt) => ({
      url: `${base}/accommodation/${apt.slug}`,
      lastModified: new Date(apt.updatedAt),
      changeFrequency: "weekly",
      priority: 0.85,
    }));
    return [...staticRoutes, ...apartmentRoutes];
  } catch {
    return staticRoutes;
  }
}
