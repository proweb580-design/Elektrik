import { timingSafeEqual } from "node:crypto";
import { getPool, updateLeadStatus } from "@/lib/db";
import { callTelegram, formatLeadMessage, parseStatusCallback, STATUS_LABELS, statusKeyboard } from "@/lib/telegram";

type CallbackQuery = {
  id: string;
  data?: string;
  message?: { message_id: number; chat: { id: number } };
};

const secretMatches = (given: string | null) => {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};

/** Telegram calls this when the owner presses a status button under a lead message. */
export async function POST(req: Request) {
  if (!secretMatches(req.headers.get("x-telegram-bot-api-secret-token"))) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const update = (await req.json().catch(() => null)) as { callback_query?: CallbackQuery } | null;
  const query = update?.callback_query;
  if (!query) return Response.json({ ok: true }); // other update types are ignored

  const answer = (text: string) => callTelegram("answerCallbackQuery", { callback_query_id: query.id, text });

  try {
    const chatId = query.message?.chat.id;
    if (!query.message || String(chatId) !== process.env.TELEGRAM_CHAT_ID) {
      await answer("Нет доступа");
      return Response.json({ ok: true });
    }

    const parsed = parseStatusCallback(query.data);
    const pool = getPool();
    if (!parsed || !pool) {
      await answer(pool ? "Неизвестная команда" : "База данных не подключена");
      return Response.json({ ok: true });
    }

    const lead = await updateLeadStatus(pool, parsed.id, parsed.status);
    if (!lead) {
      await answer("Заявка не найдена");
      return Response.json({ ok: true });
    }

    await callTelegram("editMessageText", {
      chat_id: chatId,
      message_id: query.message.message_id,
      text: formatLeadMessage(lead),
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
      reply_markup: statusKeyboard(lead.id!, lead.status),
    }).catch((e: Error) => {
      // Pressing the current status again is not an error for us.
      if (!e.message.includes("message is not modified")) throw e;
    });
    await answer(`Статус: ${STATUS_LABELS[lead.status]}`);
  } catch (err) {
    console.error("[telegram webhook]", err instanceof Error ? err.message : err);
  }
  // Always 200: otherwise Telegram keeps re-delivering the same update.
  return Response.json({ ok: true });
}
