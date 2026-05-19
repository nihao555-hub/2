import type { Data } from "@puckeditor/core";
import type { PageLocale, PageSlug } from "../lib/pageContent";
import { puckConfig } from "./config";

function block<T extends keyof typeof puckConfig.components>(
  type: T,
  props: Partial<(typeof puckConfig.components)[T]["defaultProps"]> = {},
) {
  return {
    type,
    props: { ...puckConfig.components[type].defaultProps, ...props },
  };
}

export function getDefaultPageData(slug: PageSlug, locale: PageLocale): Data {
  if (slug === "home") {
    return getDefaultHomeData(locale);
  }
  return getDefaultServicesData(locale);
}

function getDefaultHomeData(locale: PageLocale): Data {
  const zh = locale === "zh";
  const en = locale === "en";

  return {
    root: { props: {} },
    content: [
      block("HomeHero", zh ? {} : en ? {
        titleLine1: "One-stop overseas",
        titleLine2: "growth partner",
        subtitle: "Supporting businesses in Thailand with differentiated, precise services.",
        ctaLabel: "Explore services",
      } : {
        titleLine1: "พาร์ทเนอร์",
        titleLine2: "เติบโตต่างประเทศ",
        subtitle: "บริการเฉพาะทางสำหรับธุรกิจในไทย",
        ctaLabel: "ดูบริการ",
      }),
      block("TextSection", zh ? {
        eyebrow: "三大阶段，匹配您在泰发展节奏",
        title: "一家专注中泰企业服务的平台型机构",
        body: "根据企业在泰发展阶段，提供差异化、精准化的专属服务，覆盖落地、经营、增长三大核心场景",
        align: "left",
        dark: "light",
      } : en ? {
        eyebrow: "Three tracks for your Thailand journey",
        title: "Platform for China–Thailand business services",
        body: "Tailored services across landing, operations, and growth.",
        align: "left",
        dark: "light",
      } : {
        eyebrow: "สามช่วงในเส้นทางไทย",
        title: "แพลตฟอร์มบริการธุรกิจจีน–ไทย",
        body: "บริการเฉพาะทางตามระยะการเติบโต",
        align: "left",
        dark: "light",
      }),
      block("HomeCtaBand", zh ? {} : en ? {
        title: "Ready for the next stage?",
        lead: "Browse cases or services, then join membership—we confirm by phone first.",
        primaryLabel: "Cases",
        secondaryLabel: "Services",
        memberLabel: "Join",
      } : {
        title: "พร้อมสำหรับขั้นถัดไป?",
        lead: "ดูเคสหรือบริการ แล้วสมัครสมาชิก",
        primaryLabel: "เคส",
        secondaryLabel: "บริการ",
        memberLabel: "สมัคร",
      }),
    ],
  };
}

function getDefaultServicesData(locale: PageLocale): Data {
  const zh = locale === "zh";
  const en = locale === "en";

  return {
    root: { props: {} },
    content: [
      block("ServicesHero", zh ? {} : en ? {
        title: "Platform for China–Thailand business services",
        subtitle: "Differentiated services across landing, operations, and growth.",
      } : {
        title: "แพลตฟอร์มบริการจีน–ไทย",
        subtitle: "บริการเฉพาะทางตามระยะการเติบโต",
      }),
      block("ServicesStages", zh ? {} : en ? {
        stage1Title: "Infant",
        stage1Subtitle: "New to Thailand",
        stage2Title: "Growing",
        stage2Subtitle: "Registered in Thailand",
        stage3Title: "Mature",
        stage3Subtitle: "All Thailand businesses",
        ctaLabel: "Get a plan",
      } : {
        stage1Title: "เริ่มต้น",
        stage1Subtitle: "เพิ่งเข้าไทย",
        stage2Title: "เติบโต",
        stage2Subtitle: "จดทะเบียนแล้ว",
        stage3Title: "成熟",
        stage3Subtitle: "ธุรกิจในไทย",
        ctaLabel: "ขอแผน",
      }),
    ],
  };
}
