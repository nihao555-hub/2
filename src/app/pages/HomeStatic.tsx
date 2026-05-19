import { useEffect, useMemo } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import { BRAND_IMAGES } from "../assets/brandImages";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { motion } from "motion/react";
import {
  UserX,
  MapPinOff,
  ShieldAlert,
  TrendingDown,
  FileWarning,
} from "lucide-react";
import { fadeStaggerItem, fadeStaggerParent, scaleInItem, viewportOnce } from "../motion/presets";
import SectionDecor from "../components/decor/SectionDecor";
import HomeTeamValueSection from "../components/HomeTeamValueSection";
import HomeServiceStagesSection from "../components/HomeServiceStagesSection";
import HomeHubsSection from "../components/home/HomeHubsSection";

const MotionLink = motion.create(Link);

export default function HomeStatic() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t("meta.homeTitle");
  }, [t]);

  const dilemmaIcons = useMemo(
    () => [
      <UserX key="i0" className="w-5 h-5 text-white" />,
      <MapPinOff key="i1" className="w-5 h-5 text-white" />,
      <ShieldAlert key="i2" className="w-5 h-5 text-white" />,
      <TrendingDown key="i3" className="w-5 h-5 text-white" />,
      <FileWarning key="i4" className="w-5 h-5 text-white" />,
    ],
    [],
  );

  const dilemmas = useMemo(() => {
    const rows = tArray<{ title: string; desc: string }>(t, "home.dilemmas");
    return rows.map((row, index) => ({
      ...row,
      icon: dilemmaIcons[index],
    }));
  }, [t, dilemmaIcons]);

  const tabs = useMemo(
    () =>
      [
        { key: "problem", labelKey: "home.dilemmaTabs.problem" },
        { key: "overview", labelKey: "home.dilemmaTabs.overview" },
        { key: "solution", labelKey: "home.dilemmaTabs.solution" },
        { key: "edge", labelKey: "home.dilemmaTabs.edge" },
      ] as const,
    [],
  );

  return (
    <div className="w-full bg-white">
      <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-brand-surface pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-0">
        <motion.div
          className="absolute inset-0 z-0 opacity-50 overflow-hidden"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 12, ease: [0.22, 1, 0.36, 1] }}
        >
          <ImageWithFallback
            src={BRAND_IMAGES.homeHero.primary}
            fallbackSrc={BRAND_IMAGES.homeHero.fallback}
            alt={t("home.altHero")}
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto flex flex-col items-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-[clamp(2.25rem,10vw,6rem)] md:text-8xl font-black text-white tracking-tighter leading-[1.08] mb-8 sm:mb-12"
          >
            {t("home.heroTitleLine1")}
            <br className="hidden sm:block" />
            {t("home.heroTitleLine2")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-sm sm:text-base md:text-[17px] text-gray-200 mb-8 max-w-2xl mx-auto uppercase tracking-wide sm:tracking-widest font-medium px-1 leading-relaxed"
          >
            {t("home.heroSubtitle")}
          </motion.p>
          <motion.div whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}>
            <MotionLink
              to="/services"
              className="inline-block border border-white text-white hover:bg-white hover:text-brand-surface px-8 py-3.5 sm:px-10 sm:py-4 text-sm uppercase tracking-widest transition-colors duration-300 min-h-[44px] flex items-center justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface"
            >
              {t("home.ctaServices")}
            </MotionLink>
          </motion.div>
        </div>
      </section>

      <HomeTeamValueSection />

      <HomeServiceStagesSection />

      <section className="relative bg-white py-0 border-t border-gray-200 overflow-hidden">
        <SectionDecor variant="home-dilemma" rasterClassName="left-0 right-auto top-8 h-40 w-40 opacity-30" />
        <div className="relative z-[1] flex flex-col lg:flex-row">
          <div className="lg:w-1/2 relative min-h-[240px] sm:min-h-[360px] lg:min-h-[520px]">
            <ImageWithFallback
              src={BRAND_IMAGES.homeDilemma.primary}
              fallbackSrc={BRAND_IMAGES.homeDilemma.fallback}
              alt={t("home.altDilemma")}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-[#0A2540]/80 mix-blend-multiply" />
            <div className="absolute top-6 left-4 sm:top-10 sm:left-10 text-white font-serif italic text-lg sm:text-xl opacity-80">
              O-Link
            </div>
          </div>

          <motion.div
            className="lg:w-1/2 px-4 py-10 sm:p-10 lg:p-24 bg-white flex flex-col justify-center relative"
            variants={fadeStaggerParent}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            <motion.div
              variants={fadeStaggerItem}
              className="flex flex-wrap gap-x-6 gap-y-2 mb-8 sm:mb-16 text-xs font-semibold tracking-wide sm:tracking-widest uppercase text-gray-400"
            >
              {tabs.map((tab, i) => (
                <span key={tab.key} className={i === 0 ? "text-brand-gold" : undefined}>
                  {t(tab.labelKey)}
                </span>
              ))}
            </motion.div>

            <motion.h2 variants={fadeStaggerItem} className="text-3xl sm:text-4xl md:text-5xl font-black text-black tracking-tight mb-10 sm:mb-16">
              {t("home.dilemmaTitle")}
            </motion.h2>

            <div className="relative">
              <div className="absolute left-4 sm:left-6 top-6 bottom-6 w-px bg-gray-200 z-0 hidden sm:block" />

              <motion.div
                className="space-y-8 sm:space-y-12 relative z-10 sm:pl-0"
                variants={fadeStaggerParent}
                initial="hidden"
                whileInView="visible"
                viewport={viewportOnce}
              >
                {dilemmas.map((item, index) => (
                  <motion.div
                    key={index}
                    variants={fadeStaggerItem}
                    className="flex items-center gap-8 group"
                    whileHover={{ x: 4 }}
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  >
                    <div className="flex-shrink-0 w-12 h-12 bg-brand-gold rounded-full flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110">
                      {item.icon}
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6 pb-3 sm:pb-2 border-b border-gray-100 w-full">
                      <h3 className="text-xl sm:text-2xl font-bold text-black shrink-0 sm:min-w-[100px]">{item.title}</h3>
                      <p className="text-gray-500 text-sm mt-1 sm:mt-0">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            <motion.p variants={fadeStaggerItem} className="mt-16 text-sm text-gray-500 font-medium">
              {t("home.dilemmaFootnote")}
            </motion.p>
          </motion.div>
        </div>
      </section>

      <HomeHubsSection />

      <motion.section
        className="relative py-14 sm:py-20 lg:py-24 bg-[#F8F9FA] overflow-hidden"
        variants={fadeStaggerParent}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        <SectionDecor variant="home-eco" ambientMode="lines" />
        <div className="relative z-[1] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <motion.h2 variants={fadeStaggerItem} className="olink-section-title-display">
              {t("home.ecoTitleLine1")}
              <br />
              {t("home.ecoTitleLine2")}
            </motion.h2>
            <motion.p variants={fadeStaggerItem} className="olink-lead mt-6 max-w-2xl mx-auto">
              {t("home.ecoBody")}
            </motion.p>
          </div>

          <motion.div variants={scaleInItem} className="w-full aspect-[4/3] sm:aspect-video md:aspect-[21/9] lg:aspect-[2.5/1] overflow-hidden rounded-sm">
            <ImageWithFallback
              src={BRAND_IMAGES.homeEcosystem.primary}
              fallbackSrc={BRAND_IMAGES.homeEcosystem.fallback}
              alt={t("home.altEco")}
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>
      </motion.section>

      <section className="relative bg-brand-surface text-white border-t border-white/10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-surface via-brand-elevated to-brand-surface opacity-90 pointer-events-none" aria-hidden />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-[4.5rem] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 lg:gap-14">
          <div className="max-w-xl">
            <h2 className="font-[Cormorant_Garamond,Georgia,serif] text-[clamp(1.65rem,4vw,2.35rem)] font-semibold leading-tight text-white">
              {t("home.ctaBandTitle")}
            </h2>
            <p className="mt-4 text-sm md:text-[15px] text-neutral-400 leading-relaxed">{t("home.ctaBandLead")}</p>
            <p className="mt-3 text-xs text-neutral-500">{t("home.ctaBandNote")}</p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center lg:justify-end shrink-0 w-full lg:w-auto lg:max-w-lg">
            <Link
              to="/cases"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-[10px] border border-white/25 text-white text-xs font-semibold uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              {t("home.linkCases")}
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-[10px] border border-white/25 text-white text-xs font-semibold uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              {t("home.linkServicesDetail")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
