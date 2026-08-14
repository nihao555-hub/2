import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Copy, MessageCircle, Sparkles } from "lucide-react";
import { CONTACT_LINE, CONTACT_WECHAT_ID } from "../config/contactInfo";
import { copyToClipboard } from "../utils/copyToClipboard";
import WeChatQrGallery from "./WeChatQrGallery";
import { cn } from "./ui/utils";

function CornerMarks() {
  return (
    <>
      <span className="absolute -left-px -top-px block size-2 border-l-2 border-t-2 border-brand-gold/70" aria-hidden />
      <span className="absolute -right-px -top-px block size-2 border-r-2 border-t-2 border-brand-gold/70" aria-hidden />
      <span className="absolute -bottom-px -left-px block size-2 border-b-2 border-l-2 border-brand-gold/70" aria-hidden />
      <span className="absolute -bottom-px -right-px block size-2 border-b-2 border-r-2 border-brand-gold/70" aria-hidden />
    </>
  );
}

function ChannelCard({
  icon: Icon,
  label,
  value,
  onCopy,
  copyLabel,
  accent = "line",
}: {
  icon: typeof MessageCircle;
  label: string;
  value: string;
  onCopy: () => void;
  copyLabel: string;
  accent?: "line" | "wechat";
}) {
  return (
    <button
      type="button"
      onClick={onCopy}
      className={cn(
        "group relative w-full overflow-hidden rounded-xl border border-black/[0.06] bg-white p-4 text-left transition-all duration-300",
        "hover:-translate-y-0.5 hover:border-brand-gold/30 hover:shadow-[0_12px_32px_-20px_rgba(193,160,103,0.35)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          accent === "line"
            ? "bg-gradient-to-br from-[#06C755]/8 via-transparent to-transparent"
            : "bg-gradient-to-br from-brand-gold/10 via-transparent to-transparent",
        )}
        aria-hidden
      />
      <div className="relative flex items-center gap-3">
        <span
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-black/[0.05]",
            accent === "line" ? "bg-[#06C755]/10 text-[#06C755]" : "bg-brand-gold/12 text-brand-gold",
          )}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold-muted">{label}</p>
          <p className="mt-0.5 truncate text-sm font-medium text-brand-navy tabular-nums">{value}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brand-gold/25 bg-brand-gold/8 px-2.5 py-1 text-[11px] font-medium text-brand-navy transition-colors group-hover:bg-brand-gold/15">
          <Copy className="h-3 w-3 text-brand-gold" aria-hidden />
          {copyLabel}
        </span>
      </div>
    </button>
  );
}

type Props = {
  className?: string;
  hideHeading?: boolean;
};

export default function ContactMethodsPanel({ className = "", hideHeading = false }: Props) {
  const { t } = useTranslation();

  return (
    <section className={className} aria-labelledby="contact-methods-heading">
      {hideHeading ? (
        <p className="mb-4 text-xs leading-relaxed text-neutral-500">{t("contact.methodsHint")}</p>
      ) : (
        <>
          <h3
            id="contact-methods-heading"
            className="mb-1 font-[Cormorant_Garamond,Georgia,serif] text-lg font-semibold text-brand-navy"
          >
            {t("contact.methodsTitle")}
          </h3>
          <p className="mb-4 text-xs leading-relaxed text-neutral-500">{t("contact.methodsHint")}</p>
        </>
      )}

      <div className="relative rounded-2xl border border-black/[0.06] bg-[#fafbfc]/80 p-4 sm:p-5">
        <CornerMarks />

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold-muted">LINE</p>
          {CONTACT_LINE.map((row) => (
            <ChannelCard
              key={row.label}
              icon={MessageCircle}
              label={row.label}
              value={row.value}
              copyLabel={t("contact.tapToCopy")}
              onCopy={() => copyToClipboard(row.copyText, t, `LINE · ${row.label}`)}
            />
          ))}
          <Link
            to="/line/connect"
            className="mt-1 inline-flex text-xs font-medium text-[#06C755] hover:underline"
          >
            {t("lineOAuth.openAddFriend")} →
          </Link>
        </div>

        <div className="mt-5 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold-muted">
            {t("contact.wechatOfficial")}
          </p>
          <ChannelCard
            icon={Sparkles}
            label={t("contact.wechatOfficial")}
            value={CONTACT_WECHAT_ID}
            copyLabel={t("contact.tapToCopy")}
            accent="wechat"
            onCopy={() => copyToClipboard(CONTACT_WECHAT_ID, t, t("contact.wechatOfficial"))}
          />
          <WeChatQrGallery variant="contact" showIdLink={false} />
        </div>

        <div className="relative mt-5 overflow-hidden rounded-xl border border-dashed border-brand-gold/35 bg-gradient-to-br from-[#faf6ef] to-white px-4 py-3.5">
          <div className="flex gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-gold/12">
              <MessageCircle className="h-4 w-4 text-brand-gold" aria-hidden />
            </span>
            <p className="text-sm leading-relaxed text-neutral-700">{t("contact.memberFormHint")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
