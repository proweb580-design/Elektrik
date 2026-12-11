// Contacts come from env so the owner can change them on the hosting without a code change.
// shortcut: placeholder contacts until the owner provides real ones (see FINAL_REPORT.md).
const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+998 90 000-00-00";

export const SITE = {
  name: "VOLT MASTER",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://voltmaster.uz").replace(/\/$/, ""),
  phone,
  phoneHref: `tel:${phone.replace(/[^\d+]/g, "")}`,
  telegram: process.env.NEXT_PUBLIC_CONTACT_TELEGRAM ?? "voltmaster_uz",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "info@voltmaster.uz",
};

export const telegramHref = `https://t.me/${SITE.telegram}`;
