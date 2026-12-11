"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { SITE } from "@/config/site";
import type { Dict } from "@/content/ru";
import type { Locale } from "@/lib/locales";

type Props = { locale: Locale; t: Pick<Dict, "nav" | "header"> };

// One-page landing: menu items scroll to sections of the home page (from inner pages they open it there).
const NAV = [
  ["services", "services"],
  ["warranty", "warranty"],
  ["contacts", "order"],
] as const;

export function Header({ locale, t }: Props) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const other: Locale = locale === "ru" ? "uz" : "ru";
  const otherPath = pathname.replace(/^\/(ru|uz)(?=\/|$)/, `/${other}`);
  // Only the home page has the dark photo hero the header can float over.
  const home = pathname === `/${locale}`;
  const solid = scrolled || !home;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section crossing the middle of the screen.
  useEffect(() => {
    if (!home) return;
    const sections = NAV.map(([, id]) => document.getElementById(id)).filter((el) => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((cur) => (cur === e.target.id ? null : cur));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [home]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">
        {t.header.skip}
      </a>

      <header
        className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200 ${solid ? "bg-white/90 backdrop-blur-lg" : "bg-transparent"} ${
          scrolled ? "border-line shadow-soft" : "border-transparent"
        }`}
      >
        <div className="container-x flex h-18 items-center justify-between gap-4">
          <Link href={`/${locale}`} aria-label={`${SITE.name} — ${t.nav.home}`} className="rounded-lg">
            <Logo tagline={t.header.tagline} light={!solid} />
          </Link>

          <nav aria-label={t.header.menu} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map(([key, id]) => (
                <li key={key}>
                  <Link
                    href={`/${locale}#${id}`}
                    aria-current={home && active === id ? "location" : undefined}
                    className={`relative rounded-lg px-3 py-2 text-[15px] font-semibold transition-colors after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-current after:transition-transform after:duration-200 aria-[current]:after:scale-x-100 motion-reduce:after:transition-none ${
                      solid ? "text-ink/75 hover:text-primary aria-[current]:text-primary" : "text-white/75 hover:text-white aria-[current]:text-white"
                    }`}
                  >
                    {t.nav[key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              role="group"
              aria-label={t.header.language}
              className={`flex rounded-xl border p-0.5 text-[13px] font-bold transition-colors ${solid ? "border-line" : "border-white/25"}`}
            >
              <span className="grid size-9 place-items-center rounded-[10px] bg-primary text-white" aria-current="true">
                {locale.toUpperCase()}
              </span>
              <Link
                href={otherPath}
                hrefLang={other}
                lang={other}
                aria-label={t.header.switchLang}
                className={`grid size-9 place-items-center rounded-[10px] transition-colors ${
                  solid ? "text-muted hover:bg-surface hover:text-primary" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {other.toUpperCase()}
              </Link>
            </div>
            <Link href={`/${locale}#order`} className="btn-primary hidden min-h-10 px-5 shadow-none sm:inline-flex">
              {t.header.cta}
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
