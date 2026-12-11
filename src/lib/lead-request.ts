import { z } from "zod";
import { serviceSlugs } from "@/content/services";
import { leadSchema } from "@/lib/lead-schema";

/** What the API accepts: the form fields, a service from the catalog, plus anti-spam and tracking fields. Server only. */
export const leadRequestSchema = leadSchema.extend({
  service: z.enum(["other", ...serviceSlugs] as [string, ...string[]], "required"),
  source: z.string().max(300).default(""),
  /** Honeypot: hidden field, humans leave it empty. */
  website: z.string().max(500).default(""),
  /** Milliseconds between form render and submit, measured on the client's own clock. */
  fillMs: z.number().int().nonnegative().default(0),
});
