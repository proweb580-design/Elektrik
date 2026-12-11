import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";
import { photo, type Service } from "@/content/services";
import { getDict, type Locale } from "@/lib/i18n";

/** Card row: swipeable scroll-snap strip on phones (next card peeks out), a regular grid from sm up. Add sm:grid-cols-* at the call site. */
export const SLIDER =
  "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] *:w-[85%] *:shrink-0 *:snap-start sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:*:w-auto";

export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <Reveal className="mb-10 max-w-3xl lg:mb-14">
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="h2 mt-3">{title}</h2>
    </Reveal>
  );
}

/** Top block of inner pages: breadcrumbs, H1 and intro on a soft blue grid. */
export function PageHero({
  locale,
  title,
  intro,
  crumbs = [],
  children,
}: {
  locale: Locale;
  title: string;
  intro?: string;
  crumbs?: { label: string; href?: string }[];
  children?: ReactNode;
}) {
  const t = getDict(locale);
  const items = [{ label: t.common.breadcrumbHome, href: `/${locale}` }, ...crumbs, { label: title }];
  return (
    <section className="bg-grid relative overflow-hidden border-b border-line bg-surface">
      <div className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-sky/20 blur-3xl" aria-hidden />
      <div className="container-x relative py-12 sm:py-16 lg:py-20">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
            {items.map((c, i) => (
              <li key={i} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
                {c.href ? (
                  <Link href={c.href} className="transition hover:text-primary">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-semibold text-navy">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-5 max-w-4xl text-4xl leading-[1.1] font-extrabold tracking-tight text-balance text-navy sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="lead mt-5 max-w-3xl">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

/** Landing service card: photo, title, one short line. No buttons: the page has one call to action. */
export function ServiceCard({ service, locale }: { service: Service; locale: Locale }) {
  const s = service[locale];
  return (
    <article className="group">
      <div data-reveal-clip className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-surface">
        <Image
          src={photo(service.image)}
          alt=""
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 85vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </div>
      <h3 className="mt-5 text-xl font-bold text-navy">{s.title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.short}</p>
    </article>
  );
}
