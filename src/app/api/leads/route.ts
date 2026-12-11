import { createHash } from "node:crypto";
import { after } from "next/server";
import { z } from "zod";
import { countRecentByIp, getPool, hasRecentDuplicate, insertLead, markTelegramSent, type LeadRecord } from "@/lib/db";
import { leadRequestSchema } from "@/lib/lead-request";
import { sendLeadToTelegram } from "@/lib/telegram";

const MIN_FILL_MS = 2500; // faster than a human can fill the form
const RATE_LIMIT = { max: 5, minutes: 60 }; // per IP
const DUPLICATE_WINDOW_MIN = 10; // same phone + service

const hashIp = (ip: string) =>
  createHash("sha256").update(`${process.env.IP_HASH_SALT ?? "volt-master"}:${ip}`).digest("hex").slice(0, 32);

// Set by the hosting proxy (Vercel, nginx). The last x-forwarded-for entry is the one the proxy appended;
// earlier entries come from the client and can be forged. Without either header rate limiting is skipped.
const clientIp = (req: Request) =>
  req.headers.get("x-real-ip")?.trim() || req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || null;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = leadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "validation", fields: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }

  const { website, fillMs, source, ...lead } = parsed.data;

  // Bots: answer like a success so they don't adapt, but store and send nothing.
  if (website !== "" || fillMs < MIN_FILL_MS) return Response.json({ ok: true });

  const pool = getPool();
  const ip = clientIp(req);
  const ipHash = ip ? hashIp(ip) : "";
  let saved: LeadRecord | null = null;

  if (pool) {
    try {
      const [recentFromIp, duplicate] = await Promise.all([
        ipHash ? countRecentByIp(pool, ipHash, RATE_LIMIT.minutes) : 0,
        hasRecentDuplicate(pool, lead.phone, lead.service, DUPLICATE_WINDOW_MIN),
      ]);
      if (recentFromIp >= RATE_LIMIT.max) return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
      if (duplicate) return Response.json({ ok: true, duplicate: true });
      saved = await insertLead(pool, { ...lead, source, ipHash });
    } catch (err) {
      // Keep going: Telegram alone still delivers the lead to the owner.
      console.error("[leads] database error:", err);
    }
  } else {
    console.warn("[leads] DATABASE_URL is not set, lead is not stored");
  }

  if (saved) {
    // Stored safely: answer the visitor now and notify Telegram after the response is sent.
    const record = saved;
    after(async () => {
      try {
        await sendLeadToTelegram(record);
      } catch (err) {
        return console.error("[leads] telegram error:", err instanceof Error ? err.message : err);
      }
      await markTelegramSent(pool!, record.id!).catch((e) => console.error("[leads] mark sent:", e));
    });
    return Response.json({ ok: true, id: saved.id });
  }

  // Not stored: Telegram is the only channel left, so wait for it.
  try {
    await sendLeadToTelegram({
      id: null,
      created_at: new Date(),
      name: lead.name,
      phone: lead.phone,
      service: lead.service,
      object_type: lead.objectType,
      address: lead.address,
      comment: lead.comment,
      language: lead.language,
      source,
      status: "new",
    });
  } catch (err) {
    console.error("[leads] telegram error:", err instanceof Error ? err.message : err);
    // The lead reached neither the database nor Telegram: tell the visitor to call instead.
    return Response.json({ ok: false, error: "unavailable" }, { status: 503 });
  }
  return Response.json({ ok: true, id: null });
}
