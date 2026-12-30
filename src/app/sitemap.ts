import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zero.ravexcode.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const marketingRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/product`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/insiders`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    ...["getting-started", "concepts", "mcp", "self-hosting", "changelog"].map((page) => ({
      url: `${siteUrl}/insiders/${page}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    { url: `${siteUrl}/support`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const legalRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/legal/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/legal/tos`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/legal/license`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  return [...marketingRoutes, ...legalRoutes];
}
