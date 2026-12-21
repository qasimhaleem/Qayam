import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { PESHAWAR_AREAS, SITE_URL } from "@/lib/areas";
import { getSitemapHostels } from "@/lib/hostels";

async function getCachedTimestamp() {
  "use cache";
  cacheLife("hours");
  return new Date().toISOString();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [nowIso, hostels] = await Promise.all([
    getCachedTimestamp(),
    getSitemapHostels(),
  ]);
  const now = new Date(nowIso);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/areas`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/map`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const areaRoutes: MetadataRoute.Sitemap = PESHAWAR_AREAS.map((area) => ({
    url: `${SITE_URL}/areas/${area.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const hostelRoutes: MetadataRoute.Sitemap = hostels.map((h) => ({
    url: `${SITE_URL}/hostel/${h.id}`,
    lastModified: new Date(h.lastModified),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...areaRoutes, ...hostelRoutes];
}
