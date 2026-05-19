import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import { motion, useReducedMotion } from "motion/react";
import ContactSectionHeader from "./contact/ContactSectionHeader";
import { BentoGrid } from "./ui/bento-grid";
import { CONTACT_CARD, CONTACT_DISPLAY, CONTACT_EYEBROW } from "./contact/contactLayout";
import { fadeStaggerParent, viewportOnce } from "../motion/presets";
import {
  Clapperboard,
  Link2,
  Radio,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  UserSearch,
  type LucideIcon,
} from "lucide-react";
import { BRAND_IMAGES } from "../assets/brandImages";
import { ImageWithFallback } from "./figma/ImageWithFallback";

type BenefitItem = {
  title: string;
  description: string;
  tone: "blue" | "gold";
  icon: LucideIcon;
};

const ICONS: LucideIcon[] = [
  ShieldCheck,
  Link2,
  Target,
  Radio,
  Trophy,
  Sparkles,
  Clapperboard,
  UserSearch,
];

export default function MemberBenefitsSection() {
  const { t } = useTranslation();
  const items: BenefitItem[] = useMemo(() => {
    const raw = tArray<Omit<BenefitItem, "icon">>(t, "contact.memberBenefits.items");
    return raw.map((item, i) => ({
      ...item,
      icon: ICONS[i] ?? ShieldCheck,
    }));
  }, [t]);

  const reduceMotion = useReducedMotion();

  const bentoItems = items.map((item, index) => {
    const Icon = item.icon;
    return {
      title: item.title,
      description: item.description,
      tone: item.tone,
      colSpan: (index === 0 || index === 1 ? 2 : 1) as 1 | 2,
      icon: <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />,
    };
  });

  return (
    <motion.section
      id="member-benefits"
      className="scroll-mt-[calc(5rem+env(safe-area-inset-top,0px)+1rem)]"
      variants={reduceMotion ? undefined : fadeStaggerParent}
      initial={reduceMotion ? false : "hidden"}
      whileInView={reduceMotion ? undefined : "visible"}
      viewport={viewportOnce}
    >
      <ContactSectionHeader
        step={t("contact.benefitsChapter")}
        title={t("contact.benefitsSectionTitle")}
        lead={t("contact.benefitsSectionLead")}
        className="mb-10 sm:mb-12"
      />

      <div className={`${CONTACT_CARD} overflow-hidden`} aria-labelledby="member-benefits-heading">
        <div className="relative overflow-hidden bg-brand-navy text-white">
          <div className="absolute inset-0" aria-hidden>
            <ImageWithFallback
              src={BRAND_IMAGES.office.primary}
              fallbackSrc={BRAND_IMAGES.office.fallback}
              alt=""
              className="h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-brand-navy/95 via-brand-navy/90 to-[#1a4080]/85" />
          </div>

          <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 lg:px-12">
            <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <p className={`${CONTACT_EYEBROW} mb-3 text-brand-gold/90`}>O-Link</p>
                <h2
                  id="member-benefits-heading"
                  className={`${CONTACT_DISPLAY} text-[clamp(1.75rem,4vw,2.75rem)] font-bold leading-[1.1] text-white`}
                >
                  {t("contact.memberBenefits.heroTitle")}
                </h2>
              </div>
              <div className="lg:col-span-5 lg:pb-0.5 lg:text-right">
                <p className="text-sm font-semibold tracking-wide text-brand-gold sm:text-base">
                  {t("contact.memberBenefits.programTag")}
                </p>
                <p className="mt-2 max-w-md text-sm leading-[1.65] text-white/80 lg:ml-auto">
                  {t("contact.memberBenefits.programLead")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#fafbfc]">
          <BentoGrid items={bentoItems} />
        </div>
      </div>
    </motion.section>
  );
}
