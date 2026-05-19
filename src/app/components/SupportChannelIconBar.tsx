import { useTranslation } from "react-i18next";
import { type SupportChannelId } from "../config/supportChannels";
import { useSupportChannels } from "../hooks/useSupportChannels";
import { openWeChatAddFriend } from "../utils/wechatAddFriend";

const ALL_CHANNELS: SupportChannelId[] = ["whatsapp", "line", "wechat"];

const ICON_META: Record<SupportChannelId, { brandBg: string; iconSrc: string; openKey: string }> = {
  whatsapp: { brandBg: "bg-[#25D366]", iconSrc: "/icons/whatsapp.svg", openKey: "supportChannels.openWhatsApp" },
  line: { brandBg: "bg-[#06C755]", iconSrc: "/icons/line.svg", openKey: "supportChannels.openLine" },
  wechat: { brandBg: "bg-[#07C160]", iconSrc: "/icons/wechat.svg", openKey: "supportChannels.openWechat" },
};

type SupportChannelIconBarProps = {
  className?: string;
  dense?: boolean;
};

export default function SupportChannelIconBar({ className = "", dense = false }: SupportChannelIconBarProps) {
  const { t } = useTranslation();
  const { channels } = useSupportChannels();
  const byId = new Map(channels.map((c) => [c.id, c]));

  const iconBtnClass = (brandBg: string, dense: boolean) =>
    `${dense ? "h-11 w-11" : "h-12 w-12"} flex items-center justify-center rounded-2xl shadow-md ring-2 ring-white/20 transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy ${brandBg}`;

  return (
    <div
      className={`flex items-center justify-center gap-3 ${dense ? "py-2 px-2" : "py-3 px-3"} ${className}`.trim()}
      role="navigation"
      aria-label={t("supportChannels.title")}
    >
      {ALL_CHANNELS.map((id) => {
        const ch = byId.get(id);
        const meta = ICON_META[id];
        const iconSize = dense ? "h-6 w-6" : "h-7 w-7";

        if (!ch) {
          return (
            <span
              key={id}
              className={`${iconBtnClass(meta.brandBg, dense)} opacity-35 grayscale pointer-events-none`}
              title={t("supportChannels.unconfigured")}
              aria-hidden
            >
              <img src={meta.iconSrc} alt="" className={`${iconSize} object-contain`} width={28} height={28} />
            </span>
          );
        }

        if (id === "wechat" && ch.wechatId && !ch.href) {
          return (
            <button
              key={id}
              type="button"
              onClick={() => openWeChatAddFriend(ch.wechatId!, t)}
              aria-label={t(meta.openKey)}
              className={iconBtnClass(meta.brandBg, dense)}
            >
              <img src={meta.iconSrc} alt="" className={`${iconSize} object-contain`} width={28} height={28} />
            </button>
          );
        }

        if (!ch.href) return null;

        return (
          <a
            key={id}
            href={ch.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t(meta.openKey)}
            className={iconBtnClass(meta.brandBg, dense)}
          >
            <img src={meta.iconSrc} alt="" className={`${iconSize} object-contain`} width={28} height={28} />
          </a>
        );
      })}
    </div>
  );
}
