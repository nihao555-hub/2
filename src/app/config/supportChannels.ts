export type SupportChannelId = "whatsapp" | "line" | "wechat";

export type SupportChannel = {
  id: SupportChannelId;
  href?: string;
  wechatId?: string;
};

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

function buildWhatsAppHref(number: string): string | null {
  const digits = digitsOnly(number);
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}`;
}

function buildLineHref(lineId: string): string | null {
  const id = lineId.trim().replace(/^@/, "");
  if (!id) return null;
  return `https://line.me/ti/p/~${encodeURIComponent(id)}`;
}

const WECHAT_ID_RE = /^[a-zA-Z][-_a-zA-Z0-9]{5,19}$/;

function resolveWeChat(raw: string): Pick<SupportChannel, "href" | "wechatId"> {
  const trimmed = raw.trim();
  if (!trimmed) return {};
  if (/^https?:\/\//i.test(trimmed)) {
    return { href: trimmed };
  }
  const wechatId = trimmed.replace(/^@/, "");
  if (WECHAT_ID_RE.test(wechatId)) {
    return { wechatId };
  }
  return {};
}

/** Build channels from Supabase `site_settings` map. */
export function buildChannelsFromMap(settings: Record<string, string>): SupportChannel[] {
  const channels: SupportChannel[] = [];

  const whatsapp = settings.whatsapp_number?.trim();
  if (whatsapp) {
    const href = buildWhatsAppHref(whatsapp);
    if (href) channels.push({ id: "whatsapp", href });
  }

  const lineId = settings.line_id?.trim();
  if (lineId) {
    const href = buildLineHref(lineId);
    if (href) channels.push({ id: "line", href });
  }

  const wechatUrl = settings.wechat_url?.trim();
  const wechatId = settings.wechat_id?.trim();
  const wechatRaw = wechatUrl || wechatId;
  if (wechatRaw) {
    const resolved = resolveWeChat(wechatRaw);
    if (resolved.href || resolved.wechatId) {
      channels.push({ id: "wechat", ...resolved });
    }
  }

  return channels;
}

/** Fallback when DB empty: Vite env vars. */
export function buildChannelsFromEnv(): SupportChannel[] {
  const channels: SupportChannel[] = [];

  const whatsapp = import.meta.env.VITE_WHATSAPP_NUMBER?.trim();
  if (whatsapp) {
    const href = buildWhatsAppHref(whatsapp);
    if (href) channels.push({ id: "whatsapp", href });
  }

  const lineId = import.meta.env.VITE_LINE_ID?.trim();
  if (lineId) {
    const href = buildLineHref(lineId);
    if (href) channels.push({ id: "line", href });
  }

  const wechat = (import.meta.env.VITE_WECHAT_URL ?? import.meta.env.VITE_WECHAT_ID)?.trim();
  if (wechat) {
    const resolved = resolveWeChat(wechat);
    if (resolved.href || resolved.wechatId) {
      channels.push({ id: "wechat", ...resolved });
    }
  }

  return channels;
}

/** @deprecated Use `useSupportChannels()` from SiteSettingsProvider */
export function getSupportChannels(): SupportChannel[] {
  return buildChannelsFromEnv();
}

/** @deprecated Use `useSupportChannels()` */
export function hasSupportChannels(): boolean {
  return getSupportChannels().length > 0;
}
