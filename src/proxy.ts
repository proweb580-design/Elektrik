import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/locales";

/** Adds the locale prefix to any path without one: "/" -> "/ru", "/services" -> "/uz/services" (by browser language). */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split("/")[1] ?? "")) return;

  const prefersUz = /^uz\b/i.test(request.headers.get("accept-language") ?? "");
  const url = request.nextUrl.clone();
  url.pathname = `/${prefersUz ? "uz" : defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, Next internals and files with an extension (robots.txt, sitemap.xml, icon.svg…)
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
