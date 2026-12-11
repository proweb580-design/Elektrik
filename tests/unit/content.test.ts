import { describe, expect, it } from "vitest";
import { ru } from "@/content/ru";
import { services } from "@/content/services";
import { uz } from "@/content/uz";

/** Every string leaf with its path. */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  return [];
}

const CYRILLIC = /[Ѐ-ӿ]/;
// Strings in the Uzbek dictionary that are intentionally Russian (links to the Russian version)
const UZ_ALLOWED_CYRILLIC = new Set(["header.switchLang"]);

describe("translations", () => {
  it("ru and uz dictionaries have the same structure", () => {
    expect(leaves(uz).map(([p]) => p)).toEqual(leaves(ru).map(([p]) => p));
  });

  it("no empty strings", () => {
    for (const [path, text] of [...leaves(ru), ...leaves(uz)]) expect(text.trim(), path).not.toBe("");
  });

  it("Uzbek texts are written in Latin script", () => {
    const uzTexts = [
      ...leaves(uz).filter(([p]) => !UZ_ALLOWED_CYRILLIC.has(p)),
      ...services.flatMap((s) => leaves(s.uz, s.slug)),
    ];
    const cyrillic = uzTexts.filter(([, text]) => CYRILLIC.test(text));
    expect(cyrillic).toEqual([]);
  });

  it("has all 15 services with both languages and unique slugs", () => {
    expect(services).toHaveLength(15);
    expect(new Set(services.map((s) => s.slug)).size).toBe(15);
    for (const s of services) {
      for (const lang of ["ru", "uz"] as const) {
        expect(s[lang].title, s.slug).toBeTruthy();
        expect(s[lang].includes.length, s.slug).toBeGreaterThanOrEqual(4);
      }
    }
  });
});
