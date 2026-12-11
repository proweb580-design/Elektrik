// Applies db/schema.sql (idempotent). Usage: npm run db:migrate  (reads DATABASE_URL from env or .env.local)
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
const { rows } = await client.query("SELECT count(*)::int AS n FROM leads");
await client.end();
console.log(`Schema applied. Leads in table: ${rows[0].n}`);
