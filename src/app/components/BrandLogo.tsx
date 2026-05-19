import { useState } from "react";
import { useTranslation } from "react-i18next";
import { BRAND_IMAGES } from "../assets/brandImages";

const LOGO_SRC = `${BRAND_IMAGES.logo}?v=3`;

type BrandLogoProps = {
  className?: string;
  /** Header nav vs compact chat avatar */
  variant?: "header" | "icon";
};

export default function BrandLogo({ className = "", variant = "header" }: BrandLogoProps) {
  const { t } = useTranslation();
  const [failed, setFailed] = useState(false);

  const sizeClass =
    variant === "icon"
      ? "h-10 w-10 object-contain"
      : "h-12 sm:h-14 md:h-16 w-auto max-w-[min(100%,260px)] object-contain object-left";

  if (failed) {
    return (
      <span
        className={`font-bold tracking-wider text-white ${variant === "icon" ? "text-xs" : "text-lg sm:text-2xl"} ${className}`}
      >
        O-LINK
      </span>
    );
  }

  return (
    <img
      src={LOGO_SRC}
      alt={t("meta.siteTitle")}
      width={variant === "icon" ? 40 : 220}
      height={variant === "icon" ? 40 : 64}
      className={`${sizeClass} ${className}`.trim()}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
