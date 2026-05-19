import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import PageEditorialHero from "../layout/PageEditorialHero";

export default function CasesPageHero() {
  const { t } = useTranslation();

  return (
    <PageEditorialHero
      decor="cases"
      eyebrow={t("casesPage.eyebrow")}
      title={t("casesPage.title")}
      lead={
        <>
          {t("casesPage.introPrefix")}
          <span className="font-semibold text-brand-navy">{t("casesPage.introEmphasis")}</span>
          {t("casesPage.introSuffix")}
        </>
      }
      actions={[
        {
          kind: "anchor",
          href: "#case-studies",
          label: t("casesPage.featured.eyebrow"),
          icon: <ArrowRight className="w-4 h-4" aria-hidden />,
          primary: true,
        },
        {
          kind: "link",
          to: "/contact",
          label: t("casesPage.cta"),
          primary: false,
        },
      ]}
    />
  );
}
