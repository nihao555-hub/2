import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import LineQrCode from "../components/LineQrCode";
import { useSiteSettings } from "../contexts/SiteSettingsContext";
import { buildLineAddFriendUrl } from "../../lib/line/addFriend";

type LineStatus = {
  configured?: boolean;
  slug?: string;
  name?: string;
  liffId?: string;
  oaBasicId?: string;
  addFriendUrl?: string;
  loginConfigured?: boolean;
  messagingConfigured?: boolean;
};

export default function LineConnect() {
  const { t } = useTranslation();
  const { settings } = useSiteSettings();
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

  const oaId =
    status?.oaBasicId?.trim() ||
    settings.line_id?.trim() ||
    import.meta.env.VITE_LINE_ID?.trim() ||
    "";
  const addFriendUrl = status?.addFriendUrl || buildLineAddFriendUrl(oaId);
  const startHref = `/api/line/oauth/start?tenant=${encodeURIComponent(tenant)}`;
  const qrLoginHref = `${startHref}&qr=1`;
  const liffHref = status?.liffId ? `https://liff.line.me/${status.liffId}` : "";
  const loginReady = Boolean(status?.loginConfigured);

  const scanHint = useMemo(() => t("lineOAuth.scanHint"), [t]);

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

        <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
          {status === null ? (
            <p className="text-sm text-neutral-500">{t("lineOAuth.checking")}</p>
          ) : addFriendUrl ? (
            <div className="space-y-4">
              <p className="text-center text-sm font-medium text-brand-navy">{t("lineOAuth.scanTitle")}</p>
              <LineQrCode value={addFriendUrl} label={scanHint} />
              {oaId ? (
                <p className="text-center text-xs text-neutral-500">
                  LINE ID <span className="font-mono">@{oaId.replace(/^@/, "")}</span>
                </p>
              ) : null}
              <a
                href={addFriendUrl}
                className="flex h-12 items-center justify-center rounded-xl bg-[#06C755] text-sm font-semibold text-white hover:bg-[#05b34c]"
              >
                {t("lineOAuth.openAddFriend")}
              </a>
              <p className="text-center text-xs leading-relaxed text-neutral-500">{t("lineOAuth.scanAfter")}</p>
            </div>
          ) : (
            <p className="text-sm text-neutral-600">{t("lineOAuth.noOaId")}</p>
          )}
        </div>

        {loginReady ? (
          <div className="mt-4 space-y-3 rounded-2xl border border-black/[0.06] bg-white p-5">
            <p className="text-sm font-medium text-brand-navy">{t("lineOAuth.desktopQrTitle")}</p>
            <p className="text-xs leading-relaxed text-neutral-500">{t("lineOAuth.desktopQrLead")}</p>
            <a
              href={qrLoginHref}
              className="flex h-11 items-center justify-center rounded-xl border border-[#06C755]/40 text-sm font-medium text-[#06C755] hover:bg-[#06C755]/8"
            >
              {t("lineOAuth.ctaQr")}
            </a>
            <a href={startHref} className="block text-center text-xs text-neutral-500 hover:underline">
              {t("lineOAuth.cta")}
            </a>
            {liffHref ? (
              <a href={liffHref} className="block text-center text-xs text-[#06C755] hover:underline">
                {t("lineOAuth.liffCta")}
              </a>
            ) : null}
            {!status?.messagingConfigured ? (
              <p className="text-xs text-amber-700">{t("lineOAuth.messagingPending")}</p>
            ) : null}
          </div>
        ) : addFriendUrl ? (
          <p className="mt-4 text-xs leading-relaxed text-neutral-500">{t("lineOAuth.loginOptional")}</p>
        ) : (
          <p className="mt-4 text-xs leading-relaxed text-neutral-500">{t("lineOAuth.setupHint")}</p>
        )}

        <p className="mt-6 text-sm">
          <Link to="/contact" className="text-brand-gold hover:underline">
            {t("lineOAuth.backContact")}
          </Link>
        </p>
      </section>
    </div>
  );
}
