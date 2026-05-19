import { useEffect } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { fadeStaggerItem, fadeStaggerParent } from "../motion/presets";
import SectionDecor from "../components/decor/SectionDecor";

const MotionLink = motion.create(Link);

export default function NotFound() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("notFound.title404")} · ${t("meta.siteTitle")}`;
  }, [t]);

  return (
    <div className="relative min-h-[70vh] flex flex-col items-center justify-center bg-white text-neutral-900 px-4 pt-[calc(5rem+env(safe-area-inset-top,0px))] pb-28 md:pb-16 overflow-hidden">
      <SectionDecor variant="not-found" ambientMode="dots" />
      <motion.div
        className="relative z-[1] flex flex-col items-center text-center max-w-lg"
        variants={fadeStaggerParent}
        initial="hidden"
        animate="visible"
      >
        <motion.h1 variants={fadeStaggerItem} className="text-[clamp(2.75rem,10vw,3.75rem)] font-bold mb-4">
          {t("notFound.title404")}
        </motion.h1>
        <motion.p variants={fadeStaggerItem} className="text-base sm:text-xl text-gray-600 mb-8 px-2">
          {t("notFound.message")}
        </motion.p>
        <motion.div variants={fadeStaggerItem}>
          <MotionLink
            to="/"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 26 }}
            className="bg-brand-navy text-white px-8 py-3 min-h-[44px] inline-flex items-center justify-center hover:bg-brand-navy-hover transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            {t("notFound.home")}
          </MotionLink>
        </motion.div>
      </motion.div>
    </div>
  );
}
