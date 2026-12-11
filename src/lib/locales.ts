// Kept free of dictionary imports so proxy.ts stays tiny.
export const locales = ["ru", "uz"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "ru";

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);
