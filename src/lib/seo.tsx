import type { Metadata } from "next";
import { SITE } from "@/config/site";
import { getDict, locales, type Locale } from "@/lib/i18n";

/** Per-page metadata with canonical URL, hreflang alternates and Open Graph. `path` is locale-less: "/services". */
export function pageMetadata(locale: Locale, path: string, title: string, description: string): Metadata {
  const t = getDict(locale);
  const languages = Object.fromEntries(locales.map((l) => [l, `/${l}${path}`]));
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ...languages, "x-default": `/ru${path}` },
    },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title,
      description,
      url: `/${locale}${path}`,
      locale: t.ogLocale,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => getDict(l).ogLocale),
      // A page's own openGraph replaces the parent's, so the generated image must be listed explicitly.
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: SITE.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`/${locale}/opengraph-image`] },
  };
}

/** Safe JSON-LD: escapes "<" so content can't close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}

export const businessId = `${SITE.url}/#business`;

export function localBusinessSchema(locale: Locale) {
  const t = getDict(locale);
  return {
    "@context": "https://schema.org",
    "@type": "Electrician",
    "@id": businessId,
    name: SITE.name,
    description: t.meta.description,
    url: `${SITE.url}/${locale}`,
    telephone: SITE.phone.replace(/[^\d+]/g, ""),
    email: SITE.email,
    image: `${SITE.url}/${locale}/opengraph-image`,
    address: { "@type": "PostalAddress", addressLocality: "Tashkent", addressCountry: "UZ" },
    areaServed: [
      { "@type": "City", name: "Tashkent" },
      { "@type": "AdministrativeArea", name: "Tashkent Region" },
    ],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:00",
      closes: "20:00",
    },
    knowsLanguage: ["ru", "uz"],
    sameAs: [`https://t.me/${SITE.telegram}`],
  };
}
