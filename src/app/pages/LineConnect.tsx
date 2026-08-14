import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

type LineStatus = {
  configured?: boolean;
  slug?: string;
  name?: string;
  liffId?: string;
  oaBasicId?: string;
  loginConfigured?: boolean;
  messagingConfigured?: boolean;
};

export default function LineConnect() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const tenant = params.get("tenant") || "platform";
  const [status, setStatus] = useState<LineStatus | null>(null);

  useEffect(() => {
    document.title = `${t("lineOAuth.title")} · ${t("meta.siteTitle")}`;
  }, [t]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/line/session?tenant=${encodeURIComponent(tenant)}`)
      .then(async (res) => {
        const json = (await res.json()) as LineStatus;
        if (!cancelled) setStatus(json);
      })
      .catch(() => {
        if (!cancelled) setStatus({ configured: false });
      });
    return () => {
      cancelled = true;
    };
  }, [tenant]);

  const startHref = useMemo(
    () => `/api/line/oauth/start?tenant=${encodeURIComponent(tenant)}`,
    [tenant],
  );
  const liffHref = status?.liffId ? `https://liff.line.me/${status.liffId}` : "";
  const ready = Boolean(status?.loginConfigured);

  return (
    <div className="pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen bg-[#f7f6f3]">
      <section className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#06C755]">
          {t("lineOAuth.eyebrow")}
        </p>
        <h1 className="mt-2 font-[Cormorant_Garamond,Georgia,serif] text-3xl font-semibold text-brand-navy">
          {t("lineOAuth.title")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">{t("lineOAuth.lead")}</p>

        <ul className="mt-6 space-y-2 text-sm text-neutral-700">
          <li>• {t("lineOAuth.canLogin")}</li>
          <li>• {t("lineOAuth.canMessage")}</li>
          <li>• {t("lineOAuth.cannotPrivate")}</li>
        </ul>

        <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
          {status === null ? (
            <p className="text-sm text-neutral-500">{t("lineOAuth.checking")}</p>
          ) : ready ? (
            <div className="space-y-3">
              <p className="text-sm text-neutral-600">
                {t("lineOAuth.tenantLabel")}: <span className="font-medium text-brand-navy">{status.name || tenant}</span>
              </p>
              {status.oaBasicId ? (
                <p className="text-sm text-neutral-500">LINE OA {status.oaBasicId}</p>
              ) : null}
              <a
                href={startHref}
                className="flex h-12 items-center justify-center rounded-xl bg-[#06C755] text-sm font-semibold text-white hover:bg-[#05b34c]"
              >
                {t("lineOAuth.cta")}
              </a>
              {liffHref ? (
                <a
                  href={liffHref}
                  className="flex h-11 items-center justify-center rounded-xl border border-[#06C755]/40 text-sm font-medium text-[#06C755] hover:bg-[#06C755]/8"
                >
                  {t("lineOAuth.liffCta")}
                </a>
              ) : null}
              {!status.messagingConfigured ? (
                <p className="text-xs text-amber-700">{t("lineOAuth.messagingPending")}</p>
              ) : null}
            </div>
          ) : (
            <div className="space-y-3 text-sm text-neutral-600">
              <p>{t("lineOAuth.notConfigured")}</p>
              <p className="text-xs leading-relaxed text-neutral-500">{t("lineOAuth.setupHint")}</p>
            </div>
          )}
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
