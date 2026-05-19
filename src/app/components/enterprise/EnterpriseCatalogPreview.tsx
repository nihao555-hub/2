import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { ArrowRight, Building2, Factory, MapPin, Sparkles } from "lucide-react";
import {
  CASE_CONTAINER,
  CASE_SECTION,
} from "../case-study/caseStudyLayout";
import { fadeStaggerItem, fadeStaggerParent, viewportOnce } from "../../motion/presets";
import { useEnterpriseCatalog } from "../../hooks/useEnterpriseCatalog";
import SectionDecor from "../decor/SectionDecor";
import { cn } from "../ui/utils";

const MotionLink = motion.create(Link);

function SegmentTags({ segments }: { segments: string[] }) {
  if (segments.length === 0) return <span className="text-slate-400 text-xs">—</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {segments.map((s) => (
        <span
          key={s}
          className="inline-flex items-center rounded-full border border-brand-navy/12 bg-gradient-to-b from-white to-brand-navy/[0.04] px-2.5 py-0.5 text-xs font-medium text-brand-navy"
        >
          {s}
        </span>
      ))}
    </div>
  );
}

function EnterpriseCard({
  name,
  region,
  industry,
  segments,
  summary,
}: {
  name: string;
  region: string;
  industry: string;
  segments: string[];
  summary: string;
}) {
  return (
    <article className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-[0_8px_32px_-20px_rgba(22,45,61,0.12)]">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy/[0.06] text-brand-navy">
          <Building2 className="h-5 w-5" strokeWidth={1.5} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-neutral-900 leading-snug">{name}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            {region ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 shrink-0" aria-hidden />
                {region}
              </span>
            ) : null}
            {industry ? (
              <span className="inline-flex items-center gap-1">
                <Factory className="w-3 h-3 shrink-0" aria-hidden />
                {industry}
              </span>
            ) : null}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <SegmentTags segments={segments} />
      </div>
      {summary ? <p className="mt-4 text-sm text-slate-600 leading-relaxed line-clamp-4">{summary}</p> : null}
    </article>
  );
}

export default function EnterpriseCatalogPreview() {
  const { t } = useTranslation();
  const { items, loading, catalogEnabled } = useEnterpriseCatalog();

  if (!catalogEnabled) return null;

  return (
    <section
      id="enterprise-catalog"
      className={cn(CASE_SECTION, "relative overflow-hidden border-t border-black/[0.06] bg-[#f4f6f9] scroll-mt-24")}
    >
      <SectionDecor variant="enterprises" ambientMode="dots" rasterClassName="opacity-30" />

      <motion.div
        className={cn("relative z-[1]", CASE_CONTAINER, "py-14 sm:py-16 lg:py-20")}
        variants={fadeStaggerParent}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
      >
        <motion.header variants={fadeStaggerItem} className="max-w-3xl mx-auto text-center mb-10 sm:mb-12">
          <p className="olink-eyebrow inline-flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" aria-hidden />
            {t("enterprisePage.catalogEyebrow")}
          </p>
          <h2 className="olink-section-title mt-3">{t("enterprisePage.catalogTitle")}</h2>
          <p className="olink-lead mt-4">{t("enterprisePage.catalogLead")}</p>
          {!loading && items.length > 0 ? (
            <p className="mt-3 text-xs font-medium text-brand-gold-muted tabular-nums">
              {t("enterprisePage.catalogCount", { count: items.length })}
            </p>
          ) : null}
        </motion.header>

        <motion.div
          variants={fadeStaggerItem}
          className="rounded-2xl sm:rounded-3xl border border-neutral-200/90 bg-white shadow-[0_24px_64px_-32px_rgba(22,45,61,0.14)] overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-5 sm:px-8 py-5 border-b border-neutral-100 bg-gradient-to-r from-brand-navy/[0.03] to-transparent">
            <p className="text-sm text-slate-600">{t("enterprisePage.catalogDataNote")}</p>
            <a
              href="#enterprise-form"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-brand-navy text-white px-6 text-sm font-semibold hover:bg-brand-navy-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
            >
              {t("enterprisePage.catalogCta")}
              <ArrowRight className="w-4 h-4" aria-hidden />
            </a>
          </div>

          {loading ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto h-8 w-8 rounded-full border-2 border-brand-gold border-t-transparent animate-spin" />
              <p className="mt-4 text-sm text-slate-500">{t("enterprisePage.catalogLoading")}</p>
            </div>
          ) : items.length === 0 ? (
            <div className="px-6 py-14 sm:py-16 text-center max-w-md mx-auto">
              <Building2 className="w-10 h-10 text-brand-gold/60 mx-auto mb-4" aria-hidden />
              <p className="text-sm text-slate-600 leading-relaxed">{t("enterprisePage.catalogEmpty")}</p>
              <a
                href="#enterprise-form"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-navy hover:text-brand-gold transition-colors"
              >
                {t("enterprisePage.catalogCta")}
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <>
              <div className="lg:hidden p-4 sm:p-5 grid gap-4">
                {items.map((e) => (
                  <EnterpriseCard key={e.id ?? e.name} {...e} />
                ))}
              </div>

              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="bg-[#f6f7f9] text-slate-600 text-xs uppercase tracking-wider border-b border-neutral-200/80">
                      <th className="px-8 py-4 font-semibold w-[22%]">{t("enterprisePage.thName")}</th>
                      <th className="px-6 py-4 font-semibold w-[14%]">{t("enterprisePage.thRegion")}</th>
                      <th className="px-6 py-4 font-semibold w-[12%]">{t("enterprisePage.thIndustry")}</th>
                      <th className="px-6 py-4 font-semibold w-[18%]">{t("enterprisePage.thSegments")}</th>
                      <th className="px-8 py-4 font-semibold">{t("enterprisePage.thSummary")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {items.map((e) => (
                      <tr key={e.id ?? e.name} className="group hover:bg-slate-50/90 transition-colors">
                        <td className="px-8 py-5 font-semibold text-neutral-900">
                          <span className="inline-flex items-center gap-2.5">
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-navy/[0.06] text-brand-navy group-hover:bg-brand-gold/15 transition-colors">
                              <Building2 className="w-4 h-4" aria-hidden />
                            </span>
                            {e.name}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-slate-600">
                          {e.region ? (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              {e.region}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-6 py-5 text-slate-700">{e.industry || "—"}</td>
                        <td className="px-6 py-5">
                          <SegmentTags segments={e.segments} />
                        </td>
                        <td className="px-8 py-5 text-slate-600 leading-relaxed max-w-xl">{e.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <div className="px-5 sm:px-8 py-4 bg-brand-navy text-center text-sm text-white/90 border-t border-white/10">
            {t("enterprisePage.catalogFooterLead")}
            <Link
              to="/cases"
              className="font-semibold text-brand-gold underline underline-offset-4 hover:text-white ml-1"
            >
              {t("enterprisePage.catalogFooterLink")}
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
