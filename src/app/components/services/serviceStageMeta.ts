import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Building2,
  Factory,
  FileCheck,
  Globe2,
  Handshake,
  Megaphone,
  Rocket,
  Sprout,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import { BRAND_IMAGES } from "../../assets/brandImages";

export const SERVICE_STAGE_IDS = ["infant", "growing", "mature"] as const;
export type ServiceStageId = (typeof SERVICE_STAGE_IDS)[number];

export type ServiceStageMeta = {
  id: ServiceStageId;
  illustration: { primary: string; fallback?: string };
  /** 装饰色，用于光晕 */
  glow: string;
  Icon: LucideIcon;
};

export const SERVICE_STAGE_META: Record<ServiceStageId, ServiceStageMeta> = {
  infant: {
    id: "infant",
    illustration: BRAND_IMAGES.serviceStageInfant,
    glow: "rgba(193,160,103,0.35)",
    Icon: Sprout,
  },
  growing: {
    id: "growing",
    illustration: BRAND_IMAGES.serviceStageGrowing,
    glow: "rgba(107,159,212,0.4)",
    Icon: Handshake,
  },
  mature: {
    id: "mature",
    illustration: BRAND_IMAGES.serviceStageMature,
    glow: "rgba(230,126,34,0.28)",
    Icon: Rocket,
  },
};

/** 按服务标题匹配小图标（展示在卡片角标） */
const TITLE_ICON: { match: RegExp; icon: LucideIcon }[] = [
  { match: /注册|公司/, icon: Building2 },
  { match: /财务|税务/, icon: FileCheck },
  { match: /人力|培训|人才/, icon: Users },
  { match: /教育|子女/, icon: Globe2 },
  { match: /产权|土地|工厂/, icon: Factory },
  { match: /生活|后勤|泰语/, icon: Globe2 },
  { match: /政策|BOI/, icon: FileCheck },
  { match: /入库/, icon: Building2 },
  { match: /供应链/, icon: Handshake },
  { match: /渠道|拓展/, icon: TrendingUp },
  { match: /分享|撮合|路演/, icon: Users },
  { match: /合规|法务/, icon: FileCheck },
  { match: /投流|广告/, icon: BarChart3 },
  { match: /短视频|视频|宣传片/, icon: Video },
  { match: /直播|带货/, icon: Megaphone },
  { match: /社媒|私域|品牌/, icon: Rocket },
  { match: /复盘|战略/, icon: BarChart3 },
];

export function iconForServiceTitle(title: string): LucideIcon {
  for (const { match, icon } of TITLE_ICON) {
    if (match.test(title)) return icon;
  }
  return FileCheck;
}
