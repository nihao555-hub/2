import type { Config } from "@puckeditor/core";
import { Link } from "react-router";
import { BRAND_IMAGES } from "../app/assets/brandImages";
import { ImageWithFallback } from "../app/components/figma/ImageWithFallback";
import ServiceBoardSection from "../app/components/ServiceBoardSection";

export type PuckComponents = {
  HomeHero: {
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    ctaLabel: string;
    ctaHref: string;
    imageUrl: string;
    imageFallback: string;
    imageAlt: string;
  };
  TextSection: {
    eyebrow: string;
    title: string;
    body: string;
    align: "left" | "center";
    dark: "light" | "dark";
  };
  HomeCtaBand: {
    title: string;
    lead: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    memberLabel: string;
    memberHref: string;
  };
  ServicesHero: {
    brandLabel: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    imageFallback: string;
  };
  ServicesStages: {
    stage1Title: string;
    stage1Subtitle: string;
    stage1Items: string;
    stage2Title: string;
    stage2Subtitle: string;
    stage2Items: string;
    stage3Title: string;
    stage3Subtitle: string;
    stage3Items: string;
    ctaLabel: string;
  };
};

function linesToList(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export const puckConfig: Config<PuckComponents> = {
  categories: {
    home: { title: "首页", components: ["HomeHero", "TextSection", "HomeCtaBand"] },
    services: { title: "业务板块", components: ["ServicesHero", "ServicesStages"] },
    common: { title: "通用", components: ["TextSection"] },
  },
  components: {
    HomeHero: {
      label: "首页 Hero",
      fields: {
        titleLine1: { type: "text", label: "标题第一行" },
        titleLine2: { type: "text", label: "标题第二行" },
        subtitle: { type: "textarea", label: "副标题" },
        ctaLabel: { type: "text", label: "按钮文字" },
        ctaHref: { type: "text", label: "按钮链接" },
        imageUrl: { type: "text", label: "背景图 URL" },
        imageFallback: { type: "text", label: "背景图备用 URL" },
        imageAlt: { type: "text", label: "图片说明" },
      },
      defaultProps: {
        titleLine1: "出海一站式",
        titleLine2: "增长伙伴",
        subtitle: "陪伴企业在泰发展，提供差异化、精准化的专属服务",
        ctaLabel: "了解服务方案",
        ctaHref: "/services",
        imageUrl: BRAND_IMAGES.homeHero.primary,
        imageFallback: BRAND_IMAGES.homeHero.fallback,
        imageAlt: "Hero",
      },
      render: ({ titleLine1, titleLine2, subtitle, ctaLabel, ctaHref, imageUrl, imageFallback, imageAlt }) => (
        <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden bg-brand-surface pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-0">
          <div className="absolute inset-0 z-0 opacity-50 overflow-hidden">
            <ImageWithFallback
              src={imageUrl || BRAND_IMAGES.homeHero.primary}
              fallbackSrc={imageFallback || BRAND_IMAGES.homeHero.fallback}
              alt={imageAlt}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto flex flex-col items-center">
            <h1 className="text-[clamp(2.25rem,10vw,6rem)] md:text-8xl font-black text-white tracking-tighter leading-[1.08] mb-8 sm:mb-12">
              {titleLine1}
              <br className="hidden sm:block" />
              {titleLine2}
            </h1>
            <p className="text-sm sm:text-base md:text-[17px] text-gray-200 mb-8 max-w-2xl mx-auto uppercase tracking-wide sm:tracking-widest font-medium px-1 leading-relaxed">
              {subtitle}
            </p>
            <Link
              to={ctaHref || "/services"}
              className="inline-block border border-white text-white hover:bg-white hover:text-brand-surface px-8 py-3.5 sm:px-10 sm:py-4 text-sm uppercase tracking-widest transition-colors duration-300 min-h-[44px] rounded-sm"
            >
              {ctaLabel}
            </Link>
          </div>
        </section>
      ),
    },
    TextSection: {
      label: "文案区块",
      fields: {
        eyebrow: { type: "text", label: "眉题" },
        title: { type: "text", label: "标题" },
        body: { type: "textarea", label: "正文" },
        align: {
          type: "select",
          label: "对齐",
          options: [
            { label: "左对齐", value: "left" },
            { label: "居中", value: "center" },
          ],
        },
        dark: {
          type: "select",
          label: "背景",
          options: [
            { label: "浅色", value: "light" },
            { label: "深色", value: "dark" },
          ],
        },
      },
      defaultProps: {
        eyebrow: "",
        title: "标题",
        body: "正文内容",
        align: "center",
        dark: "light",
      },
      render: ({ eyebrow, title, body, align, dark }) => (
        <section className={`py-14 sm:py-20 ${dark === "dark" ? "bg-brand-surface text-white" : "bg-white text-neutral-900"}`}>
          <div
            className={`max-w-4xl mx-auto px-4 sm:px-6 ${align === "center" ? "text-center" : "text-left"}`}
          >
            {eyebrow ? (
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-brand-gold mb-3">{eyebrow}</p>
            ) : null}
            <h2 className="text-3xl md:text-4xl font-black tracking-tight">{title}</h2>
            {body ? (
              <p className={`mt-4 text-sm md:text-base leading-relaxed ${dark === "dark" ? "text-neutral-300" : "text-neutral-600"}`}>
                {body}
              </p>
            ) : null}
          </div>
        </section>
      ),
    },
    HomeCtaBand: {
      label: "首页底部 CTA",
      fields: {
        title: { type: "text", label: "标题" },
        lead: { type: "textarea", label: "说明" },
        primaryLabel: { type: "text", label: "按钮1" },
        primaryHref: { type: "text", label: "链接1" },
        secondaryLabel: { type: "text", label: "按钮2" },
        secondaryHref: { type: "text", label: "链接2" },
        memberLabel: { type: "text", label: "会员按钮" },
        memberHref: { type: "text", label: "会员链接" },
      },
      defaultProps: {
        title: "下一步，对齐您的阶段与增长目标",
        lead: "可先浏览案例或服务细则，再前往会员加入留下手机与业务信息。",
        primaryLabel: "服务案例",
        primaryHref: "/cases",
        secondaryLabel: "业务细则",
        secondaryHref: "/services",
        memberLabel: "会员加入",
        memberHref: "/contact",
      },
      render: ({
        title,
        lead,
        primaryLabel,
        primaryHref,
        secondaryLabel,
        secondaryHref,
        memberLabel,
        memberHref,
      }) => (
        <section className="relative bg-brand-surface text-white border-t border-white/10 overflow-hidden">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-[4.5rem] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
            <div className="max-w-xl">
              <h2 className="font-[Cormorant_Garamond,Georgia,serif] text-[clamp(1.65rem,4vw,2.35rem)] font-semibold leading-tight">{title}</h2>
              <p className="mt-4 text-sm text-neutral-400 leading-relaxed">{lead}</p>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <Link to={primaryHref} className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-[10px] border border-white/25 text-xs uppercase tracking-widest hover:bg-white/10">
                {primaryLabel}
              </Link>
              <Link to={secondaryHref} className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-[10px] border border-white/25 text-xs uppercase tracking-widest hover:bg-white/10">
                {secondaryLabel}
              </Link>
              <Link to={memberHref} className="inline-flex items-center justify-center min-h-[44px] px-7 rounded-[10px] bg-brand-gold text-brand-surface text-xs uppercase tracking-widest">
                {memberLabel}
              </Link>
            </div>
          </div>
        </section>
      ),
    },
    ServicesHero: {
      label: "服务页 Hero",
      fields: {
        brandLabel: { type: "text", label: "品牌字" },
        title: { type: "text", label: "主标题" },
        subtitle: { type: "textarea", label: "副标题" },
        imageUrl: { type: "text", label: "背景图" },
        imageFallback: { type: "text", label: "备用图" },
      },
      defaultProps: {
        brandLabel: "O-Link",
        title: "一家专注中泰企业服务的平台型机构",
        subtitle: "根据企业在泰发展阶段，提供差异化、精准化的专属服务",
        imageUrl: BRAND_IMAGES.servicesHero.primary,
        imageFallback: BRAND_IMAGES.servicesHero.fallback,
      },
      render: ({ brandLabel, title, subtitle, imageUrl, imageFallback }) => (
        <div className="relative isolate overflow-x-hidden text-white min-h-[40vh]">
          <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
            <ImageWithFallback
              src={imageUrl}
              fallbackSrc={imageFallback}
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a]/93 via-[#172554]/88 to-brand-surface/92" />
          </div>
          <section className="relative z-10 py-10 md:py-14 text-center px-4 max-w-5xl mx-auto pt-[calc(5rem+env(safe-area-inset-top,0px))]">
            <h1 className="text-[clamp(1.65rem,5vw,3.75rem)] font-bold mb-5 tracking-tight flex flex-col sm:flex-row items-center justify-center gap-2">
              <span className="text-[clamp(2rem,6vw,4.5rem)] font-black">{brandLabel}</span>
              <span className="font-medium text-3xl">{title}</span>
            </h1>
            <p className="text-base md:text-xl text-blue-100 max-w-4xl mx-auto font-light leading-relaxed">{subtitle}</p>
          </section>
        </div>
      ),
    },
    ServicesStages: {
      label: "板块介绍（三阶段 + 服务网格）",
      fields: {
        stage1Title: { type: "text", label: "阶段1标题" },
        stage1Subtitle: { type: "text", label: "阶段1副标题" },
        stage1Items: { type: "textarea", label: "阶段1条目（每行一条）" },
        stage2Title: { type: "text", label: "阶段2标题" },
        stage2Subtitle: { type: "text", label: "阶段2副标题" },
        stage2Items: { type: "textarea", label: "阶段2条目" },
        stage3Title: { type: "text", label: "阶段3标题" },
        stage3Subtitle: { type: "text", label: "阶段3副标题" },
        stage3Items: { type: "textarea", label: "阶段3条目" },
        ctaLabel: { type: "text", label: "按钮文字" },
      },
      defaultProps: {
        stage1Title: "初创型",
        stage1Subtitle: "针对刚入泰企业",
        stage1Items: "公司注册协助服务\n土地买卖与租赁\n人力资源招聘",
        stage2Title: "发展型",
        stage2Subtitle: "针对已在泰注册企业",
        stage2Items: "企业信息入库管理\n供应链上下游对接",
        stage3Title: "成熟型",
        stage3Subtitle: "针对所有泰国企业",
        stage3Items: "精准付费投流\n短视频内容策划",
        ctaLabel: "获取方案",
      },
      render: () => (
        <div className="relative z-10 bg-white">
          <ServiceBoardSection />
        </div>
      ),
    },
  },
};

export type PuckData = import("@puckeditor/core").Data<PuckComponents>;
