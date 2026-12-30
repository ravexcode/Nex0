import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zero.ravexcode.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/auth/",
          "/dashboard",
          "/projects",
          "/settings",
          "/todo",
          "/users",
          "/ai",
          "/get-started",
          "/oauth/",
          "/auth/clear-session",
          "/mcp",
          "/settings/mcp",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
