import { describe, expect, it } from "vitest";
import { leadRequestSchema } from "@/lib/lead-request";
import { leadSchema } from "@/lib/lead-schema";

const valid = {
  name: "  Азиз ",
  phone: "+998 (90) 123-45-67",
  service: "montazh-elektroprovodki",
  objectType: "apartment",
  address: "Юнусабад",
  comment: "",
  language: "ru",
  consent: true,
};

const firstMessages = (input: unknown) => {
  const r = leadSchema.safeParse(input);
  return r.success ? {} : Object.fromEntries(r.error.issues.map((i) => [i.path.join("."), i.message]));
};

describe("leadSchema (form validation)", () => {
  it("accepts a valid lead and normalizes it", () => {
    const r = leadSchema.parse(valid);
    expect(r.name).toBe("Азиз");
    expect(r.phone).toBe("+998901234567");
  });

  it("returns dictionary keys as messages for every required field", () => {
    expect(firstMessages({ ...valid, name: "A", phone: "+998 (90", service: "", objectType: "", address: " ", consent: false, language: "en" })).toEqual({
      name: "name",
      phone: "phone",
      service: "required",
      objectType: "required",
      address: "address",
      consent: "consent",
      language: "required",
    });
  });

  it("server rejects services that are not in the catalog", () => {
    expect(leadRequestSchema.safeParse({ ...valid, service: "hack" }).success).toBe(false);
    expect(leadRequestSchema.safeParse({ ...valid, service: "other" }).success).toBe(true);
  });

  it("rejects over-long text", () => {
    expect(firstMessages({ ...valid, comment: "x".repeat(1001) })).toEqual({ comment: "tooLong" });
    expect(firstMessages({ ...valid, address: "x".repeat(161) })).toEqual({ address: "tooLong" });
  });

  it("accepts the 'other' service", () => {
    expect(leadSchema.safeParse({ ...valid, service: "other" }).success).toBe(true);
  });

  it("request schema adds anti-spam fields with safe defaults", () => {
    const r = leadRequestSchema.parse(valid);
    expect(r).toMatchObject({ website: "", fillMs: 0, source: "" });
    expect(leadRequestSchema.safeParse({ ...valid, fillMs: -1 }).success).toBe(false);
  });
});
