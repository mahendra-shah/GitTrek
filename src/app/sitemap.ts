import { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/llms";

/**
 * Bump a page's date when its content meaningfully changes. Using "now" for every
 * page on every request tells crawlers everything changed constantly, which makes
 * them trust the dates less.
 */
const PAGES: { path: string; lastModified: string; changeFrequency: "weekly" | "monthly"; priority: number }[] = [
  { path: "", lastModified: "2026-12-16", changeFrequency: "weekly", priority: 1 },
  { path: "/guide", lastModified: "2026-12-16", changeFrequency: "monthly", priority: 0.8 },
  { path: "/badges", lastModified: "2026-12-16", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", lastModified: "2026-12-16", changeFrequency: "monthly", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, lastModified, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(lastModified),
    changeFrequency,
    priority,
  }));
}
