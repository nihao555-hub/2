import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { ArrowUpRight, Building2, Clapperboard } from "lucide-react";
import { useMotionSection } from "../../motion/useMotionSection";
import SectionDecor from "../decor/SectionDecor";
import { cn } from "../ui/utils";

function HubCard({
  title,
  description,
  icon: Icon,
  variant,
  motionItem,
  reduceMotion,
}: {
  title: string;
  description: string;
  icon: typeof Building2;
  variant: "navy" | "light";
  motionItem: object;
  reduceMotion: boolean;
}) {
  const isNavy = variant === "navy";

  return (
    <motion.article
      variants={motionItem}
      whileHover={reduceMotion ? undefined : { y: -6 }}
      className={cn(
        "group relative overflow-hidden rounded-2xl p-8 shadow-lg transition-shadow duration-300 lg:p-10",
        isNavy
          ? "border border-white/10 bg-brand-navy text-white shadow-[0_24px_60px_-28px_rgba(0,0,0,0.5)]"
          : "border border-neutral-200/80 bg-white text-neutral-900 shadow-[0_20px_50px_-24px_rgba(22,45,61,0.14)]",
      )}
    >
      <span className="absolute -left-px -top-px block size-3 border-l-2 border-t-2 border-brand-gold/80" aria-hidden />
      <span className="absolute -right-px -top-px block size-3 border-r-2 border-t-2 border-brand-gold/80" aria-hidden />
      <span className="absolute -bottom-px -left-px block size-3 border-b-2 border-l-2 border-brand-gold/80" aria-hidden />
      <span className="absolute -bottom-px -right-px block size-3 border-b-2 border-r-2 border-brand-gold/80" aria-hidden />

      <div
        className={cn(
          "pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-3xl transition-opacity duration-500",
          isNavy ? "bg-brand-gold/15 opacity-60 group-hover:opacity-100" : "bg-brand-navy/5 opacity-80 group-hover:opacity-100",
        )}
        aria-hidden
      />

      <div className="relative">
        <div className="mb-6 flex items-start justify-between gap-4">
          <span
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-xl ring-1 transition-transform duration-300 group-hover:scale-105",
              isNavy ? "bg-white/10 ring-white/15" : "bg-neutral-100 ring-black/[0.04]",
            )}
          >
            <Icon className={cn("h-5 w-5", isNavy ? "text-brand-gold" : "text-brand-navy")} aria-hidden />
          </span>
          <ArrowUpRight
            className={cn(
              "h-5 w-5 shrink-0 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-70",
              isNavy ? "text-brand-gold" : "text-brand-navy",
            )}
            aria-hidden
          />
        </div>
        <h3 className={cn("text-xl font-bold lg:text-2xl", isNavy ? "text-white" : "text-brand-navy")}>{title}</h3>
        <p className={cn("mt-4 text-sm leading-relaxed", isNavy ? "text-neutral-300" : "text-neutral-600")}>
          {description}
        </p>
      </div>
    </motion.article>
  );
}

export default function HomeHubsSection() {
  const { t } = useTranslation();
  const motionCfg = useMotionSection();

  return (
    <section className="relative overflow-hidden border-t border-neutral-200/80 bg-white py-14 sm:py-20 lg:py-24">
      <SectionDecor variant="home-hubs" raster={false} ambientMode="orbs" />
      <motion.div
        className="relative z-[1] mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8"
        variants={motionCfg.parent}
        initial={motionCfg.initial}
        whileInView={motionCfg.animate}
        viewport={motionCfg.viewport}
      >
        <motion.p variants={motionCfg.item} className="olink-eyebrow">
          {t("home.hubsEyebrow")}
        </motion.p>
        <motion.h2 variants={motionCfg.item} className="olink-section-title mt-3">
          {t("home.hubsTitle")}
        </motion.h2>
        <motion.p variants={motionCfg.item} className="olink-lead mx-auto mt-4 max-w-3xl">
          {t("home.hubsLead")}
        </motion.p>
        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-6 text-left md:grid-cols-2">
          <HubCard
            title={t("team.card1Title")}
            description={t("team.card1Desc")}
            icon={Building2}
            variant="navy"
            motionItem={motionCfg.item}
            reduceMotion={motionCfg.reduceMotion}
          />
          <HubCard
            title={t("team.card2Title")}
            description={t("team.card2Desc")}
            icon={Clapperboard}
            variant="light"
            motionItem={motionCfg.item}
            reduceMotion={motionCfg.reduceMotion}
          />
        </div>
      </motion.div>
    </section>
  );
}
