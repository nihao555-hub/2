import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Box, Button, FormField, Input, InputArea } from "@wix/design-system";
import { BRAND_IMAGES } from "../assets/brandImages";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { toast } from "sonner";
import { CheckCircle2, MapPin, Mail, Phone } from "lucide-react";
import SupportChannelButtons from "../components/SupportChannelButtons";
import BrandLogo from "../components/BrandLogo";
import { useSupportChannels } from "../hooks/useSupportChannels";
import { submitContactLead, isLeadStorageEnabled } from "../../lib/leads";

const BUSINESS_SEGMENT_IDS = ["infant", "growing", "mature", "undecided"] as const;
type BusinessSegmentId = (typeof BUSINESS_SEGMENT_IDS)[number];

type ContactFormData = {
  fullName: string;
  phone: string;
  businessSegment: BusinessSegmentId | "";
  industry: string;
  businessAreas: string;
  difficulties: string;
};

function AsideHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="font-[Cormorant_Garamond,Georgia,serif] text-lg font-semibold tracking-wide text-brand-navy">
      {children}
    </h3>
  );
}

function FieldHint({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs leading-snug text-neutral-600 rounded-[10px] bg-sky-50/90 border border-sky-100/90 px-3 py-2">{children}</p>
  );
}

const nativeSelectClass =
  "w-full min-h-[44px] rounded-[10px] border border-[#c9cdd4] bg-white px-3 py-2 text-[15px] text-neutral-900 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow] hover:border-neutral-400 focus:border-brand-gold focus:shadow-[0_0_0_3px_rgba(193,160,103,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2";

