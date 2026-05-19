import { useTranslation } from "react-i18next";
import { tArray } from "../../../i18n/safeT";
import PageEditorialHero from "../layout/PageEditorialHero";

const ANCHORS = ["contact-journey", "member-form", "member-benefits"] as const;

export default function ContactStoryHero() {
  const { t } = useTranslation();
  const steps = tArray<string>(t, "contact.steps");

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <PageEditorialHero
      decor="contact"
      eyebrow={t("contact.pageEyebrow")}
      title={t("contact.title")}
      lead={
        <>
          <p className="font-semibold text-brand-navy">{t("contact.pageSubtitle")}</p>
          <p className="mt-3 text-neutral-600">{t("contact.pageStory")}</p>
        </>
      }
      actions={[
        {
          kind: "button",
          onClick: () => scrollTo("member-form"),
          label: t("contact.workflow.ctaButton"),
          primary: true,
        },
        {
          kind: "anchor",
          href: "#member-benefits",
          label: t("contact.benefitsChapter"),
          primary: false,
        },
      ]}
    >
      <nav
        aria-label={t("contact.stepsNavLabel")}
        className="grid grid-cols-1 sm:grid-cols-3 rounded-2xl border border-black/[0.06] bg-white overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-black/[0.06] shadow-[0_1px_2px_rgba(28,38,64,0.04)]"
      >
        {steps.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => scrollTo(ANCHORS[i] ?? "member-form")}
            className="group flex items-center gap-3.5 px-5 py-4 sm:py-5 text-left transition-colors hover:bg-[#f6f7f9] focus-visible:outline-none focus-visible:bg-[#f6f7f9] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold/60"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-navy/15 bg-brand-navy text-xs font-semibold text-white tabular-nums transition-colors group-hover:border-brand-gold group-hover:bg-brand-gold">
              {i + 1}
            </span>
            <span className="text-sm font-medium text-brand-navy leading-snug pr-2">{label}</span>
          </button>
        ))}
      </nav>
    </PageEditorialHero>
  );
}
