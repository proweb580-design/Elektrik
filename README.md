# VOLT MASTER — сайт электромонтажной компании (Ташкент)

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide · PostgreSQL · Telegram Bot API · Zod · React Hook Form.

Языки: русский (`/ru`) и узбекский, латиница (`/uz`).

## Быстрый старт (локально)

```bash
npm install
cp .env.example .env.local      # заполнить значения (см. ниже)
npm run db:local                # локальный PostgreSQL (PGlite) на 127.0.0.1:5433, данные в ./.pglite
npm run db:migrate              # в другом терминале: создать таблицу leads
npm run dev                     # http://localhost:3000
```

## Команды

| Команда | Что делает |
|---|---|
| `npm run dev` | dev-сервер |
| `npm run build` / `npm start` | production-сборка и запуск |
| `npm run lint` | ESLint |
| `npm run typecheck` | генерация типов маршрутов + `tsc --noEmit` |
| `npm test` | unit- и API-тесты (Vitest; API-тесты поднимают Postgres-движок PGlite в памяти) |
| `npm run test:e2e` | E2E (Playwright, установленный Microsoft Edge; сначала `npm run build`) |
| `npm run db:local` | локальный PostgreSQL-совместимый сервер для разработки |
| `npm run db:migrate` | применить `db/schema.sql` (идемпотентно) |
| `npm run telegram -- info \| chat-id \| test \| webhook <https://домен>` | настройка Telegram-бота |

## Переменные окружения

См. `.env.example`. Токен бота хранится **только** в серверных переменных (`TELEGRAM_BOT_TOKEN`, без префикса `NEXT_PUBLIC_`) и не попадает в браузер. Для production обязательно задайте `IP_HASH_SALT` (длинная случайная строка).

## Подключение Telegram

1. Создать бота у [@BotFather](https://t.me/BotFather), токен → `TELEGRAM_BOT_TOKEN`.
2. Написать боту `/start` (или добавить его в группу менеджеров) и выполнить `npm run telegram -- chat-id` → `TELEGRAM_CHAT_ID`.
3. `npm run telegram -- test` — бот пришлёт тестовое сообщение.
4. После деплоя на HTTPS-домен: задать `TELEGRAM_WEBHOOK_SECRET` (случайная строка) и выполнить
   `npm run telegram -- webhook https://ваш-домен.uz` — заработают кнопки статусов (Новая / В работе / Завершена / Отменена).

## Структура

```
db/schema.sql                 таблица заявок
scripts/                      migrate.mjs, telegram.mjs
src/proxy.ts                  редирект / → /ru или /uz
src/app/[locale]/              одностраничный лендинг (page.tsx), политика (privacy), layout, 404
src/app/api/leads             приём заявок: валидация, антиспам, БД, Telegram
src/app/api/telegram/webhook  кнопки статусов заявки
src/components/               Header, Footer, LeadForm, OrderSection (блок с формой), секции, MotionProvider
src/content/                  тексты RU/UZ и список услуг
src/lib/                      db, telegram, phone, lead-schema (форма), lead-request (сервер), seo, i18n
tests/                        unit, api, e2e
```

Контент редактируется в `src/content/*`. Контакты — через переменные `NEXT_PUBLIC_CONTACT_*`.
