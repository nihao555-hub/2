import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import {
  CASE_CONTAINER,
  CASE_EYEBROW,
  CASE_SECTION,
  CASE_SERIF,
} from "./case-study/caseStudyLayout";
import ServiceStageIllustration from "./services/ServiceStageIllustration";
import {
  SERVICE_STAGE_IDS,
  SERVICE_STAGE_META,
  iconForServiceTitle,
  type ServiceStageId,
} from "./services/serviceStageMeta";
import { cn } from "./ui/utils";
import SectionDecor from "./decor/SectionDecor";

type ServiceCard = {
  title: string;
  lines: string[];
};

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.05, delayChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
  },
};

function StageTab({
  id,
  title,
  subtitle,
  active,
  onActivate,
}: {
  id: ServiceStageId;
  title: string;
  subtitle: string;
  active: boolean;
  onActivate: (id: ServiceStageId) => void;
}) {
  return (
    <button
      type="button"
      onMouseEnter={() => onActivate(id)}
      onFocus={() => onActivate(id)}
      onClick={() => onActivate(id)}
      aria-pressed={active}
      className={cn(
        "relative z-10 flex flex-col items-center justify-center min-h-[92px] sm:min-h-[100px] px-3 sm:px-4 py-5 text-center rounded-xl border outline-none transition-colors duration-200",
        "focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f2744]",
        active ? "border-transparent text-brand-navy" : "border-white/15 text-white hover:border-brand-gold/35",
      )}
    >
      {active ? (
        <motion.span
          layoutId="service-stage-active"
          className="absolute inset-0 rounded-xl bg-gradient-to-b from-[#faf8f4] to-white shadow-[0_16px_40px_-14px_rgba(193,160,103,0.45)] ring-1 ring-brand-gold/50"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          aria-hidden
        />
      ) : null}
      <span
        className={cn(
          "relative font-[Cormorant_Garamond,Georgia,serif] text-xl sm:text-2xl font-bold tracking-wide",
          active ? "text-brand-navy" : "text-white",
        )}
      >
        {title}
      </span>
      <span
        className={cn(
          "relative mt-1.5 text-xs sm:text-sm leading-snug max-w-[14rem]",
          active ? "text-neutral-600" : "text-white/70",
        )}
      >
        {subtitle}
      </span>
    </button>
  );
}

function ServiceCardItem({ card, index }: { card: ServiceCard; index: number }) {
  const Icon = iconForServiceTitle(card.title);

  return (
    <motion.div variants={cardVariants} custom={index}>
      <Card className="group h-full rounded-2xl border-2 border-[#1e4a8c]/20 bg-white shadow-[0_1px_2px_rgba(28,38,64,0.04)] transition-[border-color,box-shadow,transform] duration-300 hover:border-brand-gold/60 hover:shadow-[0_16px_40px_-20px_rgba(30,74,140,0.22)] hover:-translate-y-0.5">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0f5fc] text-[#1e4a8c] ring-1 ring-[#1e4a8c]/10 transition-colors group-hover:bg-[#fff7ed] group-hover:text-[#b8860b] group-hover:ring-brand-gold/25">
              <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] sm:text-base font-bold text-[#1e4a8c] leading-snug">{card.title}</p>
              <ul className="mt-2 space-y-1.5">
                {card.lines.map((line) => (
                  <li key={line} className="flex gap-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    <Check className="h-3.5 w-3.5 shrink-0 text-brand-gold mt-0.5" aria-hidden />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function ServiceBoardSection() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState<ServiceStageId>("infant");

  const onActivate = useCallback((id: ServiceStageId) => {
    setActiveStage(id);
  }, []);

  const cards = tArray<ServiceCard>(t, `services.boardIntro.grids.${activeStage}`);
  const meta = SERVICE_STAGE_META[activeStage];
  const highlights = tArray<string>(t, `services.${activeStage}.items`);

  return (
    <section
      id="service-board"
      className={`relative overflow-hidden ${CASE_SECTION} text-neutral-800`}
      aria-labelledby="service-board-title"
    >
      <SectionDecor variant="services" raster={false} ambientMode="dots" className="opacity-80" />
      <div className={`relative z-[1] ${CASE_CONTAINER}`}>
        <header className="mb-8 sm:mb-10">
          <p className={CASE_EYEBROW}>{t("services.eyebrow")}</p>
          <h2
            id="service-board-title"
            className={`mt-3 ${CASE_SERIF} text-[clamp(1.75rem,4vw,2.5rem)] font-bold leading-[1.12]`}
          >
            {t("services.boardIntro.title")}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-600 max-w-3xl leading-relaxed">
            {t("services.boardIntro.subtitle")}
          </p>
        </header>

        <LayoutGroup id="service-board-stages">
          <motion.div className="rounded-2xl bg-gradient-to-br from-[#0f2744] via-[#1a4080] to-[#152d52] p-4 sm:p-5 lg:p-6 shadow-[0_24px_64px_-28px_rgba(15,39,68,0.45)] ring-1 ring-white/10">
            <motion.div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {SERVICE_STAGE_IDS.map((id) => (
                <StageTab
                  key={id}
                  id={id}
                  title={t(`services.${id}.title`)}
                  subtitle={t(`services.${id}.subtitle`)}
                  active={activeStage === id}
                  onActivate={onActivate}
                />
              ))}
            </motion.div>
          </motion.div>
        </LayoutGroup>

        <div className="mt-10 sm:mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
            <div>
              <p className="text-lg sm:text-xl font-bold text-brand-navy">{t("services.boardIntro.gridTitle")}</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={activeStage}
                  initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, x: 8 }}
                  transition={{ duration: 0.25 }}
                  className="mt-1 text-sm text-brand-gold-muted font-medium"
                >
                  {t(`services.${activeStage}.title`)} · {t(`services.${activeStage}.subtitle`)}
                  <span className="text-neutral-400 font-normal">
                    {" "}
                    · {t("services.serviceCount", { count: cards.length })}
                  </span>
                </motion.p>
              </AnimatePresence>
            </div>
            <Button variant="brand" size="pill" asChild>
              <Link to={`/contact?stage=${activeStage}`}>
                {t("services.ctaPlan")}
                <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </Button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage}
              role="region"
              aria-live="polite"
              aria-label={t(`services.${activeStage}.title`)}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl border border-black/[0.06] bg-gradient-to-br from-white via-white to-[#f6f7fb] p-5 sm:p-7 lg:p-8 shadow-[0_20px_56px_-28px_rgba(28,38,64,0.15)]"
            >
              <motion.div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_1fr] gap-8 lg:gap-10 items-start">
                <motion.div className="lg:sticky lg:top-24">
                  <ServiceStageIllustration
                    meta={meta}
                    title={t(`services.${activeStage}.title`)}
                    subtitle={t(`services.${activeStage}.subtitle`)}
                  />
                  {Array.isArray(highlights) && highlights.length > 0 ? (
                    <ul className="mt-6 space-y-2 border-t border-black/[0.06] pt-5">
                      {highlights.slice(0, 4).map((item) => (
                        <li key={item} className="flex gap-2 text-sm text-neutral-600">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-gold" aria-hidden />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </motion.div>

                <motion.div
                  className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-4 sm:gap-5"
                  variants={reduceMotion ? undefined : listVariants}
                  initial={reduceMotion ? false : "hidden"}
                  animate={reduceMotion ? undefined : "visible"}
                >
                  {cards.map((card, index) => (
                    <ServiceCardItem key={`${activeStage}-${card.title}`} card={card} index={index} />
                  ))}
                </motion.div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
