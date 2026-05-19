import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import { Box, Button, Card, Cell, Layout, Tabs } from "@wix/design-system";
import SectionDecor from "./decor/SectionDecor";
import {
  ArrowRight,
  Baby,
  Building2,
  FileCheck,
  Globe2,
  GraduationCap,
  Home,
  Megaphone,
  Package,
  Sparkles,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const STAGE_IDS = ["infant", "growing", "mature"] as const;
type StageId = (typeof STAGE_IDS)[number];

type ServiceCard = { title: string; lines: string[] };

const STAGE_ACCENTS: Record<
  StageId,
  { ring: string; bg: string; gradient: string; icon: LucideIcon }
> = {
  infant: {
    ring: "ring-[#1e4a8c]/20",
    bg: "bg-[#1e4a8c]/8",
    gradient: "from-[#1e4a8c]/12 via-white to-[#f0f4fa]",
    icon: Baby,
  },
  growing: {
    ring: "ring-emerald-600/20",
    bg: "bg-emerald-600/8",
    gradient: "from-emerald-50 via-white to-[#f4faf7]",
    icon: Building2,
  },
  mature: {
    ring: "ring-brand-gold/30",
    bg: "bg-brand-gold/10",
    gradient: "from-[#faf6ee] via-white to-[#fffdf8]",
    icon: Megaphone,
  },
};

const CARD_ICONS: LucideIcon[] = [
  FileCheck,
  Wallet,
  Users,
  GraduationCap,
  Home,
  Package,
  Truck,
  Sparkles,
];

function ServiceTile({ card, index }: { card: ServiceCard; index: number }) {
  const Icon = CARD_ICONS[index % CARD_ICONS.length] ?? FileCheck;

  return (
    <Card className="!rounded-2xl !border-neutral-200/80 !shadow-none hover:!shadow-[0_16px_40px_-24px_rgba(22,45,61,0.18)] hover:!border-neutral-300 transition-all duration-300 h-full">
      <Box direction="horizontal" gap="SP3" padding="SP4" verticalAlign="top">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy/[0.06] text-brand-navy">
          <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
        </span>
        <Box direction="vertical" gap="SP1" className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-neutral-900 leading-snug">{card.title}</p>
          <p className="text-xs text-neutral-500 leading-relaxed line-clamp-3">
            {card.lines.join(" · ")}
          </p>
        </Box>
      </Box>
    </Card>
  );
}

export default function HomeServiceStagesSection() {
  const { t } = useTranslation();
  const [activeStage, setActiveStage] = useState<StageId>("infant");

  const tabItems = useMemo(
    () =>
      STAGE_IDS.map((id) => ({
        id,
        title: t(`services.${id}.title`),
      })),
    [t],
  );

  const cards = tArray<ServiceCard>(t, `services.boardIntro.grids.${activeStage}`);
  const highlights = tArray<string>(t, `services.${activeStage}.items`);
  const accent = STAGE_ACCENTS[activeStage];
  const StageIcon = accent.icon;

  return (
    <section
      className="relative border-y border-neutral-200/80 bg-gradient-to-b from-white via-[#f8f9fc] to-white overflow-hidden"
      aria-labelledby="home-stages-heading"
    >
      <div
        className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-brand-gold/[0.06] blur-3xl"
        aria-hidden
      />
      <SectionDecor variant="home-stages" rasterClassName="top-12 -mr-6 h-56 w-56" />

      <Box direction="vertical" className="relative z-[1] max-w-7xl mx-auto !px-4 sm:!px-6 lg:!px-8 !py-14 sm:!py-16 lg:!py-20 !max-w-none">
        <header className="max-w-3xl mx-auto mb-8 sm:mb-10 text-center">
          <p className="olink-eyebrow">{t("home.stagesEyebrow")}</p>
          <h2 id="home-stages-heading" className="olink-section-title mt-3">
            {t("services.heroLead")}
          </h2>
          <p className="olink-lead mt-4">{t("services.heroSub")}</p>
          <p className="olink-caption mt-2">{t("home.stagesTabHint")}</p>
        </header>

        <Card className="!rounded-2xl sm:!rounded-3xl !border-neutral-200/90 !shadow-[0_24px_64px_-32px_rgba(22,45,61,0.12)] overflow-hidden">
          <Box direction="vertical" padding="SP0" className="!max-w-none">
            <div className="px-4 sm:px-6 pt-5 sm:pt-6 border-b border-neutral-100 bg-white/80">
              <Tabs
                type="uniformFull"
                size="medium"
                activeId={activeStage}
                onClick={(item) => setActiveStage(item.id as StageId)}
                items={tabItems}
                showDivider={false}
              />
            </div>

            <div className={`bg-gradient-to-br ${accent.gradient} p-4 sm:p-6 lg:p-8`}>
              <Layout gap="SP5">
                <Cell span={12} rows={1}>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
                    <div className="lg:col-span-4">
                      <Card
                        className={`!rounded-2xl !border-0 !shadow-[0_12px_40px_-20px_rgba(22,45,61,0.15)] ring-1 ${accent.ring} h-full`}
                      >
                        <Box direction="vertical" padding="SP5" gap="SP4" className="h-full">
                          <div className="flex items-start gap-4">
                            <span
                              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${accent.bg} text-brand-navy`}
                            >
                              <StageIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden />
                            </span>
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold-muted">
                                {t(`services.${activeStage}.subtitle`)}
                              </p>
                              <p className="mt-1 text-xl font-bold text-brand-navy">{t(`services.${activeStage}.title`)}</p>
                            </div>
                            </div>
                          <ul className="space-y-2.5 flex-1">
                            {highlights.slice(0, 4).map((line) => (
                              <li key={line} className="flex gap-2 text-sm text-neutral-600 leading-snug">
                                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand-gold" aria-hidden />
                                {line}
                              </li>
                            ))}
                          </ul>
                          <div className="flex flex-col sm:flex-row gap-3 pt-1">
                            <Link to={`/contact?stage=${activeStage}`} className="inline-flex">
                              <Button size="small" priority="primary" suffixIcon={<ArrowRight className="w-4 h-4" />}>
                                {t("services.ctaPlan")}
                              </Button>
                            </Link>
                            <Link
                              to="/services"
                              className="inline-flex items-center justify-center min-h-[36px] text-sm font-medium text-brand-navy/80 hover:text-brand-gold transition-colors"
                            >
                              {t("home.stagesMore")}
                              <ArrowRight className="w-4 h-4 ml-1" aria-hidden />
                            </Link>
                          </div>
                        </Box>
                      </Card>
                    </div>

                    <div className="lg:col-span-8">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 mb-4 flex items-center gap-2">
                        <Globe2 className="w-3.5 h-3.5" aria-hidden />
                        {t("services.boardIntro.gridTitle")}
                      </p>
                      <div key={activeStage} className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        {cards.map((card, index) => (
                          <ServiceTile key={`${activeStage}-${card.title}`} card={card} index={index} />
                        ))}
                      </div>
                    </div>
                  </div>
                </Cell>
              </Layout>
            </div>
          </Box>
        </Card>
      </Box>
    </section>
  );
}
