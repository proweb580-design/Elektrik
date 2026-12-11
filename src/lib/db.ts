import { Pool } from "pg";
import type { LeadInput, LeadStatus } from "@/lib/lead-schema";

export type LeadRecord = {
  id: number | null;
  created_at: Date;
  name: string;
  phone: string;
  service: string;
  object_type: string;
  address: string;
  comment: string;
  language: "ru" | "uz";
  source: string;
  status: LeadStatus;
};

const g = globalThis as unknown as { pgPool?: Pool };

/** null when DATABASE_URL is not configured. One pool per process (survives dev hot reload). */
export function getPool(): Pool | null {
  if (!process.env.DATABASE_URL) return null;
  if (!g.pgPool) {
    g.pgPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 5000 });
    // Managed databases drop idle connections. Without this listener pg re-throws the error and the whole server exits.
    g.pgPool.on("error", (err) => console.error("[db] idle connection error:", err.message));
  }
  return g.pgPool;
}

const COLUMNS = "id, created_at, name, phone, service, object_type, address, comment, language, source, status";

export async function countRecentByIp(pool: Pool, ipHash: string, minutes: number): Promise<number> {
  const { rows } = await pool.query<{ n: number }>(
    "SELECT count(*)::int AS n FROM leads WHERE ip_hash = $1 AND created_at > now() - make_interval(mins => $2)",
    [ipHash, minutes],
  );
  return rows[0].n;
}

export async function hasRecentDuplicate(pool: Pool, phone: string, service: string, minutes: number): Promise<boolean> {
  const { rowCount } = await pool.query(
    "SELECT 1 FROM leads WHERE phone = $1 AND service = $2 AND created_at > now() - make_interval(mins => $3) LIMIT 1",
    [phone, service, minutes],
  );
  return (rowCount ?? 0) > 0;
}

export async function insertLead(
  pool: Pool,
  lead: LeadInput & { source: string; ipHash: string },
): Promise<LeadRecord> {
  const { rows } = await pool.query<LeadRecord>(
    `INSERT INTO leads (name, phone, service, object_type, address, comment, language, source, ip_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${COLUMNS}`,
    [lead.name, lead.phone, lead.service, lead.objectType, lead.address, lead.comment, lead.language, lead.source, lead.ipHash],
  );
  return rows[0];
}

export async function markTelegramSent(pool: Pool, id: number) {
  await pool.query("UPDATE leads SET telegram_sent = true WHERE id = $1", [id]);
}

export async function updateLeadStatus(pool: Pool, id: number, status: LeadStatus): Promise<LeadRecord | null> {
  const { rows } = await pool.query<LeadRecord>(
    `UPDATE leads SET status = $2, status_updated_at = now() WHERE id = $1 RETURNING ${COLUMNS}`,
    [id, status],
  );
  return rows[0] ?? null;
}
