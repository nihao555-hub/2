import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { BRAND_IMAGES } from "../../assets/brandImages";
import { ImageWithFallback } from "../figma/ImageWithFallback";
import { useMotionSection } from "../../motion/useMotionSection";
import HomeSection from "./HomeSection";
import SectionHeader from "./SectionHeader";

export default function HomeEcosystemSection() {
  const { t } = useTranslation();
  const motionCfg = useMotionSection();

  return (
    <HomeSection tone="muted" decorative>
      <motion.div
        variants={motionCfg.parent}
        initial={motionCfg.initial}
        whileInView={motionCfg.animate}
        viewport={motionCfg.viewport}
      >
        <SectionHeader
          title={`${t("home.ecoTitleLine1")} ${t("home.ecoTitleLine2")}`}
          lead={t("home.ecoBody")}
          className="mb-10"
        />
        <motion.div
          variants={motionCfg.scale}
          className="mx-auto aspect-[4/3] max-w-6xl overflow-hidden rounded-2xl ring-1 ring-black/[0.06] sm:aspect-video lg:aspect-[21/9]"
        >
          <ImageWithFallback
            src={BRAND_IMAGES.homeEcosystem.primary}
            fallbackSrc={BRAND_IMAGES.homeEcosystem.fallback}
            alt={t("home.altEco")}
            className="h-full w-full object-cover"
          />
        </motion.div>
      </motion.div>
    </HomeSection>
  );
}