export default function ContactStatic() {
  const { t } = useTranslation();
  const { hasChannels } = useSupportChannels();
  const [searchParams] = useSearchParams();
  const stageFromUrl = searchParams.get("stage");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = `${t("contact.title")} · ${t("meta.siteTitle")}`;
  }, [t]);

  const hintStage = useMemo(() => {
    if (stageFromUrl === "infant" || stageFromUrl === "growing" || stageFromUrl === "mature") {
      return t(`contact.hint.${stageFromUrl}`);
    }
    return null;
  }, [stageFromUrl, t]);

  const requiredTrimmed = useMemo(
    () => ({
      required: t("contact.validation.required"),
      validate: (v: string) => v.trim().length >= 2 || t("contact.validation.minChars"),
    }),
    [t],
  );

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    defaultValues: {
      fullName: "",
      phone: "",
      businessSegment: "",
      industry: "",
      businessAreas: "",
      difficulties: "",
    },
  });

  useEffect(() => {
    if (stageFromUrl === "infant" || stageFromUrl === "growing" || stageFromUrl === "mature") {
      setValue("businessSegment", stageFromUrl);
    }
  }, [stageFromUrl, setValue]);

  const onSubmit = async (data: ContactFormData) => {
    try {
      if (isLeadStorageEnabled()) {
        const result = await submitContactLead({
          fullName: data.fullName,
          phone: data.phone,
          businessSegment: data.businessSegment,
          industry: data.industry,
          businessAreas: data.businessAreas,
          difficulties: data.difficulties,
        });
        if (!result.ok) throw new Error(result.error ?? "submit_failed");
      } else {
        const endpoint = import.meta.env.VITE_CONTACT_FORM_ENDPOINT?.trim();
        if (endpoint) {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(data),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        }
      }
      setSubmitted(true);
      toast.success(t("contact.toastOk"));
      window.setTimeout(() => {
        document.getElementById("direct-contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch {
      toast.error(t("contact.toastErr"));
    }
  };

  return (
    <div
      style={{ fontFamily: "'Source Sans 3', system-ui, sans-serif" }}
      className="pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen bg-gradient-to-b from-[#eceae6] via-[#e8e6e2] to-[#e3e1dc] text-neutral-800 pb-28 md:pb-16"
    >
      <div className="max-w-[88rem] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 xl:gap-12 items-start">
          <aside className="lg:w-[min(100%,280px)] xl:w-[min(100%,300px)] shrink-0 space-y-5">
            <div className="rounded-2xl border border-white/70 bg-white/85 backdrop-blur-sm px-6 py-6 shadow-[0_12px_40px_-12px_rgba(22,45,61,0.12)]">
              <BrandLogo className="mb-4 h-14 sm:h-16 w-auto max-w-[220px]" />
              <h2 className="font-[Cormorant_Garamond,Georgia,serif] text-[clamp(2rem,5vw,2.85rem)] font-semibold text-brand-navy tracking-tight leading-[1.15] mb-4">
                {t("contact.title")}
              </h2>
              <p className="text-[15px] text-neutral-600 leading-relaxed">{t("contact.sidebarLead")}</p>
              {hintStage ? (
                <p className="mt-5 text-sm text-[#5c4a32] bg-amber-50/90 border border-amber-100 rounded-xl px-4 py-3 leading-relaxed shadow-sm">
                  <span className="font-semibold text-[#6b5b45]">{t("contact.hintLabel")}</span>
                  {hintStage}
                </p>
              ) : null}
            </div>
            <div className="aspect-[4/3] w-full max-w-sm rounded-2xl overflow-hidden border border-neutral-200/90 shadow-[0_18px_44px_-14px_rgba(28,38,64,0.18)] hidden sm:block ring-1 ring-black/[0.03]">
              <ImageWithFallback
                src={BRAND_IMAGES.office.primary}
                fallbackSrc={BRAND_IMAGES.office.fallback}
                alt={t("contact.officeAlt")}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-4 text-[14px] text-neutral-600 rounded-2xl border border-white/70 bg-white/85 backdrop-blur-sm px-5 py-5 shadow-[0_12px_40px_-12px_rgba(22,45,61,0.1)]">
              <AsideHeading>{t("contact.asideVisit")}</AsideHeading>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-gold-muted shrink-0 mt-0.5" aria-hidden />
                <span className="leading-relaxed">{t("contact.addrLine")}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-brand-gold-muted shrink-0" aria-hidden />
                <a href="mailto:info@o-link.com" className="text-brand-navy hover:text-brand-gold-muted underline-offset-2 hover:underline font-medium rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2">
                  info@o-link.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-brand-gold-muted shrink-0" aria-hidden />
                <a href="tel:4001234567" className="text-brand-navy hover:text-brand-gold-muted underline-offset-2 hover:underline font-medium rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2">
                  400-123-4567
                </a>
              </div>
              <div id="direct-contact" className="pt-3 border-t border-neutral-200/80 scroll-mt-28">
                <SupportChannelButtons layout="stack" />
              </div>
            </div>
          </aside>

          <div className="flex-1 w-full min-w-0 lg:min-w-[min(100%,52rem)]">
            <div className="rounded-[22px] p-[3px] bg-gradient-to-br from-brand-navy/18 via-brand-gold/22 to-brand-navy/10 shadow-[0_28px_80px_-36px_rgba(28,38,64,0.42)]">
              {submitted ? (
                <div className="w-full rounded-[19px] border border-neutral-200/95 bg-white shadow-[0_24px_64px_-24px_rgba(22,45,61,0.18)] overflow-hidden ring-1 ring-brand-navy/[0.12] px-6 sm:px-10 py-10 sm:py-12 text-center">
                  <CheckCircle2 className="w-14 h-14 text-brand-gold mx-auto mb-4" aria-hidden />
                  <h3 className="font-[Cormorant_Garamond,Georgia,serif] text-2xl font-semibold text-brand-navy mb-2">
                    {t("contact.successTitle")}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed max-w-md mx-auto">{t("contact.successBody")}</p>
                  {hasChannels ? (
                    <p className="text-sm text-brand-navy font-medium mt-6">{t("contact.successSidebarHint")}</p>
                  ) : null}
                </div>
              ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                aria-label={t("contact.title")}
                className="w-full rounded-[19px] border border-neutral-200/95 bg-white shadow-[0_24px_64px_-24px_rgba(22,45,61,0.18),0_1px_0_rgba(255,255,255,0.9)_inset] overflow-hidden ring-1 ring-brand-navy/[0.12]"
              >
              <div className="relative px-6 sm:px-10 lg:px-11 pt-8 pb-7 border-b border-neutral-200/90 bg-gradient-to-br from-white via-neutral-50/90 to-[#f5f2ec]">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-gold" aria-hidden />
                <p className="text-xs font-semibold tracking-[0.22em] uppercase text-brand-gold-muted pl-1">{t("contact.formEyebrow")}</p>
                <p className="font-[Cormorant_Garamond,Georgia,serif] text-2xl sm:text-[1.75rem] font-semibold text-brand-navy mt-2 leading-snug pl-1">
                  {t("contact.formHeadline")}
                </p>
                <p className="text-sm text-neutral-600 mt-3 leading-relaxed max-w-4xl pl-1">{t("contact.formIntro")}</p>
              </div>

              <div className="px-5 sm:px-8 lg:px-10 py-8 space-y-6 bg-neutral-50/50">
                <Box direction="vertical" gap="SP4" padding="SP6" className="rounded-xl border border-neutral-200/90 bg-white shadow-[0_1px_3px_rgba(22,45,61,0.05)]">
                  <p className="text-sm font-semibold text-neutral-800 pb-2 border-b border-neutral-100">{t("contact.sectionBasics")}</p>
                  <div className="grid grid-cols-12 gap-x-4 sm:gap-x-5 gap-y-4">
                    <div className="col-span-12 md:col-span-8">
                      <Controller
                        name="fullName"
                        control={control}
                        rules={{ required: t("contact.errRequired"), validate: (v) => v.trim().length >= 2 || t("contact.validation.minChars") }}
                        render={({ field, fieldState }) => (
                          <FormField
                            id="fullName"
                            label={t("contact.labelFullName")}
                            labelSize="small"
                            required
                            status={fieldState.error ? "error" : undefined}
                            statusMessage={fieldState.error?.message}
                          >
                            <Input
                              {...field}
                              id="fullName"
                              value={field.value ?? ""}
                              placeholder={t("contact.phFullName")}
                              size="medium"
                              border="round"
                              autocomplete="name"
                            />
                          </FormField>
                        )}
                      />
                    </div>
                    <div className="col-span-12 md:col-span-4">
                      <Controller
                        name="phone"
                        control={control}
                        rules={{
                          required: t("contact.errRequired"),
                          pattern: { value: /^[\d\s\-+]{8,20}$/, message: t("contact.errPhonePattern") },
                        }}
                        render={({ field, fieldState }) => (
                          <FormField
                            id="phone"
                            label={t("contact.labelPhone")}
                            labelSize="small"
                            required
                            status={fieldState.error ? "error" : undefined}
                            statusMessage={fieldState.error?.message}
                          >
                            <Input
                              {...field}
                              id="phone"
                              value={field.value ?? ""}
                              placeholder={t("contact.phPhone")}
                              size="medium"
                              border="round"
                              type="tel"
                              inputmode="tel"
                              autocomplete="tel"
                            />
                          </FormField>
                        )}
                      />
                    </div>
                    <div className="col-span-12">
                      <Controller
                        name="businessSegment"
                        control={control}
                        rules={{ required: t("contact.errRequired") }}
                        render={({ field, fieldState }) => (
                          <FormField
                            id="businessSegment"
                            label={t("contact.labelSegmentStage", { defaultValue: t("contact.labelBusinessSegment") })}
                            labelSize="small"
                            required
                            status={fieldState.error ? "error" : undefined}
                            statusMessage={fieldState.error?.message}
                          >
                            <select {...field} id="businessSegment" className={nativeSelectClass}>
                              <option value="" disabled>
                                {t("contact.segmentPlaceholder")}
                              </option>
                              {BUSINESS_SEGMENT_IDS.map((id) => (
                                <option key={id} value={id}>
                                  {id === "undecided"
                                    ? t("contact.segmentUndecided")
                                    : `${t(`services.${id}.title`)} · ${t(`services.${id}.subtitle`)}`}
                                </option>
                              ))}
                            </select>
                          </FormField>
                        )}
                      />
                    </div>
                  </div>
                </Box>

                <Box direction="vertical" gap="SP4" padding="SP6" className="rounded-xl border border-neutral-200/90 bg-white shadow-[0_1px_3px_rgba(22,45,61,0.05)]">
                  <p className="text-sm font-semibold text-neutral-800 pb-2 border-b border-neutral-100">{t("contact.sectionSupplement")}</p>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-4 items-start">
                    <div className="min-w-0 space-y-2">
                      <Controller
                        name="industry"
                        control={control}
                        rules={requiredTrimmed}
                        render={({ field, fieldState }) => (
                          <FormField
                            id="industry"
                            label={t("contact.labelIndustry")}
                            labelSize="small"
                            required
                            status={fieldState.error ? "error" : undefined}
                            statusMessage={fieldState.error?.message}
                          >
                            <InputArea
                              id="industry"
                              name={field.name}
                              value={field.value ?? ""}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              placeholder={t("contact.phIndustry")}
                              rows={3}
                              size="medium"
                              resizable
                              maxHeight="140px"
                            />
                          </FormField>
                        )}
                      />
                    </div>
                    <div className="min-w-0 space-y-2">
                      <Controller
                        name="businessAreas"
                        control={control}
                        rules={requiredTrimmed}
                        render={({ field, fieldState }) => (
                          <FormField
                            id="businessAreas"
                            label={t("contact.labelBizAreas")}
                            labelSize="small"
                            required
                            status={fieldState.error ? "error" : undefined}
                            statusMessage={fieldState.error?.message}
                          >
                            <FieldHint>{t("contact.bizHowTo")}</FieldHint>
                            <InputArea
                              id="businessAreas"
                              name={field.name}
                              value={field.value ?? ""}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              placeholder={t("contact.phBiz")}
                              rows={3}
                              size="medium"
                              resizable
                              maxHeight="160px"
                            />
                          </FormField>
                        )}
                      />
                    </div>
                    <div className="min-w-0 space-y-2">
                      <Controller
                        name="difficulties"
                        control={control}
                        rules={requiredTrimmed}
                        render={({ field, fieldState }) => (
                          <FormField
                            id="difficulties"
                            label={t("contact.labelChallenges")}
                            labelSize="small"
                            required
                            status={fieldState.error ? "error" : undefined}
                            statusMessage={fieldState.error?.message}
                          >
                            <FieldHint>{t("contact.diffHowTo")}</FieldHint>
                            <InputArea
                              id="difficulties"
                              name={field.name}
                              value={field.value ?? ""}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              placeholder={t("contact.phDiff")}
                              rows={3}
                              size="medium"
                              resizable
                              maxHeight="160px"
                            />
                          </FormField>
                        )}
                      />
                    </div>
                  </div>
                </Box>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 px-1">
                  <p className="text-sm text-neutral-500 leading-relaxed max-w-2xl">{t("contact.submitNote")}</p>
                  <div className="w-full sm:w-auto flex justify-stretch sm:justify-end">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      skin="standard"
                      priority="primary"
                      size="medium"
                      fullWidth
                      className="w-full sm:w-auto sm:min-w-[220px]"
                    >
                      {isSubmitting ? t("contact.submitting") : t("contact.submit")}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
