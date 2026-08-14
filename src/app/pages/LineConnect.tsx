import { useEffect } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import LineScanConnectCard from "../components/LineScanConnectCard";

export default function LineConnect() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = `${t("lineOAuth.title")} · ${t("meta.siteTitle")}`;
  }, [t]);

  return (
    <div className="pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen bg-[#f7f6f3]">
      <section className="mx-auto max-w-md px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#06C755]">
          {t("lineOAuth.eyebrow")}
        </p>
        <h1 className="mt-2 font-[Cormorant_Garamond,Georgia,serif] text-3xl font-semibold text-brand-navy">
          {t("lineOAuth.title")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">{t("lineOAuth.lead")}</p>

        <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <LineScanConnectCard />
        </div>

        <p className="mt-6 text-sm">
          <Link to="/contact" className="text-brand-gold hover:underline">
            {t("lineOAuth.backContact")}
          </Link>
        </p>
      </section>
    </div>
  );
}
