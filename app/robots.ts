import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: "https://ronakchavda.dev/sitemap.xml", host: "https://ronakchavda.dev" };
}
