import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: ["/", "/privacy", "/login"], disallow: ["/home", "/profile", "/journey", "/quests/", "/worlds/", "/arcade", "/psikotes", "/wonder", "/tools/", "/onboarding"] }],
    ...(base ? { sitemap: `${base}/sitemap.xml` } : {}),
  };
}
