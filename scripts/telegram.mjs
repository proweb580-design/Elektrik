// Telegram bot setup helper. Reads TELEGRAM_* from env or .env.local.
//   npm run telegram -- info            bot name and current webhook
//   npm run telegram -- chat-id         chat ids that wrote to the bot (send /start to the bot first; no webhook must be set)
//   npm run telegram -- test            send a test message to TELEGRAM_CHAT_ID
//   npm run telegram -- webhook <url>   register https://<url>/api/telegram/webhook for status buttons
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("TELEGRAM_BOT_TOKEN is not set");
  process.exit(1);
}

async function call(method, payload = {}) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`${method}: ${data.description}`);
  return data.result;
}

const [command, arg] = process.argv.slice(2);

if (command === "info") {
  const me = await call("getMe");
  const hook = await call("getWebhookInfo");
  console.log(`Bot: @${me.username}\nWebhook: ${hook.url || "(not set)"}${hook.last_error_message ? `\nLast error: ${hook.last_error_message}` : ""}`);
} else if (command === "chat-id") {
  const updates = await call("getUpdates");
  const chats = new Map(updates.map((u) => u.message ?? u.my_chat_member).filter(Boolean).map((m) => [m.chat.id, m.chat.title ?? m.chat.username ?? m.chat.first_name]));
  if (!chats.size) console.log("No messages yet: send /start to the bot (or add it to a group) and run again.");
  for (const [id, name] of chats) console.log(`${id}\t${name}`);
} else if (command === "test") {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!chatId) throw new Error("TELEGRAM_CHAT_ID is not set");
  await call("sendMessage", { chat_id: chatId, text: "✅ VOLT MASTER: тестовое сообщение. Бот настроен, заявки будут приходить сюда." });
  console.log("Test message sent.");
} else if (command === "webhook") {
  if (!arg?.startsWith("https://")) throw new Error("Usage: npm run telegram -- webhook https://your-domain.uz");
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) throw new Error("TELEGRAM_WEBHOOK_SECRET is not set");
  const url = `${arg.replace(/\/$/, "")}/api/telegram/webhook`;
  await call("setWebhook", { url, secret_token: secret, allowed_updates: ["callback_query"] });
  console.log(`Webhook set: ${url}`);
} else {
  console.log("Commands: info | chat-id | test | webhook <https://domain>");
}
