// Starts an in-memory PostgreSQL (PGlite, Postgres compiled to WASM) behind a real Postgres socket,
// so the app talks to it through the same `pg` driver it uses in production.
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

export async function startTestDb() {
  const db = await PGlite.create();
  await db.exec(readFileSync("db/schema.sql", "utf8"));
  const server = new PGLiteSocketServer({ db, port: 0, maxConnections: 10 });
  await server.start();
  process.env.DATABASE_URL = `postgres://postgres:postgres@${server.getServerConn()}/postgres`;
  return {
    db,
    stop: async () => {
      const g = globalThis as { pgPool?: { end(): Promise<void> } };
      await g.pgPool?.end();
      g.pgPool = undefined;
      await server.stop();
      await db.close();
    },
  };
}
