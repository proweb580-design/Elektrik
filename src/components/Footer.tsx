import { Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SITE } from "@/config/site";
import { getDict, type Locale } from "@/lib/i18n";

/** One quiet line: phone and Telegram already sit in the order block right above. */
export function Footer({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const year = new Date().getFullYear();
  return (
    <footer className="bg-navy pb-24 text-sm text-white/60 md:pb-0">
      <div className="container-x flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <Logo light tagline={t.header.tagline} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={`mailto:${SITE.email}`} className="transition hover:text-white">
            {SITE.email}
          </a>
          <Link href={`/${locale}/privacy`} className="transition hover:text-white">
            {t.nav.privacy}
          </Link>
          <span>
            © {year} {SITE.name}
          </span>
        </div>
      </div>
    </footer>
  );
}

/** Sticky call/request bar on phones: the two actions a visitor needs most. */
export function MobileCallBar({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  return (
    <div className="slide-up fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden">
      <div className="grid grid-cols-2 gap-3">
        <a href={SITE.phoneHref} className="btn-outline">
          <Phone className="size-4" aria-hidden /> {t.common.call}
        </a>
        <Link href={`/${locale}#order`} className="btn-primary">
          {t.header.cta}
        </Link>
      </div>
    </div>
  );
}
