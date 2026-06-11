import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function Privacy() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("legal.privacyTitle")} · ${t("meta.siteTitle")}`;
  }, [t]);

  return (
    <div className="pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-[70vh] bg-neutral-50 pb-28 md:pb-16">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold-muted mb-3">{t("legal.docLabel")}</p>
        <h1 className="font-[Cormorant_Garamond,Georgia,serif] text-3xl sm:text-4xl font-semibold text-brand-navy mb-2">
          {t("legal.privacyTitle")}
        </h1>
        <p className="text-sm text-neutral-500 mb-10">{t("legal.lastUpdated")}</p>
        <div className="space-y-4 text-sm sm:text-[15px] text-neutral-700 leading-relaxed">
          <p>{t("legal.privacyP1")}</p>
          <p>{t("legal.privacyP2")}</p>
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <section key={i} className="pt-2">
              <h2 className="text-base sm:text-lg font-semibold text-brand-navy mb-2">
                {t(`legal.privacyS${i}H`)}
              </h2>
              <p>{t(`legal.privacyS${i}B`)}</p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
