import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { locales } from "@/lib/locales";

// One-page landing: the home page plus the privacy policy the lead form links to.
const PAGES = ["", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((path) =>
    locales.map((locale) => ({
      url: `${SITE.url}/${locale}${path}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.3,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [l, `${SITE.url}/${l}${path}`])),
          "x-default": `${SITE.url}/ru${path}`,
        },
      },
    })),
  );
}
