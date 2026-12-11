import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/telegram/webhook/route";
import { startTestDb } from "./db-setup";

let db: PGlite;
let stop: () => Promise<void>;
const telegram = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => Response.json({ ok: true, result: true }));

beforeAll(async () => {
  ({ db, stop } = await startTestDb());
});
afterAll(() => stop());

beforeEach(async () => {
  await db.exec("TRUNCATE leads RESTART IDENTITY");
  await db.exec(
    "INSERT INTO leads (name, phone, service, object_type, address, language) VALUES ('Ali', '+998901234567', 'montazh-rozetok', 'house', 'Chilonzor', 'uz')",
  );
  telegram.mockReset(); // also restores the default "ok" response
  vi.stubGlobal("fetch", telegram);
  vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:test");
  vi.stubEnv("TELEGRAM_CHAT_ID", "-100500");
  vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", "s3cret");
});

const callback = (data: string, chatId = -100500, secret = "s3cret") =>
  POST(
    new Request("http://localhost/api/telegram/webhook", {
      method: "POST",
      headers: { "content-type": "application/json", "x-telegram-bot-api-secret-token": secret },
      body: JSON.stringify({ callback_query: { id: "cb1", data, message: { message_id: 7, chat: { id: chatId } } } }),
    }),
  );
const status = async () => (await db.query<{ status: string }>("SELECT status FROM leads WHERE id = 1")).rows[0].status;
const methods = () => telegram.mock.calls.map(([url]) => url.split("/").pop());

describe("POST /api/telegram/webhook (lead statuses)", () => {
  it("rejects requests without the secret header", async () => {
    expect((await callback("status:1:done", -100500, "wrong")).status).toBe(401);
    expect(await status()).toBe("new");
  });

  it.each([
    ["in_progress", "🔧 В работе"],
    ["done", "✅ Завершена"],
    ["cancelled", "❌ Отменена"],
    ["new", "🆕 Новая"],
  ])("sets status %s, edits the message and answers the button", async (value, label) => {
    expect((await callback(`status:1:${value}`)).status).toBe(200);
    expect(await status()).toBe(value);
    expect(methods()).toEqual(["editMessageText", "answerCallbackQuery"]);
    const edit = JSON.parse(telegram.mock.calls[0][1].body as string);
    expect(edit.message_id).toBe(7);
    expect(edit.text).toContain(label);
  });

  it("ignores buttons pressed from another chat", async () => {
    await callback("status:1:done", 999);
    expect(await status()).toBe("new");
    expect(methods()).toEqual(["answerCallbackQuery"]);
  });

  it("answers gracefully for unknown leads and bad data", async () => {
    await callback("status:999:done");
    await callback("status:1:deleted");
    expect(await status()).toBe("new");
    expect(methods()).toEqual(["answerCallbackQuery", "answerCallbackQuery"]);
  });
});
