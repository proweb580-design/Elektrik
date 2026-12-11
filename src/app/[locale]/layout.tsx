import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { preconnect } from "react-dom";
import { Footer, MobileCallBar } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MotionProvider } from "@/components/MotionProvider";
import { SITE } from "@/config/site";
import { getDict, isLocale, locales } from "@/lib/i18n";
import { JsonLd, localBusinessSchema, pageMetadata } from "@/lib/seo";
import "../globals.css";

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope", display: "swap" });

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

// Matches the white header the phone browser bar sits next to.
export const viewport: Viewport = { themeColor: "#FFFFFF" };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  return {
    ...pageMetadata(locale, "", t.meta.title, t.meta.description),
    metadataBase: new URL(SITE.url),
    title: { default: t.meta.title, template: `%s | ${SITE.name}` },
    applicationName: SITE.name,
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  preconnect("https://images.unsplash.com"); // photos start downloading before their <img> is parsed

  return (
    <html lang={locale} className={manrope.variable}>
      <body>
        <MotionProvider>
          <Header locale={locale} t={{ nav: t.nav, header: t.header }} />
          <main id="main">{children}</main>
          <Footer locale={locale} />
          <MobileCallBar locale={locale} />
        </MotionProvider>
        <JsonLd data={localBusinessSchema(locale)} />
      </body>
    </html>
  );
}
