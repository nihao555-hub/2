/** Normalize Official Account / LINE ID (strip leading @). */
export function normalizeLineBasicId(raw: string): string {
  return raw.trim().replace(/^@+/, "");
}

/**
 * Official "Add friend" URL for a LINE Official Account.
 * Scan with LINE camera, or tap on mobile, to add the OA in one step.
 * @see https://developers.line.biz/en/docs/messaging-api/sharing-bot/
 */
export function buildLineAddFriendUrl(raw: string): string | null {
  const id = normalizeLineBasicId(raw);
  if (!id) return null;
  return `https://line.me/R/ti/p/${encodeURIComponent(`@${id}`)}`;
}

/** Open a chat with the Official Account (after it is a friend). */
export function buildLineOaMessageUrl(raw: string, text = ""): string | null {
  const id = normalizeLineBasicId(raw);
  if (!id) return null;
  const base = `https://line.me/R/oaMessage/${encodeURIComponent(`@${id}`)}/`;
  return text ? `${base}?${encodeURIComponent(text)}` : base;
}
