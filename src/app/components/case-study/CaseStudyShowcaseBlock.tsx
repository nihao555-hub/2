import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import { LineChart } from "lucide-react";
import { BRAND_IMAGES } from "../../assets/brandImages";
import { ImageWithFallback } from "../figma/ImageWithFallback";
import { CASE_EYEBROW, CASE_SERIF, CASE_SANS, splitCaseHeaderTitle } from "./caseStudyLayout";

export type CaseResultItem = { label: string; highlight?: string };
export type CaseSolutionStep = { num: string; title: string; description: string };
export type CasePainItem = string | { label: string; text: string };

export type CaseShowcase = {
  headerTitle: string;
  tabLabel?: string;
  painTitle: string;
  painItems: CasePainItem[];
  resultsTitle: string;
  results: CaseResultItem[];
  steps: CaseSolutionStep[];
  imageKey?: "manufacturing" | "retail" | "saas";
};

const BG_IMAGES = {
  manufacturing: BRAND_IMAGES.caseManufacturing,
  retail: BRAND_IMAGES.caseRetail,
  saas: BRAND_IMAGES.caseSaas,
} as const;

function formatPainItem(item: CasePainItem): { label: string; text?: string } {
  if (typeof item === "string") return { label: item };
  return item;
}

function PainCard({ painTitle, painItems }: Pick<CaseShowcase, "painTitle" | "painItems">) {
  return (
    <article className="flex flex-col shrink-0 w-full xl:w-[min(100%,320px)] rounded-2xl bg-white shadow-[0_16px_48px_-20px_rgba(15,39,68,0.35)] overflow-hidden self-stretch">
      <div className="p-5 sm:p-6 h-full flex flex-col">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0f5fc] text-[#1e4a8c] ring-1 ring-[#1e4a8c]/10">
            <LineChart className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </span>
          <h3 className="text-base font-bold text-neutral-900">{painTitle}</h3>
        </div>
        <ul className="space-y-2.5 flex-1">
          {painItems.map((raw) => {
            const { label, text } = formatPainItem(raw);
            return (
              <li key={label} className={`text-sm ${CASE_SANS} leading-relaxed`}>
                <span className="font-semibold text-neutral-800">{label}</span>
                {text ? <span className="text-neutral-600">：{text}</span> : null}
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}

function SolutionCard({ step }: { step: CaseSolutionStep }) {
  return (
    <article
      role="listitem"
      className="group shrink-0 w-[min(88vw,216px)] sm:w-[224px] lg:w-auto lg:flex-1 lg:min-w-0 snap-start rounded-2xl bg-white p-5 sm:p-6 min-h-[240px] flex flex-col shadow-[0_12px_40px_-16px_rgba(15,39,68,0.28)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_48px_-16px_rgba(15,39,68,0.32)]"
    >
      <p className="text-[2.5rem] font-light leading-none text-[#6b9fd4] tabular-nums text-center">{step.num}</p>
      <h4 className="mt-4 text-sm font-bold text-[#1e4a8c] text-center leading-snug">{step.title}</h4>
      <p className={`mt-3 text-xs sm:text-sm ${CASE_SANS} text-center leading-[1.65] flex-1`}>{step.description}</p>
    </article>
  );
}

type Props = {
  showcase: CaseShowcase;
  index?: number;
};

export default function CaseStudyShowcaseBlock({ showcase, index = 0 }: Props) {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { prefix, company } = splitCaseHeaderTitle(showcase.headerTitle);
  const bg = BG_IMAGES[showcase.imageKey ?? "manufacturing"];
  const titleId = `case-showcase-title-${index}`;

  return (
    <article
      className="relative rounded-3xl overflow-hidden shadow-[0_32px_80px_-32px_rgba(28,38,64,0.45)]"
      aria-labelledby={titleId}
    >
      <div className="absolute inset-0" aria-hidden>
        <ImageWithFallback src={bg.primary} fallbackSrc={bg.fallback} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-navy/95 via-[#1a4080]/92 to-brand-navy/94" />
      </div>

      <div className="relative z-10 p-5 sm:p-7 lg:p-9 min-h-[min(520px,78dvh)] flex flex-col">
        <header className="mb-6 sm:mb-8">
          <h2
            id={titleId}
            className={`${CASE_SERIF} text-[clamp(1.25rem,3vw,1.875rem)] font-bold leading-[1.2] max-w-3xl`}
          >
            {prefix ? <span className="text-brand-gold">{prefix}</span> : null}
            <span className="text-white">{company}</span>
          </h2>
        </header>

        <div className="flex-1 flex flex-col xl:flex-row gap-4 sm:gap-5 items-stretch min-h-0">
          <PainCard painTitle={showcase.painTitle} painItems={showcase.painItems} />

          <div className="flex-1 min-w-0 flex flex-col">
            <p className={`${CASE_EYEBROW} text-white/50 mb-3 hidden sm:block`}>
              {t("casesPage.featured.solutionsLabel")}
            </p>
            <p className="sr-only">{t("casesPage.featured.solutionsLabel")}</p>
            <div
              className="flex gap-3 sm:gap-4 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 snap-x snap-mandatory lg:snap-none scroll-smooth flex-1 items-stretch lg:grid lg:grid-cols-2 xl:grid-cols-3 [-ms-overflow-style:none] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/25"
              role="list"
            >
              {showcase.steps.map((step, i) => (
                <motion.div
                  key={step.num}
                  className="lg:min-w-0"
                  initial={reduceMotion ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.05 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                >
                  <SolutionCard step={step} />
                </motion.div>
              ))}
            </div>
            <p className="text-[11px] text-white/40 mt-2 lg:hidden">{t("casesPage.featured.scrollHint")}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
