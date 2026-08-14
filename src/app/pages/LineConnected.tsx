import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

export default function LineConnected() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const ok = params.get("ok") === "1";
  const friend = params.get("friend") === "1";
  const name = params.get("name") || "";
  const error = params.get("error") || "";

  useEffect(() => {
    document.title = `${t("lineOAuth.doneTitle")} · ${t("meta.siteTitle")}`;
  }, [t]);

  return (
    <div className="pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen bg-[#f7f6f3]">
      <section className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#06C755]">
          {t("lineOAuth.eyebrow")}
        </p>
        <h1 className="mt-2 font-[Cormorant_Garamond,Georgia,serif] text-3xl font-semibold text-brand-navy">
          {ok ? t("lineOAuth.doneTitle") : t("lineOAuth.failTitle")}
        </h1>
        {ok ? (
          <div className="mt-6 space-y-3 text-sm leading-relaxed text-neutral-700">
            {name ? <p>{t("lineOAuth.hello", { name })}</p> : null}
            <p>{friend ? t("lineOAuth.friendYes") : t("lineOAuth.friendNo")}</p>
            <p>{t("lineOAuth.doneLead")}</p>
          </div>
        ) : (
          <p className="mt-6 text-sm text-red-700">
            {t("lineOAuth.failLead")}
            {error ? ` (${error})` : ""}
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/line/connect"
            className="inline-flex h-11 items-center rounded-xl bg-[#06C755] px-4 text-sm font-semibold text-white"
          >
            {t("lineOAuth.retry")}
          </Link>
          <Link
            to="/contact"
            className="inline-flex h-11 items-center rounded-xl border border-black/10 bg-white px-4 text-sm font-medium text-brand-navy"
          >
            {t("lineOAuth.backContact")}
          </Link>
        </div>
      </section>
    </div>
  );
}
