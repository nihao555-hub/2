import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "../ui/button";
import type { CaseShowcase } from "./CaseStudyShowcaseBlock";
import { CASE_SERIF } from "./caseStudyLayout";

type Props = {
  showcase: CaseShowcase;
};

/** 案例下方的成果提炼 + 轻量转化条（替代整页底部海军蓝 CTA） */
export default function CaseStudyPersuasionPanel({ showcase }: Props) {
  const { t } = useTranslation();

  return (
    <div className="mt-6 sm:mt-8 space-y-5" aria-live="polite">
      <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-brand-gold-muted">
        {showcase.resultsTitle}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {showcase.results.map((item) => (
          <div
            key={`${item.label}-${item.highlight ?? ""}`}
            className="rounded-2xl bg-white border border-black/[0.06] px-5 py-4 shadow-[0_1px_2px_rgba(28,38,64,0.04)]"
          >
            <p className="text-[11px] font-semibold tracking-wide uppercase text-brand-gold-muted">{item.label}</p>
            <p className={`mt-1.5 ${CASE_SERIF} text-lg font-semibold text-brand-navy leading-snug`}>
              {item.highlight ?? "—"}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-black/[0.06] px-5 sm:px-6 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-[0_1px_2px_rgba(28,38,64,0.04)]">
        <div className="flex gap-3 min-w-0">
          <CheckCircle2 className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" aria-hidden />
          <div>
            <p className="text-sm font-medium text-brand-navy">{t("casesPage.bottomTitle")}</p>
            <p className="mt-1 text-sm text-neutral-600 leading-relaxed max-w-lg">{t("casesPage.bottomLead")}</p>
          </div>
        </div>
        <Button variant="brand" size="pill" className="shrink-0 w-full sm:w-auto" asChild>
          <Link to="/contact">
            {t("casesPage.cta")}
            <ArrowRight className="w-4 h-4" aria-hidden />
          </Link>
        </Button>
      </div>
    </div>
  );
}
