import { useTranslation } from "react-i18next";
import { Copy, MapPin, MessageCircle } from "lucide-react";
import { CONTACT_LINE, CONTACT_WECHAT_ID } from "../../config/contactInfo";
import { copyToClipboard } from "../../utils/copyToClipboard";
import { useSiteSettings } from "../../contexts/SiteSettingsContext";

const copyBtnClass =
  "inline-flex items-center gap-1 text-xs text-brand-gold-muted shrink-0 hover:text-brand-gold transition-colors";

type Props = {
  variant?: "footer" | "sidebar";
  /** 联系页侧栏：仅地址，LINE/微信由 ContactMethodsPanel 展示 */
  addressOnly?: boolean;
  className?: string;
};

export default function SiteContactDetails({ variant = "footer", addressOnly = false, className = "" }: Props) {
  const { t } = useTranslation();
  const { officeAddress } = useSiteSettings();
  const isFooter = variant === "footer";
  const textClass = isFooter ? "text-sm text-gray-400" : "text-sm text-neutral-600 leading-[1.65]";
  const labelClass = isFooter
    ? "text-xs uppercase tracking-wider text-gray-500 mb-1"
    : "text-xs font-semibold uppercase tracking-wider text-brand-gold-muted mb-1";

  return (
    <div className={`space-y-4 ${className}`}>
      <div className={isFooter ? "space-y-2 text-center" : "flex items-start gap-3"}>
        {!isFooter ? <MapPin className="w-4 h-4 text-brand-gold-muted shrink-0 mt-0.5" aria-hidden /> : null}
        <div className={isFooter ? "w-full" : "min-w-0"}>
          <p className={labelClass}>{t("contact.officeAddressLabel")}</p>
          <p className={textClass}>{officeAddress}</p>
        </div>
      </div>

      {!addressOnly ? (
        <div className={isFooter ? "pt-2 space-y-3 text-center" : "pt-4 border-t border-black/[0.06] space-y-4"}>
          <div>
            <p className={`${labelClass} ${isFooter ? "text-center" : ""}`}>{t("contact.lineSectionTitle")}</p>
            <div className={isFooter ? "flex flex-wrap justify-center gap-x-4 gap-y-2 mt-1" : "space-y-2 mt-2"}>
              {CONTACT_LINE.map((row) => (
                <button
                  key={row.label}
                  type="button"
                  className={
                    isFooter
                      ? `${textClass} inline-flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold hover:text-white`
                      : `${textClass} flex w-full items-center justify-between gap-3 min-h-[44px] rounded-lg border border-black/[0.06] bg-white px-3.5 py-2.5 text-left hover:bg-[#f6f7f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2`
                  }
                  onClick={() => copyToClipboard(row.copyText, t, `LINE · ${row.label}`)}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <MessageCircle className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden />
                    <span>
                      {row.label} · <span className="tabular-nums font-medium">{row.value}</span>
                    </span>
                  </span>
                  <span className={copyBtnClass}>
                    <Copy className="w-3 h-3" aria-hidden />
                    {!isFooter ? t("contact.tapToCopy") : null}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className={`${labelClass} ${isFooter ? "text-center" : ""}`}>{t("contact.wechatOfficial")}</p>
            <button
              type="button"
              className={
                isFooter
                  ? `${textClass} mt-1 inline-flex items-center gap-2 font-medium tabular-nums rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold hover:text-white`
                  : `${textClass} mt-2 flex w-full items-center justify-between gap-3 min-h-[44px] rounded-lg border border-black/[0.06] bg-white px-3.5 py-2.5 font-medium text-brand-navy hover:bg-[#f6f7f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2`
              }
              onClick={() => copyToClipboard(CONTACT_WECHAT_ID, t, t("contact.wechatOfficial"))}
            >
              {CONTACT_WECHAT_ID}
              <span className={copyBtnClass}>
                <Copy className="w-3 h-3" aria-hidden />
                {!isFooter ? t("contact.tapToCopy") : null}
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
