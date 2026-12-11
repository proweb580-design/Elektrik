const PREFIX = "+998 ";

/**
 * National part of an Uzbek number, whatever form it was typed or pasted in.
 * Digits beyond 9 are kept (up to 12) so a wrong or foreign number fails validation instead of being cut into a different valid one.
 */
function nationalDigits(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("+998") || (d.length > 9 && d.startsWith("998"))) d = d.slice(3);
  // A full number pasted into the field that already shows "+998 " carries the code twice.
  if (d.length >= 12 && d.startsWith("998")) d = d.slice(3);
  return d.slice(0, 12);
}

/** Input mask: "+998 (90) 123-45-67". Separators are only added before digits, so Backspace never gets stuck. */
export function formatPhone(raw: string): string {
  if (raw === "") return "";
  if (PREFIX.startsWith(raw)) return PREFIX; // user is deleting into the fixed prefix
  const d = nationalDigits(raw);
  let out = PREFIX.trimEnd();
  if (d.length > 0) out += ` (${d.slice(0, 2)}`;
  if (d.length > 2) out += `) ${d.slice(2, 5)}`;
  if (d.length > 5) out += `-${d.slice(5, 7)}`;
  if (d.length > 7) out += `-${d.slice(7, 9)}`;
  if (d.length > 9) out += ` ${d.slice(9)}`;
  return out;
}

/** Canonical form stored and sent: "+998901234567". */
export const normalizePhone = (raw: string) => `+998${nationalDigits(raw)}`;

export const isValidUzPhone = (normalized: string) => /^\+998\d{9}$/.test(normalized);

/** "+998901234567" -> "+998 90 123-45-67" for humans (Telegram message). */
export const prettyPhone = (normalized: string) =>
  normalized.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, "+998 $1 $2-$3-$4");
