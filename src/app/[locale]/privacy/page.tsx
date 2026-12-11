import { notFound } from "next/navigation";
import { PageHero } from "@/components/sections";
import { SITE } from "@/config/site";
import { getDict, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale).pages.privacy;
  return pageMetadata(locale, "/privacy", t.title, t.description);
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);
  const p = t.pages.privacy;

  return (
    <>
      <PageHero locale={locale} title={p.title} intro={p.updated} />
      <section className="section bg-white">
        <div className="container-x prose-body max-w-3xl">
          {p.sections.map((s) => (
            <div key={s.title}>
              <h2>{s.title}</h2>
              {s.paragraphs.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          ))}
          <h2>{t.footer.contacts}</h2>
          <ul>
            <li>
              {t.contactsInfo.phone}: <a href={SITE.phoneHref} className="font-semibold text-primary">{SITE.phone}</a>
            </li>
            <li>
              {t.contactsInfo.email}: <a href={`mailto:${SITE.email}`} className="font-semibold text-primary">{SITE.email}</a>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
