import type { PGlite } from "@electric-sql/pglite";
import type { Pool } from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/leads/route";
import { startTestDb } from "./db-setup";

// next/server's after() needs a live Next.js request; here it runs the task and the test waits for it.
const afterTasks = vi.hoisted(() => [] as Promise<unknown>[]);
vi.mock("next/server", () => ({ after: (task: () => Promise<unknown>) => void afterTasks.push(task()) }));

let db: PGlite;
let stop: () => Promise<void>;
const telegram = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => Response.json({ ok: true, result: {} }));

beforeAll(async () => {
  ({ db, stop } = await startTestDb());
});
afterAll(() => stop());

beforeEach(async () => {
  await db.exec("TRUNCATE leads RESTART IDENTITY");
  telegram.mockReset(); // also restores the default "ok" response
  vi.stubGlobal("fetch", telegram);
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:test");
  vi.stubEnv("TELEGRAM_CHAT_ID", "-100500");
});

let ipCounter = 0;
const lead = (overrides: Record<string, unknown> = {}) => ({
  name: "Тест Тестов",
  phone: "+998 (90) 123-45-67",
  service: "montazh-rozetok",
  objectType: "apartment",
  address: "Мирзо-Улугбек",
  comment: "Нужно 5 розеток",
  language: "ru",
  consent: true,
  source: "/ru · home",
  website: "",
  fillMs: 8000,
  ...overrides,
});
const post = async (body: unknown, ip = `10.0.0.${++ipCounter}`) => {
  const res = await POST(
    new Request("http://localhost/api/leads", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip }, body: JSON.stringify(body) }),
  );
  await Promise.all(afterTasks.splice(0));
  return res;
};
const rows = async () => (await db.query<Record<string, unknown>>("SELECT * FROM leads ORDER BY id")).rows;

describe("POST /api/leads", () => {
  it("stores a valid lead in PostgreSQL and sends it to Telegram", async () => {
    const res = await post(lead());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, id: 1 });

    const [row] = await rows();
    expect(row).toMatchObject({
      name: "Тест Тестов",
      phone: "+998901234567",
      service: "montazh-rozetok",
      object_type: "apartment",
      language: "ru",
      status: "new",
      source: "/ru · home",
      telegram_sent: true,
    });
    expect(row.ip_hash).toMatch(/^[0-9a-f]{32}$/);

    expect(telegram).toHaveBeenCalledOnce();
    const body = JSON.parse(telegram.mock.calls[0][1].body as string);
    expect(body.chat_id).toBe("-100500");
    expect(body.text).toContain("Заявка #1");
    expect(body.text).toContain("Монтаж розеток");
    expect(body.reply_markup.inline_keyboard.flat()).toHaveLength(4);
  });

  it("rejects invalid data with 400 and field errors", async () => {
    const res = await post(lead({ phone: "123", name: "" }));
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("validation");
    expect(Object.keys(data.fields)).toEqual(expect.arrayContaining(["phone", "name"]));
    expect(await rows()).toHaveLength(0);
  });

  it("rejects broken JSON with 400", async () => {
    const res = await POST(new Request("http://localhost/api/leads", { method: "POST", body: "{oops" }));
    expect(res.status).toBe(400);
  });

  it("silently drops honeypot and too-fast submissions", async () => {
    expect((await post(lead({ website: "http://spam" }))).status).toBe(200);
    expect((await post(lead({ fillMs: 500 }))).status).toBe(200);
    expect(await rows()).toHaveLength(0);
    expect(telegram).not.toHaveBeenCalled();
  });

  it("does not store or notify a duplicate submitted again within 10 minutes", async () => {
    await post(lead());
    const res = await post(lead());
    expect(await res.json()).toEqual({ ok: true, duplicate: true });
    expect(await rows()).toHaveLength(1);
    expect(telegram).toHaveBeenCalledOnce();
  });

  it("uses the proxy-appended (last) x-forwarded-for entry, so a forged first entry can't dodge the limit", async () => {
    for (let i = 0; i < 6; i++) await post(lead({ phone: `+998 (91) 000-00-0${i}` }), `1.1.1.${i}, 203.0.113.7`);
    expect(await rows()).toHaveLength(5);
  });

  it("rate-limits one IP to 5 leads per hour", async () => {
    for (let i = 0; i < 5; i++) {
      const res = await post(lead({ phone: `+998 (90) 000-00-0${i}` }), "203.0.113.9");
      expect(res.status).toBe(200);
    }
    const res = await post(lead({ phone: "+998 (90) 000-00-09" }), "203.0.113.9");
    expect(res.status).toBe(429);
    expect(await rows()).toHaveLength(5);
  });

  it("keeps the lead in the database when Telegram is down", async () => {
    telegram.mockImplementation(async () => Response.json({ ok: false, description: "Bad Gateway" }));
    const res = await post(lead());
    expect(res.status).toBe(200);
    const [row] = await rows();
    expect(row.telegram_sent).toBe(false);
  });

  it("still delivers the lead to Telegram when the database is unreachable", async () => {
    const g = globalThis as { pgPool?: Pool };
    const workingPool = g.pgPool;
    g.pgPool = undefined;
    vi.stubEnv("DATABASE_URL", "postgres://postgres:postgres@127.0.0.1:1/postgres");
    try {
      const res = await post(lead());
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true, id: null });
      expect(telegram).toHaveBeenCalledOnce();
      expect(JSON.parse(telegram.mock.calls[0][1].body as string).text).toContain("не сохранена в базе");
    } finally {
      await (g.pgPool as Pool | undefined)?.end(); // the pool getPool() created for the dead address
      g.pgPool = workingPool;
      vi.unstubAllEnvs();
    }
  });

  it("returns 503 only when the lead reached neither the database nor Telegram", async () => {
    vi.stubEnv("DATABASE_URL", "");
    telegram.mockImplementation(async () => Response.json({ ok: false, description: "Unauthorized" }));
    expect((await post(lead())).status).toBe(503);

    telegram.mockImplementation(async () => Response.json({ ok: true, result: {} }));
    const res = await post(lead());
    expect(res.status).toBe(200);
    expect(JSON.parse(telegram.mock.calls.at(-1)![1].body as string).text).toContain("не сохранена в базе");
    vi.unstubAllEnvs();
  });
});
