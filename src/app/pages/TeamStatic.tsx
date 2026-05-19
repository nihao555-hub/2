import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import { motion } from "motion/react";
import { BRAND_IMAGES } from "../assets/brandImages";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { fadeStaggerItem, fadeStaggerParent, viewportOnce } from "../motion/presets";
import SectionDecor from "../components/decor/SectionDecor";

export default function TeamStatic() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("nav.about")} · ${t("meta.siteTitle")}`;
  }, [t]);

  const stats = useMemo(
    () => tArray<{ value: string; title: string; desc: string }>(t, "team.stats"),
    [t],
  );

  return (
    <div className="relative pt-[calc(5rem+env(safe-area-inset-top,0px))] bg-brand-surface min-h-screen text-white pb-24 md:pb-12 overflow-hidden">
      <SectionDecor variant="team" ambient="dark" ambientMode="orbs" rasterClassName="opacity-25 mix-blend-screen" />
      <div className="relative z-[1] max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row min-h-[calc(100vh-80px)]">
          <motion.div
            className="lg:w-1/2 p-4 sm:p-8 lg:p-16 flex flex-col justify-center"
            variants={fadeStaggerParent}
            initial="hidden"
            animate="visible"
          >
            <motion.h1 variants={fadeStaggerItem} className="text-4xl md:text-5xl font-bold mb-6 text-brand-gold">
              {t("team.title")}
            </motion.h1>

            <motion.p variants={fadeStaggerItem} className="text-gray-300 text-base sm:text-lg mb-12 leading-relaxed">
              {t("team.lead")}
            </motion.p>

            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12"
              variants={fadeStaggerParent}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
            >
              {stats.map((stat, idx) => (
                <motion.div
                  key={idx}
                  variants={fadeStaggerItem}
                  whileHover={{ y: -4, scale: 1.01 }}
                  transition={{ type: "spring", stiffness: 380, damping: 26 }}
                  className="border border-white/15 rounded-lg p-6 bg-brand-elevated/80 backdrop-blur hover:bg-brand-elevated transition-colors"
                >
                  <h3 className="text-4xl font-bold text-white mb-2">{stat.value}</h3>
                  <h4 className="text-lg font-semibold text-brand-gold mb-2">{stat.title}</h4>
                  <p className="text-sm text-gray-400">{stat.desc}</p>
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
              variants={fadeStaggerParent}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
            >
              <motion.div
                variants={fadeStaggerItem}
                whileHover={{ x: 4 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="bg-brand-elevated/90 p-6 border-l-4 border-brand-gold rounded-r-lg"
              >
                <h4 className="text-xl font-bold text-white mb-3">{t("team.card1Title")}</h4>
                <p className="text-sm text-gray-400">{t("team.card1Desc")}</p>
              </motion.div>
              <motion.div
                variants={fadeStaggerItem}
                whileHover={{ x: 4 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="bg-brand-elevated/90 p-6 border-l-4 border-white/35 rounded-r-lg"
              >
                <h4 className="text-xl font-bold text-white mb-3">{t("team.card2Title")}</h4>
                <p className="text-sm text-gray-400">{t("team.card2Desc")}</p>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            className="lg:w-1/2 relative min-h-[400px] lg:min-h-full overflow-hidden"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <ImageWithFallback
              src={BRAND_IMAGES.teamHero.primary}
              fallbackSrc={BRAND_IMAGES.teamHero.fallback}
              alt={t("team.altImage")}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-surface to-transparent opacity-90 lg:opacity-60"></div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
