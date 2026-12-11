import { z } from "zod";
import { isValidUzPhone, normalizePhone } from "@/lib/phone";

export const objectTypes = ["apartment", "house", "commercial", "other"] as const;

// Error messages are dictionary keys (form.errors.*) so the client can show them in the visitor's language.
export const leadSchema = z.object({
  name: z.string().trim().min(2, "name").max(60, "name"),
  phone: z
    .string()
    .transform(normalizePhone)
    .refine(isValidUzPhone, "phone"),
  // The browser only checks that a service is picked; the server checks it against the catalog (lead-request.ts),
  // so the catalog texts don't ship to every visitor.
  service: z.string().min(1, "required").max(100, "required"),
  objectType: z.enum(objectTypes, "required"),
  address: z.string().trim().min(2, "address").max(160, "tooLong"),
  comment: z.string().trim().max(1000, "tooLong"),
  language: z.enum(["ru", "uz"], "required"),
  consent: z.literal(true, "consent"),
});

export type LeadFormInput = z.input<typeof leadSchema>;
export type LeadInput = z.output<typeof leadSchema>;

export const leadStatuses = ["new", "in_progress", "done", "cancelled"] as const;
export type LeadStatus = (typeof leadStatuses)[number];
