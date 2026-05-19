import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { CONTACT_WECHAT_ID, WECHAT_QR_IMAGES } from "../config/contactInfo";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { copyToClipboard } from "../utils/copyToClipboard";

type Variant = "footer" | "contact" | "band";

type Props = {
  variant?: Variant;
  className?: string;
  showIdLink?: boolean;
};

const variantClass: Record<Variant, string> = {
  footer: "grid grid-cols-2 gap-3 sm:gap-4 max-w-[min(100%,22rem)] mx-auto",
  contact: "grid grid-cols-2 gap-3 sm:gap-4",
  band: "grid grid-cols-2 gap-2.5 sm:gap-3 max-w-[12rem] sm:max-w-[14rem] shrink-0",
};

const cardClass: Record<Variant, string> = {
  footer:
    "rounded-xl overflow-hidden border border-white/15 bg-white/5 shadow-[0_8px_32px_-12px_rgba(0,0,0,0.45)] ring-1 ring-white/10",
  contact:
    "rounded-xl overflow-hidden border border-neutral-200/90 bg-white shadow-[0_8px_24px_-12px_rgba(22,45,61,0.15)] ring-1 ring-black/[0.04]",
  band:
    "rounded-lg overflow-hidden border border-white/20 bg-white/10 shadow-lg ring-1 ring-white/10",
};

export default function WeChatQrGallery({
  variant = "contact",
  className = "",
  showIdLink = true,
}: Props) {
  const { t } = useTranslation();
  const idBtnClass =
    variant === "footer"
      ? "text-brand-gold hover:text-white underline-offset-2 hover:underline font-medium"
      : "text-brand-navy hover:text-brand-gold-muted underline-offset-2 hover:underline font-medium";

  return (
    <div className={className}>
      <motion.div
        className={variantClass[variant]}
        initial={variant === "footer" ? { opacity: 0, y: 12 } : false}
        whileInView={variant === "footer" ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.45 }}
      >
        {WECHAT_QR_IMAGES.map((img) => (
          <figure key={img.src} className={cardClass[variant]}>
            <motion.div className="aspect-square w-full bg-neutral-100">
              <ImageWithFallback
                src={img.src}
                alt={t(img.altKey)}
                className="w-full h-full object-cover object-center"
              />
            </motion.div>
            <figcaption
              className={
                variant === "footer"
                  ? "px-2 py-1.5 text-[10px] sm:text-xs text-gray-400 text-center leading-snug"
                  : "px-2 py-1.5 text-[11px] text-neutral-500 text-center"
              }
            >
              {t("contact.wechatQrCaption")}
            </figcaption>
          </figure>
        ))}
      </motion.div>
      {showIdLink ? (
        <p
          className={
            variant === "footer"
              ? "text-center text-xs text-gray-400 mt-3"
              : variant === "band"
                ? "text-center text-[10px] text-neutral-400 mt-2 max-w-[11rem] sm:max-w-xs mx-auto leading-snug"
                : "text-center text-xs text-neutral-500 mt-2"
          }
        >
          <button
            type="button"
            onClick={() => copyToClipboard(CONTACT_WECHAT_ID, t, t("contact.wechatOfficial"))}
            className={`${idBtnClass} rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 ${
              variant === "footer" ? "focus-visible:ring-offset-brand-surface" : ""
            }`}
          >
            {CONTACT_WECHAT_ID}
          </button>
          <span className={variant === "footer" ? "text-gray-500" : "text-neutral-400"}>
            {" "}
            · {t("contact.tapToCopy")}
          </span>
        </p>
      ) : null}
    </div>
  );
}
