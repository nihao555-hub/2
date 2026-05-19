import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { tArray } from "../../../i18n/safeT";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Compass,
  Factory,
  GraduationCap,
  Plane,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import WorkflowChevron from "./WorkflowChevron";
import {
  CONTACT_CARD,
  CONTACT_DISPLAY,
  CONTACT_EYEBROW,
  CONTACT_HAIRLINE,
} from "./contactLayout";
import { fadeStaggerItem, fadeStaggerParent, viewportOnce } from "../../motion/presets";
import { cn } from "../ui/utils";

type WorkflowStage = {
  tag: string;
  hook: string;
  purposeLabel: string;
  purpose: string;
  servicesLabel: string;
  services: string[];
};

const CHEVRON_VARIANTS = ["start", "middle", "end"] as const;
const STAGE_ICONS: LucideIcon[] = [Compass, Factory, TrendingUp];
const STAGE_NUMBERS = ["01", "02", "03"];
const EXTRA_ICONS: LucideIcon[] = [Plane, Sparkles, GraduationCap, Check];

function StageDetailCard({ stage, index, className = "" }: { stage: WorkflowStage; index: number; className?: string }) {
  const Icon = STAGE_ICONS[index] ?? Compass;

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-2xl border border-black/[0.06] bg-white p-5 sm:p-6 shadow-[0_12px_40px_-24px_rgba(15,39,68,0.18)]",
        className,
      )}
    >
      <motion.div
        layout
        className="mb-5 flex items-start gap-3 border-b border-black/[0.05] pb-5"
      >
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-navy/8 to-brand-gold/10 text-brand-navy ring-1 ring-brand-navy/10"
          aria-hidden
        >
          <Icon className="h-5 w-5 text-brand-gold" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold-muted">
            {STAGE_NUMBERS[index]}
          </p>
          <p className="mt-1 text-base font-semibold leading-snug text-brand-navy sm:text-[17px]">{stage.hook}</p>
        </div>
      </motion.div>

      <motion.div layout className="mb-5 space-y-1.5">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-gold-muted">{stage.purposeLabel}</p>
        <p className="text-sm leading-[1.65] text-neutral-600">{stage.purpose}</p>
      </motion.div>

      <motion.div layout className={cn("flex-1 space-y-3 border-t pt-5", CONTACT_HAIRLINE)}>
        <p className="text-xs font-bold uppercase tracking-wider text-brand-gold-muted">{stage.servicesLabel}</p>
        <ul className="list-none space-y-2.5">
          {stage.services.map((item) => (
            <li key={item} className="flex gap-2.5 text-sm leading-[1.65] text-neutral-600">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-gold/15">
                <Check className="h-3 w-3 text-brand-gold" aria-hidden />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </motion.div>
    </article>
  );
}

function StageTabButton({
  stage,
  index,
  active,
  onActivate,
}: {
  stage: WorkflowStage;
  index: number;
  active: boolean;
  onActivate: (index: number) => void;
}) {
  const Icon = STAGE_ICONS[index] ?? Compass;

  return (
    <button
      type="button"
      onClick={() => onActivate(index)}
      onMouseEnter={() => onActivate(index)}
      onFocus={() => onActivate(index)}
      aria-pressed={active}
      className={cn(
        "relative flex min-h-[88px] flex-col items-center justify-center rounded-xl border px-3 py-4 text-center outline-none transition-colors duration-200",
        "focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2",
        active
          ? "border-transparent text-brand-navy"
          : "border-black/[0.06] bg-[#f8f9fb] text-neutral-600 hover:border-brand-gold/30 hover:bg-white",
      )}
    >
      {active ? (
        <motion.span
          layoutId="workflow-stage-active"
          className="absolute inset-0 rounded-xl bg-white shadow-[0_12px_32px_-16px_rgba(193,160,103,0.35)] ring-1 ring-brand-gold/40"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          aria-hidden
        />
      ) : null}
      <span className="relative flex items-center gap-2">
        <Icon className={cn("h-4 w-4", active ? "text-brand-gold" : "text-brand-navy/50")} aria-hidden />
        <span className="text-[10px] font-bold tracking-widest text-brand-gold-muted">{STAGE_NUMBERS[index]}</span>
      </span>
      <span className={cn("relative mt-2 text-xs font-semibold leading-snug sm:text-sm", active && "text-brand-navy")}>
        {stage.tag}
      </span>
    </button>
  );
}

type Props = {
  className?: string;
};

export default function OlinkWorkflowInfographic({ className = "" }: Props) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const stages = tArray<WorkflowStage>(t, "contact.workflow.stages");
  const extras = tArray<string>(t, "contact.workflow.extras");
  const subtitle = t("contact.workflow.subtitle");
  const [activeIndex, setActiveIndex] = useState(0);

  const onActivate = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const activeStage = stages[activeIndex] ?? stages[0];

  return (
    <motion.div
      className={cn(CONTACT_CARD, "overflow-hidden", className)}
      variants={reduceMotion ? undefined : fadeStaggerParent}
      initial={reduceMotion ? false : "hidden"}
      whileInView={reduceMotion ? undefined : "visible"}
      viewport={viewportOnce}
    >
      <motion.div
        variants={reduceMotion ? undefined : fadeStaggerItem}
        className="relative overflow-hidden border-b border-black/[0.04] bg-gradient-to-b from-[#f4f6fa] via-white to-white px-5 pb-8 pt-8 text-center sm:px-8 sm:pt-10 lg:px-10"
      >
        <motion.div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand-gold/10 blur-3xl"
          aria-hidden
        />
        <motion.div
          className="pointer-events-none absolute -left-12 bottom-0 h-40 w-40 rounded-full bg-brand-navy/5 blur-3xl"
          aria-hidden
        />
        <p className={CONTACT_EYEBROW}>{t("contact.workflowChapter")}</p>
        <h2
          className={`mt-3 ${CONTACT_DISPLAY} text-[clamp(1.75rem,4vw,2.5rem)] font-bold leading-[1.1] text-brand-navy`}
        >
          {t("contact.workflow.title")}
        </h2>
        <p className="mt-3 inline-flex items-center rounded-full border border-brand-gold/25 bg-brand-gold/8 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-navy sm:text-sm">
          {subtitle}
        </p>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-[1.65] text-neutral-600 sm:text-[15px]">
          {t("contact.workflow.lead")}
        </p>
      </motion.div>

      <div className="hidden px-4 pt-8 sm:px-6 lg:block lg:px-8">
        <motion.div
          variants={reduceMotion ? undefined : fadeStaggerItem}
          className="flex w-full [&>*:not(:first-child)]:-ml-[11px]"
          role="list"
          aria-label={subtitle}
        >
          {stages.map((stage, i) => (
            <WorkflowChevron
              key={stage.tag}
              variant={CHEVRON_VARIANTS[i] ?? "middle"}
              className={i > 0 ? "z-[1]" : "z-[2]"}
            >
              <span className="mb-0.5 block text-[10px] font-bold tracking-widest text-brand-gold/90">
                {STAGE_NUMBERS[i]}
              </span>
              {stage.tag}
            </WorkflowChevron>
          ))}
        </motion.div>

        <motion.div variants={reduceMotion ? undefined : fadeStaggerItem} className="relative mb-8 mt-5 h-4" aria-hidden>
          <motion.div className="absolute left-[4%] right-[4%] top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-brand-gold/80 to-transparent" />
          {stages.map((_, i) => (
            <motion.div
              key={i}
              className={cn(
                "absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white shadow-sm transition-colors",
                i === activeIndex ? "border-brand-gold scale-110" : "border-brand-gold/50",
              )}
              style={{ left: `${16.66 + i * 33.33}%` }}
            />
          ))}
        </motion.div>

        <motion.div
          variants={reduceMotion ? undefined : fadeStaggerParent}
          className="grid grid-cols-3 gap-6 px-1 pb-8 lg:gap-8"
        >
          {stages.map((stage, i) => (
            <motion.div
              key={stage.tag}
              variants={reduceMotion ? undefined : fadeStaggerItem}
              className={cn(
                "transition-[transform,opacity] duration-300",
                i === activeIndex ? "opacity-100" : "opacity-90 hover:opacity-100",
              )}
              onMouseEnter={() => onActivate(i)}
            >
              <StageDetailCard stage={stage} index={i} />
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="px-4 py-6 sm:px-6 lg:hidden">
        <LayoutGroup id="contact-workflow-stages">
          <motion.div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {stages.map((stage, i) => (
              <StageTabButton
                key={stage.tag}
                stage={stage}
                index={i}
                active={activeIndex === i}
                onActivate={onActivate}
              />
            ))}
          </motion.div>
        </LayoutGroup>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6"
          >
            <div className="overflow-hidden rounded-2xl border border-black/[0.06] shadow-sm">
              <div className="bg-brand-navy px-4 py-3.5 text-center text-white">
                <p className="text-[10px] font-bold tracking-widest text-brand-gold">{STAGE_NUMBERS[activeIndex]}</p>
                <p className="mt-1 text-sm font-semibold leading-snug">{activeStage?.tag}</p>
              </div>
              <motion.div className="bg-[#fafbfc] p-1">
                {activeStage ? <StageDetailCard stage={activeStage} index={activeIndex} /> : null}
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <motion.div
        variants={reduceMotion ? undefined : fadeStaggerItem}
        className="bg-gradient-to-br from-brand-navy via-[#1a4080] to-[#152d52] px-5 py-6 text-center text-white sm:px-8"
      >
        <p className="text-sm font-semibold leading-[1.65] sm:text-[15px]">{t("contact.workflow.footerIntro")}</p>
        <ul
          className="mt-4 flex list-none flex-wrap justify-center gap-2.5"
          aria-label={t("contact.workflow.footerIntro")}
        >
          {extras.map((item, i) => {
            const Icon = EXTRA_ICONS[i] ?? Check;
            return (
              <li
                key={item}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs text-white/95 sm:text-sm"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-brand-gold" aria-hidden />
                {item}
              </li>
            );
          })}
        </ul>
      </motion.div>
    </motion.div>
  );
}
