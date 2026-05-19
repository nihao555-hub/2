import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { motion } from "motion/react";
import { ArrowRight, Building2, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import PageEditorialHero from "../components/layout/PageEditorialHero";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../components/ui/form";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  CASE_CONTAINER,
  CASE_EYEBROW,
  CASE_LEAD,
  CASE_PAGE_BG,
  CASE_SECTION,
  CASE_SERIF,
} from "../components/case-study/caseStudyLayout";
import { cn } from "../components/ui/utils";
import { viewportOnce } from "../motion/presets";
import EnterpriseCatalogPreview from "../components/enterprise/EnterpriseCatalogPreview";
import { isEnterpriseStorageEnabled, submitEnterpriseEntry } from "../../lib/enterprises";

type FormData = {
  companyName: string;
  contactName: string;
  phone: string;
  businessIntro: string;
  address: string;
  resourceNeeds: string;
};

const fieldClass = "h-11 sm:h-12 text-base bg-[#f8f9fb] border-black/10 focus-visible:bg-white";

const requiredRule = (message: string) => ({
  required: message,
  validate: (v: string) => v.trim().length >= 1 || message,
});

export default function EnterpriseLibrary() {
  const { t } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const storageOn = isEnterpriseStorageEnabled();

  const form = useForm<FormData>({
    defaultValues: {
      companyName: "",
      contactName: "",
      phone: "",
      businessIntro: "",
      address: "",
      resourceNeeds: "",
    },
  });

  useEffect(() => {
    document.title = `${t("enterprisePage.title")} · ${t("meta.siteTitle")}`;
  }, [t]);

  const onSubmit = async (data: FormData) => {
    if (!storageOn) {
      toast.error(t("enterprisePage.storageOff"));
      return;
    }
    const result = await submitEnterpriseEntry({
      companyName: data.companyName,
      contactName: data.contactName,
      phone: data.phone,
      businessIntro: data.businessIntro,
      address: data.address,
      resourceNeeds: data.resourceNeeds,
    });
    if (!result.ok) {
      toast.error(t("enterprisePage.submitErr"));
      return;
    }
    setSubmitted(true);
    toast.success(t("enterprisePage.submitOk"));
    form.reset();
  };

  const req = t("enterprisePage.errRequired");

  return (
    <div className={`pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen ${CASE_PAGE_BG} text-neutral-900`}>
      <PageEditorialHero
        decor="enterprises"
        eyebrow={t("enterprisePage.eyebrow")}
        title={t("enterprisePage.title")}
        lead={t("enterprisePage.intro")}
        actions={[
          {
            kind: "anchor",
            href: "#enterprise-form",
            label: t("enterprisePage.formTitle"),
            icon: <ArrowRight className="w-4 h-4" aria-hidden />,
            primary: true,
          },
          {
            kind: "link",
            to: "/contact",
            label: t("nav.member"),
            primary: false,
          },
        ]}
      />

      <EnterpriseCatalogPreview />

      <section
        id="enterprise-form"
        className={cn(
          CASE_SECTION,
          "scroll-mt-[calc(5rem+env(safe-area-inset-top,0px)+1rem)]",
          "relative border-t border-black/[0.06] bg-white",
        )}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-brand-gold/8 to-transparent"
          aria-hidden
        />

        <motion.div
          className={`relative ${CASE_CONTAINER}`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
        >
          <header className="max-w-3xl mx-auto text-center mb-8 sm:mb-10">
            <p className={CASE_EYEBROW}>{t("enterprisePage.formTitle")}</p>
            <h2 className={`mt-3 ${CASE_SERIF} text-3xl sm:text-4xl font-bold text-brand-navy leading-tight`}>
              {t("enterprisePage.formSectionTitle")}
            </h2>
            <p className={`mt-3 ${CASE_LEAD}`}>{t("enterprisePage.formSectionLead")}</p>
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand-navy/5 border border-brand-navy/10 px-4 py-1.5 text-sm font-medium text-brand-navy">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" aria-hidden />
              {t("enterprisePage.formHint")}
            </p>
          </header>

          <Card
            className={cn(
              "mx-auto max-w-4xl overflow-hidden rounded-3xl",
              "border-2 border-brand-gold/35",
              "shadow-[0_24px_64px_-24px_rgba(28,38,64,0.35),0_0_0_1px_rgba(28,38,64,0.04)]",
              "ring-4 ring-brand-gold/10",
            )}
          >
            <div className="relative bg-gradient-to-br from-brand-navy via-[#243352] to-[#1a4080] px-6 sm:px-10 py-7 sm:py-8">
              <div className="absolute inset-y-0 left-0 w-1.5 bg-brand-gold" aria-hidden />
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-brand-gold ring-1 ring-white/20">
                  <Building2 className="h-7 w-7" strokeWidth={1.5} aria-hidden />
                </span>
                <div className="text-left">
                  <h3 className={`${CASE_SERIF} text-2xl sm:text-[1.75rem] font-bold text-white leading-snug`}>
                    {t("enterprisePage.formTitle")}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
                    {t("enterprisePage.formLead")}
                  </p>
                </div>
              </div>
            </div>

            {submitted ? (
              <CardContent className="py-14 sm:py-16 text-center px-6">
                <CheckCircle2 className="w-16 h-16 text-brand-gold mx-auto mb-5" aria-hidden />
                <h2 className={`${CASE_SERIF} text-2xl sm:text-3xl font-bold text-brand-navy mb-2`}>
                  {t("enterprisePage.successTitle")}
                </h2>
                <p className="text-neutral-600 text-base leading-relaxed max-w-md mx-auto">
                  {t("enterprisePage.successBody")}
                </p>
                <Button type="button" variant="brandOutline" size="pill" className="mt-8" onClick={() => setSubmitted(false)}>
                  {t("enterprisePage.submitAnother")}
                </Button>
              </CardContent>
            ) : (
              <CardContent className="p-6 sm:p-8 lg:p-10 bg-[#fafbfc]">
                {!storageOn ? (
                  <p className="text-amber-900 bg-amber-50 border-2 border-amber-200 rounded-xl px-5 py-4 text-sm font-medium">
                    {t("enterprisePage.storageOff")}
                  </p>
                ) : (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                        <FormField
                          control={form.control}
                          name="companyName"
                          rules={requiredRule(req)}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold text-brand-navy">
                                {t("enterprisePage.labelCompany")} <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input {...field} className={fieldClass} autoComplete="organization" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="contactName"
                          rules={requiredRule(req)}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold text-brand-navy">
                                {t("enterprisePage.labelContact")} <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input {...field} className={fieldClass} autoComplete="name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="phone"
                          rules={requiredRule(req)}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold text-brand-navy">
                                {t("enterprisePage.labelPhone")} <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input {...field} type="tel" className={fieldClass} autoComplete="tel" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="address"
                          rules={requiredRule(req)}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-sm font-semibold text-brand-navy">
                                {t("enterprisePage.labelAddress")} <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input {...field} className={fieldClass} autoComplete="street-address" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="businessIntro"
                        rules={requiredRule(req)}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-brand-navy">
                              {t("enterprisePage.labelBusiness")} <span className="text-destructive">*</span>
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                {...field}
                                rows={4}
                                className={cn(fieldClass, "min-h-[120px] py-3")}
                                placeholder={t("enterprisePage.phBusiness")}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="resourceNeeds"
                        rules={requiredRule(req)}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-semibold text-brand-navy">
                              {t("enterprisePage.labelNeeds")} <span className="text-destructive">*</span>
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                {...field}
                                rows={4}
                                className={cn(fieldClass, "min-h-[120px] py-3")}
                                placeholder={t("enterprisePage.phNeeds")}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="rounded-2xl border border-brand-navy/10 bg-white px-5 sm:px-6 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-[0_4px_20px_-8px_rgba(28,38,64,0.12)]">
                        <p className="text-sm text-neutral-600 leading-relaxed sm:max-w-md">
                          {t("enterprisePage.formLead")}
                        </p>
                        <Button
                          type="submit"
                          variant="brand"
                          size="pill"
                          disabled={form.formState.isSubmitting}
                          className="w-full sm:w-auto sm:min-w-[200px] text-base"
                        >
                          {form.formState.isSubmitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
                          ) : null}
                          {form.formState.isSubmitting
                            ? t("enterprisePage.submitting")
                            : t("enterprisePage.submit")}
                        </Button>
                      </div>
                    </form>
                  </Form>
                )}
              </CardContent>
            )}
          </Card>
        </motion.div>
      </section>
    </div>
  );
}
