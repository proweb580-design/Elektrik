import { describe, expect, it } from "vitest";
import { formatPhone, isValidUzPhone, normalizePhone, prettyPhone } from "@/lib/phone";

describe("formatPhone (input mask)", () => {
  it("formats digits typed after the fixed prefix", () => {
    expect(formatPhone("+998 901234567")).toBe("+998 (90) 123-45-67");
  });
  it("adds the prefix when the field was cleared and digits are typed", () => {
    expect(formatPhone("9")).toBe("+998 (9");
    expect(formatPhone("901234567")).toBe("+998 (90) 123-45-67");
  });
  it("accepts pasted numbers in any common form", () => {
    expect(formatPhone("+998 90 123 45 67")).toBe("+998 (90) 123-45-67");
    expect(formatPhone("998901234567")).toBe("+998 (90) 123-45-67");
    expect(formatPhone("(90) 123-45-67")).toBe("+998 (90) 123-45-67");
  });
  it("keeps a 9-digit number whose operator code starts with 99", () => {
    expect(formatPhone("998123456")).toBe("+998 (99) 812-34-56");
  });
  it("never lets Backspace get stuck on a separator", () => {
    expect(formatPhone("+998 (90")).toBe("+998 (90");
    expect(formatPhone("+998 (90) 12")).toBe("+998 (90) 12");
    expect(formatPhone("+998 (90) 123-4")).toBe("+998 (90) 123-4");
  });
  it("keeps the prefix while deleting into it, and allows clearing", () => {
    expect(formatPhone("+99")).toBe("+998 ");
    expect(formatPhone("")).toBe("");
  });
  it("keeps a full number pasted into the field that already shows +998", () => {
    expect(formatPhone("+998 +998 90 123 45 67")).toBe("+998 (90) 123-45-67");
    expect(formatPhone("+998 998901234567")).toBe("+998 (90) 123-45-67");
    expect(formatPhone("+998 901234567")).toBe("+998 (90) 123-45-67");
  });
  it("shows extra or foreign digits so validation rejects them instead of inventing a wrong number", () => {
    expect(formatPhone("+998 (90) 123-45-6789")).toBe("+998 (90) 123-45-67 89");
    expect(isValidUzPhone(normalizePhone("+998 +7 999 123 45 67"))).toBe(false);
  });
});

describe("normalizePhone / validation", () => {
  it("normalizes the mask to +998XXXXXXXXX", () => {
    expect(normalizePhone("+998 (90) 123-45-67")).toBe("+998901234567");
    expect(isValidUzPhone("+998901234567")).toBe(true);
  });
  it("rejects incomplete numbers", () => {
    expect(isValidUzPhone(normalizePhone("+998 (90) 123-45"))).toBe(false);
    expect(isValidUzPhone(normalizePhone(""))).toBe(false);
  });
  it("pretty-prints for Telegram", () => {
    expect(prettyPhone("+998901234567")).toBe("+998 90 123-45-67");
  });
});
