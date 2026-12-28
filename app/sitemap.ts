import type { MetadataRoute } from "next";
import github from "@/data/github.json";
import { SITE_URL } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: github.updated,
      changeFrequency: "monthly",
      priority: 1,
      images: [`${SITE_URL}/images/ronak-portrait-941.jpg`, `${SITE_URL}/opengraph-image.png`],
    },
  ];
}
