import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";

type LiffState =
  | { kind: "loading" }
  | { kind: "ready"; displayName: string; friend: boolean }
  | { kind: "error"; message: string };

export default function LineLiff() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const tenant = params.get("tenant") || "platform";
  const [state, setState] = useState<LiffState>({ kind: "loading" });

  useEffect(() => {
    document.title = `${t("lineOAuth.liffTitle")} · ${t("meta.siteTitle")}`;
  }, [t]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const statusRes = await fetch(`/api/line/session?tenant=${encodeURIComponent(tenant)}`);
        const status = (await statusRes.json()) as { liffId?: string };
        const liffId = status.liffId || import.meta.env.VITE_LINE_LIFF_ID || "";
        if (!liffId) {
          if (!cancelled) setState({ kind: "error", message: t("lineOAuth.liffMissing") });
          return;
        }
        const liff = (await import("@line/liff")).default;
        await liff.init({ liffId, withLoginOnExternalBrowser: true });
        if (!liff.isLoggedIn()) {
          liff.login({ redirectUri: window.location.href });
          return;
        }
        const profile = await liff.getProfile();
        let friend = false;
        try {
          const friendship = await liff.getFriendship();
          friend = Boolean(friendship.friendFlag);
        } catch {
          friend = false;
        }
        const sessionRes = await fetch("/api/line/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tenant,
            idToken: liff.getIDToken(),
            accessToken: liff.getAccessToken(),
          }),
        });
        if (!sessionRes.ok) {
          const err = (await sessionRes.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error || "liff_session_failed");
        }
        if (!cancelled) {
          setState({ kind: "ready", displayName: profile.displayName, friend });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "liff_failed";
        if (!cancelled) setState({ kind: "error", message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t, tenant]);

  return (
    <div className="min-h-screen bg-[#f7f6f3] px-4 py-10">
      <div className="mx-auto max-w-md rounded-2xl border border-black/[0.06] bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#06C755]">LINE LIFF</p>
        <h1 className="mt-2 text-xl font-semibold text-brand-navy">{t("lineOAuth.liffTitle")}</h1>
        {state.kind === "loading" ? <p className="mt-4 text-sm text-neutral-500">{t("lineOAuth.checking")}</p> : null}
        {state.kind === "ready" ? (
          <div className="mt-4 space-y-2 text-sm text-neutral-700">
            <p>{t("lineOAuth.hello", { name: state.displayName })}</p>
            <p>{state.friend ? t("lineOAuth.friendYes") : t("lineOAuth.friendNo")}</p>
          </div>
        ) : null}
        {state.kind === "error" ? (
          <div className="mt-4 space-y-3 text-sm">
            <p className="text-red-700">{state.message}</p>
            <Link to={`/line/connect?tenant=${encodeURIComponent(tenant)}`} className="text-[#06C755] underline">
              {t("lineOAuth.cta")}
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
