import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Loader2 } from "lucide-react";
import SiteContactDetails from "../components/site/SiteContactDetails";
import { toast } from "sonner";
import ContactMethodsPanel from "../components/ContactMethodsPanel";
import ContactWorkflowSection from "../components/ContactWorkflowSection";
import ContactStoryHero from "../components/contact/ContactStoryHero";
import ContactSectionHeader from "../components/contact/ContactSectionHeader";
import MemberBenefitsSection from "../components/MemberBenefitsSection";
import { Button } from "../components/ui/button";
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
import { submitContactLead, isLeadStorageEnabled } from "../../lib/leads";
import { fadeStaggerItem, fadeStaggerParent, viewportOnce } from "../motion/presets";
import { cn } from "../components/ui/utils";
import {
  CONTACT_CARD,
  CONTACT_CONTAINER,
  CONTACT_DISPLAY,
  CONTACT_EYEBROW,
  CONTACT_HAIRLINE,
  CONTACT_PAGE_BG,
  CONTACT_SECTION,
  CONTACT_SURFACE,
} from "../components/contact/contactLayout";

function scrollToMemberForm() {
  document.getElementById("member-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

type MemberFormData = {
  contactName: string;
  contactPhone: string;
  companyName: string;
  industry: string;
  businessSegment: string;
  difficulties: string;
};

const fieldClass =
  "h-11 sm:h-12 text-base bg-[#f8f9fb] border-black/10 focus-visible:bg-white rounded-lg";

const requiredRule = (message: string) => ({
  required: message,
  validate: (v: string) => v.trim().length >= 1 || message,
});

export default function Contact() {
  const { t } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    document.title = `${t("contact.title")} · ${t("meta.siteTitle")}`;
  }, [t]);

  const form = useForm<MemberFormData>({
    defaultValues: {
      contactName: "",
      contactPhone: "",
      companyName: "",
      industry: "",
      businessSegment: "",
      difficulties: "",
    },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async (data: MemberFormData) => {
    try {
      const payload = {
        fullName: data.contactName.trim(),
        phone: data.contactPhone.trim(),
        companyName: data.companyName.trim(),
        businessSegment: data.businessSegment.trim(),
        industry: data.industry.trim(),
        difficulties: data.difficulties.trim(),
      };
      if (isLeadStorageEnabled()) {
        const result = await submitContactLead(payload);
        if (!result.ok) throw new Error(result.error ?? "submit_failed");
      } else {
        const endpoint = import.meta.env.VITE_CONTACT_FORM_ENDPOINT?.trim();
        if (endpoint) {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        }
      }
      setSubmitted(true);
      toast.success(t("contact.toastOk"));
    } catch {
      toast.error(t("contact.toastErr"));
    }
  };

  return (
    <motion.div
      style={{ fontFamily: "'Source Sans 3', system-ui, sans-serif" }}
      className={`pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen ${CONTACT_PAGE_BG} text-neutral-800 pb-28 md:pb-16`}
      variants={reduceMotion ? undefined : fadeStaggerParent}
      initial={reduceMotion ? false : "hidden"}
      animate={reduceMotion ? undefined : "visible"}
    >
      <ContactStoryHero />
      <ContactWorkflowSection onScrollToForm={scrollToMemberForm} />

      <motion.section
        id="member-form"
        className={`scroll-mt-[calc(5rem+env(safe-area-inset-top,0px)+1rem)] ${CONTACT_SECTION} ${CONTACT_SURFACE}`}
        variants={reduceMotion ? undefined : fadeStaggerItem}
      >
        <motion.div className={CONTACT_CONTAINER}>
          <ContactSectionHeader
            step={t("contact.applyChapter")}
            title={t("contact.applySectionTitle")}
            lead={t("contact.formSectionLead")}
            align="center"
            className="mb-10 sm:mb-12"
          />

          <motion.div
            className={`${CONTACT_CARD} overflow-hidden`}
            variants={reduceMotion ? undefined : fadeStaggerParent}
            initial={reduceMotion ? false : "hidden"}
            whileInView={reduceMotion ? undefined : "visible"}
            viewport={viewportOnce}
          >
            <motion.div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[32rem] items-stretch">
              <aside
                className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r ${CONTACT_HAIRLINE} bg-[#fafbfc] p-6 sm:p-8 lg:p-9 flex flex-col gap-8`}
              >
                <div>
                  <h3 className={`${CONTACT_DISPLAY} text-xl font-semibold text-brand-navy`}>
                    {t("contact.sidebarStoryTitle")}
                  </h3>
                  <p className="mt-2 text-sm text-neutral-600 leading-[1.65]">{t("contact.sidebarStoryLead")}</p>
                </div>
                <ContactMethodsPanel hideHeading className="flex-1" />
                <SiteContactDetails variant="sidebar" addressOnly className="pt-6 border-t border-black/[0.06]" />
              </aside>

              <motion.div className="lg:col-span-8 flex flex-col">
                {submitted ? (
                  <motion.div className="flex flex-col items-center justify-center flex-1 min-h-[20rem] p-8 sm:p-12 text-center">
                    <CheckCircle2 className="w-14 h-14 text-brand-gold mb-4" aria-hidden />
                    <h2 className={`${CONTACT_DISPLAY} text-2xl font-semibold text-brand-navy`}>
                      {t("contact.successTitle")}
                    </h2>
                    <p className="mt-3 text-sm text-neutral-600 leading-[1.65] max-w-md">{t("contact.successBody")}</p>
                  </motion.div>
                ) : (
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      aria-label={t("contact.memberFormTitle")}
                      className="h-full flex flex-col"
                    >
                      <div className={`px-6 sm:px-8 lg:px-10 pt-8 pb-6 border-b ${CONTACT_HAIRLINE} text-center lg:text-left`}>
                        <p className={CONTACT_EYEBROW}>{t("contact.memberFormEyebrow")}</p>
                        <h2 className={`mt-2 ${CONTACT_DISPLAY} text-2xl sm:text-[1.75rem] font-semibold text-brand-navy`}>
                          {t("contact.memberFormTitle")}
                        </h2>
                        <p className="mt-2 text-sm text-neutral-600 leading-[1.65] max-w-prose mx-auto lg:mx-0">
                          {t("contact.memberFormIntro")}
                        </p>
                      </div>

                      <div className="flex-1 px-5 sm:px-8 lg:px-10 py-7 sm:py-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-5 max-w-3xl mx-auto lg:mx-0 lg:max-w-none w-full">
                          <FormField
                            control={form.control}
                            name="contactName"
                            rules={{
                              ...requiredRule(t("contact.errRequired")),
                              validate: (v) => v.trim().length >= 2 || t("contact.validation.minChars"),
                            }}
                            render={({ field }) => (
                              <FormItem className="md:col-span-1">
                                <FormLabel className="text-sm font-semibold text-brand-navy">
                                  {t("contact.labelContactName")} <span className="text-destructive">*</span>
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    className={fieldClass}
                                    placeholder={t("contact.phContactName")}
                                    autoComplete="name"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="contactPhone"
                            rules={{
                              ...requiredRule(t("contact.errRequired")),
                              validate: (v) => v.trim().length >= 6 || t("contact.validation.phone"),
                            }}
                            render={({ field }) => (
                              <FormItem className="md:col-span-1">
                                <FormLabel className="text-sm font-semibold text-brand-navy">
                                  {t("contact.labelContactPhone")} <span className="text-destructive">*</span>
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    className={fieldClass}
                                    placeholder={t("contact.phContactPhone")}
                                    autoComplete="tel"
                                    inputMode="tel"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="companyName"
                            rules={requiredRule(t("contact.errRequired"))}
                            render={({ field }) => (
                              <FormItem className="md:col-span-1">
                                <FormLabel className="text-sm font-semibold text-brand-navy">
                                  {t("contact.labelCompanyName")} <span className="text-destructive">*</span>
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    {...field}
                                    className={fieldClass}
                                    placeholder={t("contact.phCompanyName")}
                                    autoComplete="organization"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="industry"
                            rules={requiredRule(t("contact.errRequired"))}
                            render={({ field }) => (
                              <FormItem className="md:col-span-1">
                                <FormLabel className="text-sm font-semibold text-brand-navy">
                                  {t("contact.labelIndustry")} <span className="text-destructive">*</span>
                                </FormLabel>
                                <FormControl>
                                  <Input {...field} className={fieldClass} placeholder={t("contact.phIndustry")} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="businessSegment"
                            rules={requiredRule(t("contact.errRequired"))}
                            render={({ field }) => (
                              <FormItem className="md:col-span-1">
                                <FormLabel className="text-sm font-semibold text-brand-navy">
                                  {t("contact.labelBusinessSegment")} <span className="text-destructive">*</span>
                                </FormLabel>
                                <FormControl>
                                  <Input {...field} className={fieldClass} placeholder={t("contact.phBusinessSegment")} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="difficulties"
                            rules={{
                              ...requiredRule(t("contact.errRequired")),
                              validate: (v) => v.trim().length >= 2 || t("contact.validation.minChars"),
                            }}
                            render={({ field }) => (
                              <FormItem className="md:col-span-2">
                                <FormLabel className="text-sm font-semibold text-brand-navy">
                                  {t("contact.labelDifficulties")} <span className="text-destructive">*</span>
                                </FormLabel>
                                <FormControl>
                                  <Textarea
                                    {...field}
                                    rows={5}
                                    className={cn(fieldClass, "min-h-[140px] py-3 h-auto resize-y")}
                                    placeholder={t("contact.phDifficulties")}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-6 border-t border-black/[0.04] max-w-3xl mx-auto lg:mx-0 lg:max-w-none">
                          <p className="text-sm text-neutral-500 leading-[1.65] text-center sm:text-left">
                            {t("contact.submitNote")}
                          </p>
                          <Button
                            type="submit"
                            variant="brand"
                            size="pill"
                            disabled={isSubmitting}
                            className="w-full sm:w-auto sm:min-w-[200px] shrink-0"
                          >
                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> : null}
                            {isSubmitting ? t("contact.submitting") : t("contact.submitMember")}
                          </Button>
                        </div>
                      </div>
                    </form>
                  </Form>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.section>

      <motion.div className={`${CONTACT_CONTAINER} pb-16 sm:pb-20`}>
        <MemberBenefitsSection />
      </motion.div>
    </motion.div>
  );
}
