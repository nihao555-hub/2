import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import CaseStudyHighlightSection from "../components/CaseStudyHighlightSection";
import CasesPageHero from "../components/case-study/CasesPageHero";
import { CASE_PAGE_BG } from "../components/case-study/caseStudyLayout";

export default function CaseStudiesStatic() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("casesPage.title")} · ${t("meta.siteTitle")}`;
  }, [t]);

  return (
    <div className={`pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen ${CASE_PAGE_BG}`}>
      <CasesPageHero />
      <div id="case-studies">
        <CaseStudyHighlightSection />
      </div>
    </div>
  );
}
