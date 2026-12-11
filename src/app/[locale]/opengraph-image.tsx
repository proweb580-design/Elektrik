import { ImageResponse } from "next/og";
import { getDict } from "@/lib/i18n";
import { isLocale, locales } from "@/lib/locales";

export const alt = "VOLT MASTER";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Rendered once at build time, so visitors never wait for the font download.
export const generateStaticParams = () => locales.map((locale) => ({ locale }));

const TEXT = {
  ru: { title: "Электромонтаж в Ташкенте", sub: "Квартиры · Частные дома · Коммерческие помещения", badge: "Гарантия 1 год" },
  uz: { title: "Toshkentda elektr montaji", sub: "Kvartiralar · Xususiy uylar · Tijorat binolari", badge: "1 yil kafolat" },
};

/** Google Fonts serves a TTF subset with only the glyphs we need (Satori can't read woff2). */
async function loadFont(text: string) {
  const css = await fetch(`https://fonts.googleapis.com/css2?family=Manrope:wght@800&text=${encodeURIComponent(text)}`).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!url) throw new Error("OG font not found");
  return fetch(url).then((r) => r.arrayBuffer());
}

export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = isLocale(locale) ? locale : "ru";
  const t = { ...TEXT[lang], tagline: getDict(lang).header.tagline };
  // Google's subset only has the glyphs it is asked for: request the tagline in the caps it is drawn in.
  const font = await loadFont(`VOLT MASTER${t.title}${t.sub}${t.badge}${t.tagline.toUpperCase()}`);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "linear-gradient(135deg, #FFFFFF 0%, #F3F7FC 55%, #DCEBF8 100%)", fontFamily: "Manrope", padding: 72 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          {/* Same wordmark as components/Logo.tsx */}
          <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 52, lineHeight: 1, letterSpacing: "-0.035em", color: "#102F57" }}>
              VOLT
              <svg width="32" height="48" viewBox="17 10 30 44" style={{ margin: "0 4px" }}>
                <path d="M35 10 17 36h13l-3 18 20-27H34l3-17Z" fill="#1769AA" />
              </svg>
              MASTER
            </div>
            <div style={{ display: "flex", fontSize: 17, letterSpacing: "0.19em", color: "#1769AA" }}>{t.tagline.toUpperCase()}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ fontSize: 76, lineHeight: 1.05, color: "#102F57", maxWidth: 760 }}>{t.title}</div>
            <div style={{ fontSize: 30, color: "#5B6B80" }}>{t.sub}</div>
          </div>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", background: "#1769AA", color: "#fff", fontSize: 30, padding: "16px 32px", borderRadius: 18 }}>{t.badge}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 300 }}>
          <div style={{ display: "flex", width: 280, height: 280, borderRadius: 140, background: "#102F57", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 60px -20px rgba(16,47,87,0.5)" }}>
            <svg width="150" height="150" viewBox="0 0 64 64">
              <path d="M35 10 17 36h13l-3 18 20-27H34l3-17Z" fill="#54A9E8" />
            </svg>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Manrope", data: font, weight: 800, style: "normal" }] },
  );
}
