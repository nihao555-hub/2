/**
 * 品牌配图：优先使用 public/generated 下由脚本生成的本地图；
 * 若文件不存在或加载失败，ImageWithFallback 会回退到 fallback URL。
 */
export const BRAND_IMAGES = {
  logo: "/olink-logo.png",
  homeHero: {
    primary: "/generated/home-hero.jpg",
    fallback:
      "https://images.unsplash.com/photo-1771270759486-1f7703945072?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMG1lZXRpbmclMjBtb2Rlcm4lMjBkYXJrfGVufDF8fHx8MTc3OTEwNzg0OHww&ixlib=rb-4.1.0&q=80&w=1080",
  },
  homeDilemma: {
    primary: "/generated/home-dilemma.jpg",
    fallback:
      "https://images.unsplash.com/photo-1726649339367-c2577a28881b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcnVzdHJhdGVkJTIwYnVzaW5lc3NtYW58ZW58MXx8fHwxNzc5MTA3ODUzfDA&ixlib=rb-4.1.0&q=80&w=1080",
  },
  homeEcosystem: {
    primary: "/generated/home-ecosystem.jpg",
    fallback:
      "https://images.unsplash.com/39/lIZrwvbeRuuzqOoWJUEn_Photoaday_CSD%20%281%20of%201%29-5.jpg?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGhhbmRzaGFrZXxlbnwxfHx8fDE3NzkxMDc4NTN8MA&ixlib=rb-4.1.0&q=80&w=1080",
  },
  office: {
    primary: "/generated/office-thailand.jpg",
    fallback:
      "https://images.unsplash.com/photo-1624270300589-66ebf2a9f884?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0aGFpbGFuZCUyMGJ1c2luZXNzJTIwb2ZmaWNlfGVufDF8fHx8MTc3OTEwNzg1M3ww&ixlib=rb-4.1.0&q=80&w=1080",
  },
  /** 关于我们页背景（gpt-image-2：npm run generate:images:team） */
  teamHero: {
    primary: "/generated/team-about-bg.jpg",
    fallback: "/generated/team-hero.jpg",
  },
  teamAboutBg: {
    primary: "/generated/team-about-bg.jpg",
    fallback:
      "https://images.unsplash.com/photo-1758518729685-f88df7890776?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBjb3Jwb3JhdGUlMjB0ZWFtfGVufDF8fHx8MTc3OTEwNzg1NHww&ixlib=rb-4.1.0&q=80&w=1920",
  },
  /** 业务板块 / Services 整页氛围背景（gpt-image-2 生成：public/generated/services-hero.jpg） */
  servicesHero: {
    primary: "/generated/services-hero.jpg",
    fallback:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=80",
  },
  /** 业务板块三阶段插画（gpt-image-2：service-stage-*.png，白底便于前端融合） */
  serviceStageInfant: {
    primary: "/generated/service-stage-infant.png",
    fallback: "/generated/service-stage-infant.png",
  },
  serviceStageGrowing: {
    primary: "/generated/service-stage-growing.png",
    fallback: "/generated/service-stage-growing.png",
  },
  serviceStageMature: {
    primary: "/generated/service-stage-mature.png",
    fallback: "/generated/service-stage-mature.png",
  },
  caseManufacturing: {
    primary: "/generated/case-manufacturing.jpg",
    fallback: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=1080&q=80",
  },
  caseRetail: {
    primary: "/generated/case-retail.jpg",
    fallback: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1080&q=80",
  },
  caseSaas: {
    primary: "/generated/case-saas.jpg",
    fallback: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1080&q=80",
  },
} as const;
