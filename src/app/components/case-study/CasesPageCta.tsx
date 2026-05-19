import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import { fadeStaggerItem, fadeStaggerParent, viewportOnce } from "../../motion/presets";
import {
  CASE_BTN_PRIMARY,
  CASE_BTN_SECONDARY,
  CASE_CONTAINER,
  CASE_EYEBROW,
  CASE_LEAD,
  CASE_PAGE_BG,
  CASE_SECTION,
  CASE_SERIF,
} from "./caseStudyLayout";

export default function CasesPageCta() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  return (
    <section className={`${CASE_SECTION} ${CASE_PAGE_BG}`}>
      <motion.div
        className={CASE_CONTAINER}
        variants={reduceMotion ? undefined : fadeStaggerParent}
        initial={reduceMotion ? false : "hidden"}
        whileInView={reduceMotion ? undefined : "visible"}
        viewport={viewportOnce}
      >
        <div className="rounded-3xl bg-brand-navy px-6 sm:px-10 py-10 sm:py-12 overflow-hidden relative">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-brand-gold/10 blur-3xl"
            aria-hidden
          />
          <motion.div
            variants={reduceMotion ? undefined : fadeStaggerItem}
            className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-8"
          >
            <div className="max-w-xl">
              <p className={`${CASE_EYEBROW} !text-brand-gold/90`}>O-Link</p>
              <h2 className={`mt-3 ${CASE_SERIF} text-2xl sm:text-[1.875rem] font-bold text-white leading-snug`}>
                {t("casesPage.bottomTitle")}
              </h2>
              <p className={`mt-3 text-sm sm:text-base text-white/75 leading-[1.7]`}>{t("casesPage.bottomLead")}</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <button type="button" onClick={() => navigate("/services")} className={CASE_BTN_PRIMARY}>
                {t("casesPage.bottomCta")}
              </button>
              <Link
                to="/contact"
                className={`${CASE_BTN_SECONDARY} !border-white/25 !text-white hover:!bg-white/10 hover:!border-white/40`}
              >
                {t("casesPage.cta")}
              </Link>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
