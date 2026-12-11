import { afterEach, describe, expect, it, vi } from "vitest";
import type { LeadRecord } from "@/lib/db";
import { callTelegram, formatLeadMessage, parseStatusCallback, sendLeadToTelegram, statusKeyboard } from "@/lib/telegram";

const lead: LeadRecord = {
  id: 42,
  created_at: new Date("2026-12-09T10:30:00Z"),
  name: "Ali <script>",
  phone: "+998901234567",
  service: "sborka-elektroshchitov",
  object_type: "house",
  address: "Chilonzor & 5",
  comment: "",
  language: "uz",
  source: "/uz/contacts · contacts",
  status: "new",
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("formatLeadMessage", () => {
  it("contains every required field in Russian with Tashkent time", () => {
    const text = formatLeadMessage(lead);
    expect(text).toContain("Заявка #42");
    expect(text).toContain("🆕 Новая");
    expect(text).toContain("+998 90 123-45-67");
    expect(text).toContain("Сборка электрощитов");
    expect(text).toContain("Частный дом");
    expect(text).toContain("Узбекский");
    expect(text).toContain("09.12.2026, 15:30 (Ташкент)"); // UTC+5
    expect(text).toContain("/uz/contacts · contacts");
    expect(text).toContain("💬 <b>Комментарий:</b> —");
  });

  it("escapes HTML from visitor input", () => {
    const text = formatLeadMessage(lead);
    expect(text).toContain("Ali &lt;script&gt;");
    expect(text).toContain("Chilonzor &amp; 5");
    expect(text).not.toContain("<script>");
  });

  it("warns when the lead was not stored in the database", () => {
    expect(formatLeadMessage({ ...lead, id: null })).toContain("не сохранена в базе данных");
  });
});

describe("status buttons", () => {
  it("offers all four statuses and marks the current one", () => {
    const kb = statusKeyboard(42, "in_progress");
    const buttons = kb.inline_keyboard.flat();
    expect(buttons.map((b) => b.callback_data)).toEqual(["status:42:new", "status:42:in_progress", "status:42:done", "status:42:cancelled"]);
    expect(buttons[1].text).toBe("• 🔧 В работе");
  });

  it("parses only valid callback data", () => {
    expect(parseStatusCallback("status:42:done")).toEqual({ id: 42, status: "done" });
    expect(parseStatusCallback("status:42:deleted")).toBeNull();
    expect(parseStatusCallback("status:x:done")).toBeNull();
    expect(parseStatusCallback(undefined)).toBeNull();
  });
});

describe("Telegram API calls", () => {
  it("sends the lead with status buttons to the configured chat", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:secret");
    vi.stubEnv("TELEGRAM_CHAT_ID", "-1001");
    const fetchMock = vi.fn(async () => Response.json({ ok: true, result: {} }));
    vi.stubGlobal("fetch", fetchMock);

    await sendLeadToTelegram(lead);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.telegram.org/bot123:secret/sendMessage");
    const body = JSON.parse(init.body as string);
    expect(body.chat_id).toBe("-1001");
    expect(body.parse_mode).toBe("HTML");
    expect(body.reply_markup.inline_keyboard).toHaveLength(2);
  });

  it("does not leak the token in error messages", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "123:secret");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ ok: false, description: "Bad Request: chat not found" })));
    await expect(callTelegram("sendMessage", {})).rejects.toThrow("Telegram sendMessage failed: Bad Request: chat not found");
    await expect(callTelegram("sendMessage", {})).rejects.not.toThrow(/secret/);
  });

  it("fails clearly when not configured", async () => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "");
    vi.stubEnv("TELEGRAM_CHAT_ID", "");
    await expect(sendLeadToTelegram(lead)).rejects.toThrow("TELEGRAM_CHAT_ID is not set");
  });
});
