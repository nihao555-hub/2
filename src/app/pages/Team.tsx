import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import { motion } from "motion/react";
import { BRAND_IMAGES } from "../assets/brandImages";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { fadeStaggerItem, fadeStaggerParent, viewportOnce } from "../motion/presets";

export default function Team() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("nav.about")} · ${t("meta.siteTitle")}`;
  }, [t]);

  const stats = useMemo(
    () => tArray<{ value: string; title: string; desc: string }>(t, "team.stats"),
    [t],
  );

  return (
    <div className="pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen bg-brand-surface text-white">
      <section className="relative min-h-[calc(100vh-5rem)] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0" aria-hidden>
          <ImageWithFallback
            src={BRAND_IMAGES.teamAboutBg.primary}
            fallbackSrc={BRAND_IMAGES.teamHero.fallback}
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02] blur-md saturate-[1.05]"
          />
          {/* 轻遮罩：保留虚化氛围，仍能辨认团队/办公室场景 */}
          <div className="absolute inset-0 bg-brand-surface/30" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-surface/20 via-brand-surface/35 to-brand-surface/55" />
        </div>

        <motion.div
          className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center"
          variants={fadeStaggerParent}
          initial="hidden"
          animate="visible"
        >
          <motion.h1
            variants={fadeStaggerItem}
            className="font-[Cormorant_Garamond,Georgia,serif] text-[clamp(2.25rem,6vw,3.75rem)] md:text-6xl font-bold mb-6 md:mb-8 text-brand-gold tracking-tight leading-[1.12]"
          >
            {t("team.title")}
          </motion.h1>

          <motion.p
            variants={fadeStaggerItem}
            className="text-gray-200 text-lg sm:text-xl md:text-2xl leading-relaxed max-w-4xl mx-auto mb-12 md:mb-16 font-light"
          >
            {t("team.lead")}
          </motion.p>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 mb-12 md:mb-16 max-w-4xl mx-auto"
            variants={fadeStaggerParent}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            {stats.map((stat, idx) => (
              <motion.div
                key={idx}
                variants={fadeStaggerItem}
                className="border border-white/20 rounded-2xl px-6 py-7 md:px-8 md:py-9 bg-white/[0.06] backdrop-blur-md text-center"
              >
                <p className="text-4xl sm:text-5xl md:text-[3.25rem] font-bold text-white mb-2 tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="text-lg sm:text-xl md:text-2xl font-semibold text-brand-gold mb-2">{stat.title}</p>
                <p className="text-sm sm:text-base text-gray-400 leading-relaxed max-w-xs mx-auto">{stat.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 max-w-4xl mx-auto"
            variants={fadeStaggerParent}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div
              variants={fadeStaggerItem}
              className="rounded-2xl border border-white/15 bg-white/[0.08] backdrop-blur-md px-6 py-7 md:px-8 md:py-8 text-center md:text-left"
            >
              <h2 className="text-xl sm:text-2xl md:text-[1.65rem] font-bold text-white mb-3">{t("team.card1Title")}</h2>
              <p className="text-sm sm:text-base md:text-lg text-gray-300 leading-relaxed">{t("team.card1Desc")}</p>
            </motion.div>
            <motion.div
              variants={fadeStaggerItem}
              className="rounded-2xl border border-brand-gold/35 bg-brand-gold/[0.08] backdrop-blur-md px-6 py-7 md:px-8 md:py-8 text-center md:text-left ring-1 ring-brand-gold/20"
            >
              <h2 className="text-xl sm:text-2xl md:text-[1.65rem] font-bold text-white mb-3">{t("team.card2Title")}</h2>
              <p className="text-sm sm:text-base md:text-lg text-gray-300 leading-relaxed">{t("team.card2Desc")}</p>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
