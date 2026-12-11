// Server-only: reads TELEGRAM_BOT_TOKEN, which has no NEXT_PUBLIC_ prefix and therefore never reaches the browser bundle.
import { getService } from "@/content/services";
import { ru } from "@/content/ru";
import type { LeadRecord } from "@/lib/db";
import { leadStatuses, type LeadStatus } from "@/lib/lead-schema";
import { prettyPhone } from "@/lib/phone";

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: "🆕 Новая",
  in_progress: "🔧 В работе",
  done: "✅ Завершена",
  cancelled: "❌ Отменена",
};

const LANGUAGE_LABELS = { ru: "Русский", uz: "Узбекский" } as const;

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function callTelegram<T = unknown>(method: string, payload: object): Promise<T> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
  // Never include the token in errors: only the method and Telegram's description.
  if (!data.ok) throw new Error(`Telegram ${method} failed: ${data.description ?? res.status}`);
  return data.result as T;
}

export function formatLeadMessage(lead: LeadRecord): string {
  const service = lead.service === "other" ? ru.form.otherService : (getService(lead.service)?.ru.title ?? lead.service);
  const objectType = ru.form.objectTypes[lead.object_type as keyof typeof ru.form.objectTypes] ?? lead.object_type;
  const time = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Asia/Tashkent",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(lead.created_at));

  const lines = [
    `<b>Заявка${lead.id ? ` #${lead.id}` : ""}</b> · ${STATUS_LABELS[lead.status]}`,
    "",
    `👤 <b>Имя:</b> ${escapeHtml(lead.name)}`,
    `📞 <b>Телефон:</b> ${escapeHtml(prettyPhone(lead.phone))}`,
    `🔧 <b>Услуга:</b> ${escapeHtml(service)}`,
    `🏠 <b>Объект:</b> ${escapeHtml(objectType)}`,
    `📍 <b>Адрес:</b> ${escapeHtml(lead.address)}`,
    `💬 <b>Комментарий:</b> ${lead.comment ? escapeHtml(lead.comment) : "—"}`,
    `🌐 <b>Язык:</b> ${LANGUAGE_LABELS[lead.language]}`,
    `🕒 <b>Время:</b> ${time} (Ташкент)`,
    `🔗 <b>Источник:</b> ${escapeHtml(lead.source || "сайт")}`,
  ];
  if (!lead.id) lines.push("", "⚠️ Заявка не сохранена в базе данных — статусы недоступны.");
  return lines.join("\n");
}

/** Status buttons; the current status is marked with •. */
export function statusKeyboard(id: number, current: LeadStatus) {
  const button = (s: LeadStatus) => ({
    text: s === current ? `• ${STATUS_LABELS[s]}` : STATUS_LABELS[s],
    callback_data: `status:${id}:${s}`,
  });
  return { inline_keyboard: [leadStatuses.slice(0, 2).map(button), leadStatuses.slice(2).map(button)] };
}

export async function sendLeadToTelegram(lead: LeadRecord): Promise<void> {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!chatId) throw new Error("TELEGRAM_CHAT_ID is not set");
  await callTelegram("sendMessage", {
    chat_id: chatId,
    text: formatLeadMessage(lead),
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    ...(lead.id ? { reply_markup: statusKeyboard(lead.id, lead.status) } : {}),
  });
}

export const parseStatusCallback = (data: string | undefined) => {
  const m = /^status:(\d+):([a-z_]+)$/.exec(data ?? "");
  if (!m || !(leadStatuses as readonly string[]).includes(m[2])) return null;
  return { id: Number(m[1]), status: m[2] as LeadStatus };
};
