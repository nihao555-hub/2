/** Shared helpers for the visitor chat / support lead form. */

export const OPEN_SUPPORT_CHAT_EVENT = "olink:open-support-chat";

/** Demo Official Account used on `/support-check` so the QR always renders. */
export const SUPPORT_CHECK_DEMO_LINE_ID = "@olink";

export function openSupportChat() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_SUPPORT_CHAT_EVENT));
}

export function normalizePhoneForLead(raw: string): string {
  let s = raw.trim().replace(/[\s\u3000\u00A0()-]/g, "");
  s = s.replace(/[\uFF10-\uFF19]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xff10 + 0x30));
  return s;
}

export function isValidLeadPhone(normalized: string): boolean {
  return /^\+?[0-9]{8,15}$/.test(normalized);
}
