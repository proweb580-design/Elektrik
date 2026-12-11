import { Activity, ArrowRight, Calculator, ListChecks, Phone, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/Reveal";
import { OrderSection } from "@/components/OrderSection";
import { SectionHeading, ServiceCard, SLIDER } from "@/components/sections";
import { SITE } from "@/config/site";
import { getService, photo } from "@/content/services";
import { getDict, isLocale } from "@/lib/i18n";

const FEATURED = [
  "montazh-elektroprovodki",
  "sborka-elektroshchitov",
  "montazh-osveshcheniya",
  "zamena-provodki",
  "diagnostika-elektriki",
  "elektromontazh-kvartir",
];
const ADVANTAGE_ICONS = [Calculator, Activity, ListChecks, Sparkles];

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale);

  return (
    <>
      {/* Hero: full-bleed work photo, navy gradient keeps the text readable on the left */}
      {/* -mt-18: the photo runs under the transparent header (h-18 in Header.tsx). */}
      <section className="relative isolate -mt-18 overflow-hidden bg-navy text-white">
        <Image
          src={photo("photo-1660330589693-99889d60181e")}
          alt={t.hero.imageAlt}
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="settle -z-20 object-cover object-[75%_30%]"
        />
        <div
          className="absolute inset-0 -z-10 bg-navy/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy lg:via-navy/85 lg:to-navy/10"
          aria-hidden
        />
        {/* Top scrim: keeps the transparent header's white text readable over the bright right side of the photo. */}
        <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-navy/70 to-transparent" aria-hidden />
        <div className="container-x flex min-h-svh flex-col justify-center pt-38 pb-20 lg:pt-46 lg:pb-28">
          <h1 className="rise max-w-3xl text-[2.75rem] leading-[1.04] font-extrabold tracking-[-0.03em] text-balance sm:text-6xl lg:text-7xl">
            {t.hero.title}
            <span className="block text-sky">{t.hero.titleAccent}</span>
          </h1>
          <p className="rise mt-6 max-w-md text-lg leading-relaxed text-pretty text-white/75 [animation-delay:60ms]">{t.hero.subtitle}</p>
          <div className="rise mt-10 flex flex-col gap-3 [animation-delay:120ms] sm:flex-row">
            <Link href="#order" className="group btn-primary px-8 text-base">
              {t.hero.primary} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <a href={SITE.phoneHref} className="btn-light bg-white/10 px-8 text-base text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/20">
              <Phone className="size-4" aria-hidden /> {SITE.phone}
            </a>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="section bg-white">
        <div className="container-x">
          <SectionHeading eyebrow={t.servicesBlock.eyebrow} title={t.servicesBlock.title} />
          <div className={`${SLIDER} sm:grid-cols-2 sm:gap-6 xl:grid-cols-3`}>
            {FEATURED.map((slug, i) => (
              <Reveal key={slug} delay={(i % 3) * 0.06} className="h-full">
                <ServiceCard service={getService(slug)!} locale={locale} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why us + warranty */}
      <section id="warranty" className="section relative overflow-hidden bg-navy text-white">
        <div className="bg-glow pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-x relative grid gap-10 lg:grid-cols-[0.9fr_1.2fr] lg:gap-16">
          <Reveal className="min-w-0">
            <span className="eyebrow text-sky">{t.advantages.eyebrow}</span>
            <h2 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]">{t.advantages.title}</h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-white/70 sm:text-lg">{t.warranty.text}</p>
          </Reveal>
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {t.advantages.items.map((item, i) => {
              const Icon = ADVANTAGE_ICONS[i];
              return (
                <li key={item.title} className="border-t border-white/10">
                  <Reveal delay={(i % 2) * 0.06} className="flex gap-4 py-6">
                    <Icon className="mt-0.5 size-5 shrink-0 text-sky" aria-hidden />
                    <div>
                      <h3 className="text-lg font-bold">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-white/65">{item.text}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <OrderSection locale={locale} placement="home" />
    </>
  );
}
