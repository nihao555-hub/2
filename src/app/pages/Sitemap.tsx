import { useEffect } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import PageEditorialHero from "../components/layout/PageEditorialHero";
import { CASE_CONTAINER, CASE_PAGE_BG, CASE_SECTION, CASE_SERIF } from "../components/case-study/caseStudyLayout";
import { CONTACT_CARD, CONTACT_HAIRLINE } from "../components/contact/contactLayout";

const PUBLIC_ROUTES = [
  { path: "/", labelKey: "sitemap.home" },
  { path: "/services", labelKey: "nav.services" },
  { path: "/cases", labelKey: "nav.cases" },
  { path: "/enterprises", labelKey: "nav.enterprises" },
  { path: "/contact", labelKey: "nav.member" },
  { path: "/line/connect", labelKey: "sitemap.lineConnect" },
  { path: "/team", labelKey: "sitemap.team" },
  { path: "/privacy", labelKey: "footer.privacy" },
  { path: "/terms", labelKey: "footer.terms" },
] as const;

export default function Sitemap() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("sitemap.title")} · ${t("meta.siteTitle")}`;
  }, [t]);

  return (
    <div className={`pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen ${CASE_PAGE_BG}`}>
      <PageEditorialHero
        eyebrow={t("sitemap.eyebrow")}
        title={t("sitemap.title")}
        lead={t("sitemap.lead")}
      />
      <section className={`${CASE_SECTION} pb-20`}>
        <div className={CASE_CONTAINER}>
          <div className={`${CONTACT_CARD} overflow-hidden`}>
            <ul className={`divide-y ${CONTACT_HAIRLINE}`}>
              {PUBLIC_ROUTES.map((route) => (
                <li key={route.path}>
                  <Link
                    to={route.path}
                    className="flex items-center justify-between gap-4 px-6 sm:px-8 py-4 text-brand-navy hover:bg-[#f6f7f9] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold"
                  >
                    <span className={`${CASE_SERIF} text-lg font-semibold`}>{t(route.labelKey)}</span>
                    <span className="text-sm text-neutral-500 tabular-nums">{route.path}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
