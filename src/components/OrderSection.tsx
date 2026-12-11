// Kept apart from sections.tsx: it pulls in the form (zod, react-hook-form), which only pages with a form should load.
import { Phone, Send } from "lucide-react";
import { LeadForm } from "@/components/LeadForm";
import { Reveal } from "@/components/Reveal";
import { SITE, telegramHref } from "@/config/site";
import { services } from "@/content/services";
import { getDict, type Locale } from "@/lib/i18n";

/** Lead form with the two fastest ways to reach a master beside it. Anchor #order is the target of every CTA. */
export function OrderSection({ locale, placement }: { locale: Locale; placement: string }) {
  const t = getDict(locale);
  return (
    <section id="order" className="section bg-surface">
      <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        {/* Only the text reveals: the form itself stays visible, it is where every CTA lands. */}
        <Reveal>
          <h2 className="h2">{t.ctaBand.title}</h2>
          <p className="lead mt-4 max-w-md">{t.ctaBand.text}</p>
          <div className="mt-8 grid gap-4 text-lg font-bold text-navy">
            <a href={SITE.phoneHref} className="inline-flex items-center gap-3 transition hover:text-primary">
              <Phone className="size-5 text-primary" aria-hidden /> {SITE.phone}
            </a>
            <a href={telegramHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 transition hover:text-primary">
              <Send className="size-5 text-primary" aria-hidden /> @{SITE.telegram}
            </a>
          </div>
        </Reveal>
        <div className="card p-5 sm:p-8">
          <LeadForm
            locale={locale}
            t={t.form}
            services={services.map((s) => ({ slug: s.slug, title: s[locale].title }))}
            placement={placement}
          />
        </div>
      </div>
    </section>
  );
}
