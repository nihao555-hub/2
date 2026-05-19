import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useCaseShowcases } from "../hooks/useCaseShowcases";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import CaseStudyShowcaseBlock, { type CaseShowcase } from "./case-study/CaseStudyShowcaseBlock";
import CaseStudyNav from "./case-study/CaseStudyNav";
import CaseStudyPersuasionPanel from "./case-study/CaseStudyPersuasionPanel";
import {
  CASE_CONTAINER,
  CASE_EYEBROW,
  CASE_LEAD,
  CASE_PAGE_BG,
  CASE_SECTION,
  CASE_SERIF,
} from "./case-study/caseStudyLayout";

export default function CaseStudyHighlightSection() {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const { showcases, loading } = useCaseShowcases();

  const navItems = useMemo(
    () =>
      showcases.map((s, i) => ({
        id: String(i),
        label: s.tabLabel ?? splitTabFromTitle(s.headerTitle),
        showcase: s,
      })),
    [showcases],
  );

  const [activeId, setActiveId] = useState("0");
  const activeIndex = Math.min(Number(activeId) || 0, showcases.length - 1);
  const active = showcases[activeIndex];

  if (!loading && showcases.length === 0) return null;

  return (
    <section className={`${CASE_SECTION} ${CASE_PAGE_BG} pb-16 sm:pb-20`}>
      <div
        className={`${CASE_CONTAINER} grid grid-cols-1 lg:grid-cols-[minmax(0,240px)_1fr] gap-x-8 lg:gap-x-10 gap-y-6 lg:gap-y-8`}
      >
        <header className="col-span-full max-w-2xl">
          <p className={CASE_EYEBROW}>{t("casesPage.featured.eyebrow")}</p>
          <h2 className={`mt-3 ${CASE_SERIF} text-2xl sm:text-3xl font-bold leading-[1.12]`}>
            {t("casesPage.featured.sectionTitle")}
          </h2>
          <p className={`mt-3 ${CASE_LEAD}`}>{t("casesPage.featured.sectionLead")}</p>
        </header>

        <div className="col-span-full lg:col-span-1 lg:row-start-2 lg:sticky lg:top-24 lg:self-start">
          <CaseStudyNav
            items={navItems}
            activeId={activeId}
            onSelect={setActiveId}
            ariaLabel={t("casesPage.featured.eyebrow")}
          />
        </div>

        <div className="col-span-full lg:col-span-1 lg:col-start-2 lg:row-start-2 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeId}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
              {active ? (
                <>
                  <CaseStudyShowcaseBlock showcase={active} index={activeIndex} />
                  <CaseStudyPersuasionPanel showcase={active} />
                </>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function splitTabFromTitle(headerTitle: string): string {
  const m = headerTitle.match(/[:：]\s*(.+)$/);
  return m?.[1]?.slice(0, 14) ?? headerTitle.slice(0, 12);
}
