import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import PageEditorialHero from "../components/layout/PageEditorialHero";
import ServiceBoardSection from "../components/ServiceBoardSection";
import { CASE_PAGE_BG } from "../components/case-study/caseStudyLayout";

export default function ServicesStatic() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("nav.services")} · ${t("meta.siteTitle")}`;
  }, [t]);

  return (
    <div className={`pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen ${CASE_PAGE_BG} text-neutral-800`}>
      <PageEditorialHero
        decor="services"
        eyebrow={t("services.eyebrow")}
        title={t("nav.services")}
        lead={
          <>
            <span className="font-semibold text-brand-navy">{t("services.heroLead")}</span>
            <span className="text-neutral-600"> — {t("services.heroSub")}</span>
          </>
        }
        actions={[
          {
            kind: "anchor",
            href: "#service-board",
            label: t("services.boardIntro.title"),
            icon: <ArrowRight className="w-4 h-4" aria-hidden />,
            primary: true,
          },
          {
            kind: "link",
            to: "/cases",
            label: t("home.linkCases"),
            primary: false,
          },
        ]}
      />
      <ServiceBoardSection />
    </div>
  );
}
