import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import WeChatQrGallery from "./WeChatQrGallery";
import SiteContactDetails from "./site/SiteContactDetails";
import {
  fadeStaggerItem,
  fadeStaggerParent,
  footerViewportOnce,
} from "../motion/presets";

const MotionLink = motion.create(Link);

const instantVariants = {
  hidden: {},
  visible: {},
};

export default function Footer() {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /** Services：避免滚动入场；减少动效偏好：避免依赖 whileInView（防止卡在 opacity:0） */
  const noScrollReveal = pathname === "/services";
  const skipEntranceAnimation = noScrollReveal || reduceMotion;

  const shellProps = skipEntranceAnimation
    ? {
        variants: instantVariants,
        initial: "visible" as const,
        animate: "visible" as const,
      }
    : {
        variants: fadeStaggerParent,
        initial: "hidden" as const,
        whileInView: "visible" as const,
        viewport: footerViewportOnce,
      };

  const itemVariants = skipEntranceAnimation ? instantVariants : fadeStaggerItem;

  return (
    <footer className="relative z-30 bg-brand-surface text-white py-16 sm:py-24 pb-[calc(4rem+env(safe-area-inset-bottom,0px))] sm:pb-24 shadow-[0_-12px_40px_-28px_rgba(0,0,0,0.35)]">
      <motion.div
        key={i18n.language}
        className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center"
        {...shellProps}
      >
        <motion.h2 variants={itemVariants} className="text-[clamp(2rem,8vw,3.75rem)] md:text-6xl font-bold mb-4 sm:mb-6 tracking-tight px-2">
          {t("footer.memberTitle")}
        </motion.h2>

        <motion.p variants={itemVariants} className="text-sm text-gray-400 mb-6 max-w-md">
          {t("footer.wechatScanLead")}
        </motion.p>

        <motion.div variants={itemVariants} className="mb-8 sm:mb-10 w-full">
          <WeChatQrGallery variant="footer" />
        </motion.div>

        <motion.div variants={itemVariants}>
          {skipEntranceAnimation ? (
            <Link
              to="/contact"
              className="inline-flex items-center justify-center border border-white hover:bg-white hover:text-brand-surface text-white text-xs sm:text-sm tracking-widest uppercase py-4 px-8 sm:px-10 transition-colors duration-300 mb-12 min-h-[44px] rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface"
            >
              {t("footer.contactCta")}
            </Link>
          ) : (
            <MotionLink
              to="/contact"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
              className="inline-flex items-center justify-center border border-white hover:bg-white hover:text-brand-surface text-white text-xs sm:text-sm tracking-widest uppercase py-4 px-8 sm:px-10 transition-colors duration-300 mb-12 min-h-[44px] rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface"
            >
              {t("footer.contactCta")}
            </MotionLink>
          )}
        </motion.div>

        <motion.div variants={itemVariants} className="max-w-md w-full">
          <SiteContactDetails variant="footer" />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="mt-16 pt-8 border-t border-gray-800 w-full flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500"
        >
          <p>{t("footer.copyright")}</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link
              to="/privacy"
              className="hover:text-white transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface px-1 py-1"
            >
              {t("footer.privacy")}
            </Link>
            <Link
              to="/terms"
              className="hover:text-white transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface px-1 py-1"
            >
              {t("footer.terms")}
            </Link>
            <Link
              to="/sitemap"
              className="hover:text-white transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface px-1 py-1"
            >
              {t("footer.sitemap")}
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </footer>
  );
}
