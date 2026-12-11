import { Zap } from "lucide-react";
import Link from "next/link";
import { locale as rootLocale } from "next/root-params";
import { getDict, isLocale } from "@/lib/i18n";

// not-found.js receives no params; the locale comes from the root segment.
export default async function NotFound() {
  const value = await rootLocale();
  const locale = isLocale(value) ? value : "ru";
  const t = getDict(locale).pages.notFound;
  return (
    <section className="bg-grid bg-surface">
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-primary to-sky text-white shadow-lift">
          <Zap className="size-10" fill="currentColor" aria-hidden />
        </span>
        <p className="mt-8 text-7xl font-extrabold text-primary/20">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-balance text-navy sm:text-4xl">{t.title}</h1>
        <p className="lead mt-4 max-w-md">{t.text}</p>
        <Link href={`/${locale}`} className="btn-primary mt-8">
          {t.home}
        </Link>
      </div>
    </section>
  );
}
