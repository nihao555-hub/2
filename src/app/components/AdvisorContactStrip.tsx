import { useTranslation } from "react-i18next";
import { Copy } from "lucide-react";
import { CONTACT_WECHAT_ID } from "../config/contactInfo";
import { copyToClipboard } from "../utils/copyToClipboard";

const rowBase =
  "flex w-full items-center justify-between gap-2 min-h-[36px] rounded-lg px-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2";

type Props = {
  variant?: "header" | "panel";
  className?: string;
};

/** 顾问面板内仅展示官方微信号（可复制） */
export default function AdvisorContactStrip({ variant = "panel", className = "" }: Props) {
  const { t } = useTranslation();
  const isHeader = variant === "header";

  const rowClass = isHeader
    ? `${rowBase} mt-2 border border-white/15 bg-white/10 text-white hover:bg-white/15 focus-visible:ring-offset-brand-navy`
    : `${rowBase} border border-black/[0.06] bg-white text-neutral-800 hover:bg-[#f6f7f9] focus-visible:ring-offset-white`;

  const copyClass = isHeader ? "text-white/60" : "text-brand-gold-muted";
  const idClass = isHeader ? "text-white/90" : "text-neutral-800";

  return (
    <div className={className} role="group" aria-label={t("contact.wechatOfficial")}>
      {!isHeader ? (
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold-muted mb-2">
          {t("contact.wechatOfficial")}
        </p>
      ) : null}
      <button
        type="button"
        className={rowClass}
        onClick={() => copyToClipboard(CONTACT_WECHAT_ID, t, t("contact.wechatOfficial"))}
      >
        <span className={`font-medium tabular-nums truncate ${idClass}`}>{CONTACT_WECHAT_ID}</span>
        <span className={`inline-flex items-center gap-0.5 shrink-0 ${copyClass}`}>
          <Copy className="w-3 h-3" aria-hidden />
          {t("contact.tapToCopy")}
        </span>
      </button>
    </div>
  );
}
