import { ru } from "@/content/ru";
import { uz } from "@/content/uz";
import type { Locale } from "@/lib/locales";

export { defaultLocale, isLocale, locales, type Locale } from "@/lib/locales";

const dictionaries = { ru, uz };
export const getDict = (locale: Locale) => dictionaries[locale];
