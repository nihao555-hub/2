import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { type SupportChannel, type SupportChannelId } from "../config/supportChannels";
import { useSupportChannels } from "../hooks/useSupportChannels";
import { openWeChatAddFriend } from "../utils/wechatAddFriend";

const CHANNEL_META: Record<
  SupportChannelId,
  { brandBg: string; iconSrc: string; labelKey: string; openKey: string }
> = {
  whatsapp: {
    brandBg: "bg-[#25D366]",
    iconSrc: "/icons/whatsapp.svg",
    labelKey: "supportChannels.whatsapp",
    openKey: "supportChannels.openWhatsApp",
  },
  line: {
    brandBg: "bg-[#06C755]",
    iconSrc: "/icons/line.svg",
    labelKey: "supportChannels.line",
    openKey: "supportChannels.openLine",
  },
  wechat: {
    brandBg: "bg-[#07C160]",
    iconSrc: "/icons/wechat.svg",
    labelKey: "supportChannels.wechat",
    openKey: "supportChannels.openWechat",
  },
};

function AppIcon({ id }: { id: SupportChannelId }) {
  const { iconSrc, brandBg } = CHANNEL_META[id];
  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ring-1 ring-black/5 ${brandBg}`}
      aria-hidden
    >
      <img src={iconSrc} alt="" className="h-6 w-6 object-contain" width={24} height={24} />
    </span>
  );
}

const channelBtnClass =
  "inline-flex items-center gap-3 min-h-[52px] w-full rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-[box-shadow,background-color] hover:bg-slate-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 text-left";

type SupportChannelButtonsProps = {
  layout?: "row" | "stack";
  compact?: boolean;
  className?: string;
  title?: ReactNode;
};

function ChannelControl({ ch }: { ch: SupportChannel }) {
  const { t } = useTranslation();
  const meta = CHANNEL_META[ch.id];

  if (ch.id === "wechat" && ch.wechatId && !ch.href) {
    return (
      <button
        type="button"
        onClick={() => openWeChatAddFriend(ch.wechatId!, t)}
        className={channelBtnClass}
        aria-label={t(meta.openKey)}
      >
        <AppIcon id={ch.id} />
        <span className="flex flex-col items-start gap-0.5 min-w-0">
          <span>{t(meta.labelKey)}</span>
          <span className="text-xs font-normal text-slate-500 truncate max-w-full">
            {t("supportChannels.wechatIdLabel", { id: ch.wechatId })}
          </span>
        </span>
      </button>
    );
  }

  if (!ch.href) return null;

  return (
    <a
      href={ch.href}
      target="_blank"
      rel="noopener noreferrer"
      className={channelBtnClass}
      aria-label={t(meta.openKey)}
    >
      <AppIcon id={ch.id} />
      <span>{t(meta.labelKey)}</span>
    </a>
  );
}

export default function SupportChannelButtons({
  layout = "stack",
  compact = false,
  className = "",
  title,
}: SupportChannelButtonsProps) {
  const { t } = useTranslation();
  const { channels } = useSupportChannels();

  const gridClass = layout === "row" ? "grid grid-cols-1 sm:grid-cols-3 gap-2" : "flex flex-col gap-2";

  if (channels.length === 0) {
    return (
      <div
        className={`rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500 ${className}`}
      >
        {t("contact.channelsMissing")}
      </div>
    );
  }

  return (
    <div className={className}>
      {!compact ? (
        <div className="mb-2.5">
          {title ?? (
            <>
              <p className="text-sm font-semibold text-slate-800">{t("supportChannels.title")}</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{t("supportChannels.subtitleWechat")}</p>
            </>
          )}
        </div>
      ) : null}
      <div className={gridClass}>
        {channels.map((ch) => (
          <ChannelControl key={ch.id} ch={ch} />
        ))}
      </div>
    </div>
  );
}
