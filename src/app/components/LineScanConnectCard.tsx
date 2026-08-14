import { useTranslation } from "react-i18next";
import { useSiteSettings } from "../contexts/SiteSettingsContext";
import { buildLineAddFriendUrl, normalizeLineBasicId } from "../../lib/line/addFriend";
import LineQrCode from "./LineQrCode";

type Props = {
  oaId?: string;
  compact?: boolean;
  className?: string;
};

export function resolveLineOaId(explicit: string | undefined, settingsLineId: string | undefined): string {
  return explicit?.trim() || settingsLineId?.trim() || import.meta.env.VITE_LINE_ID?.trim() || "";
}

/** User-facing add-friend QR + one tap. No OAuth, no channel secrets. */
export default function LineScanConnectCard({ oaId, compact = false, className = "" }: Props) {
  const { t } = useTranslation();
  const { settings } = useSiteSettings();
  const id = resolveLineOaId(oaId, settings.line_id);
  const addFriendUrl = buildLineAddFriendUrl(id);

  if (!addFriendUrl) {
    return compact ? null : (
      <p className={`text-sm text-neutral-600 ${className}`}>{t("lineOAuth.noOaId")}</p>
    );
  }

  const basicId = `@${normalizeLineBasicId(id)}`;

  return (
    <div className={className}>
      <p className={`text-center font-medium text-brand-navy ${compact ? "text-xs" : "text-sm"}`}>
        {t("lineOAuth.scanTitle")}
      </p>
      <LineQrCode
        value={addFriendUrl}
        label={compact ? "" : t("lineOAuth.scanHint")}
        size={compact ? 132 : 220}
        className="mt-2"
      />
      <p className="mt-1 text-center font-mono text-[11px] text-neutral-500">{basicId}</p>
      <a
        href={addFriendUrl}
        className={`mt-3 flex items-center justify-center rounded-xl bg-[#06C755] font-semibold text-white hover:bg-[#05b34c] ${
          compact ? "h-10 text-xs" : "h-12 text-sm"
        }`}
      >
        {t("lineOAuth.openAddFriend")}
      </a>
      {compact ? null : (
        <p className="mt-3 text-center text-xs leading-relaxed text-neutral-500">{t("lineOAuth.scanAfter")}</p>
      )}
    </div>
  );
}
