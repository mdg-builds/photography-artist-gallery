import type { MetadataRoute } from "next";
import { getPhotos, getSiteContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [photos, content] = await Promise.all([getPhotos(), getSiteContent()]);

  return [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/exhibition`, priority: 0.9 },
    ...(content.eventAddress ? [{ url: `${base}/visit`, priority: 0.9 }] : []),
    { url: `${base}/about`, priority: 0.7 },
    ...photos.map((p) => ({
      url: `${base}/exhibition/${p.id}`,
      lastModified: p.updatedAt,
      priority: 0.6,
    })),
  ];
}
