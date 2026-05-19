import { useMemo } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import { motion, useReducedMotion } from "motion/react";
import { fadeStaggerItem, fadeStaggerParent, viewportOnce } from "../motion/presets";

const MotionLink = motion.create(Link);

type Stat = { value: string; title: string; desc: string };

const STAT_FALLBACK: Stat[] = [
  {
    value: "20年",
    title: "行业深耕",
    desc: "二十年互联网与跨境业务实战经验积累",
  },
  {
    value: "1000+",
    title: "国内企业",
    desc: "累计赋能1000+国内商家突破增长瓶颈",
  },
  {
    value: "500+",
    title: "制造工厂赋能",
    desc: "助力500+制造工厂打通数字化转型之路",
  },
  {
    value: "50+",
    title: "核心团队成员",
    desc: "专业分工、协同作战，分布于杭州、湖南等多地运营中心",
  },
];

export default function HomeTeamValueSection() {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
  const teamStats = useMemo(
    () => tArray<Stat>(t, "team.stats", STAT_FALLBACK),
    [t, i18n.language],
  );

  const shell = reduceMotion
    ? { variants: { hidden: {}, visible: {} }, initial: "visible" as const, animate: "visible" as const }
    : {
        variants: fadeStaggerParent,
        initial: "hidden" as const,
        whileInView: "visible" as const,
        viewport: viewportOnce,
      };

  return (
    <motion.section
      key={i18n.language}
      className="border-y border-neutral-200/90 bg-white overflow-hidden"
      {...shell}
      aria-labelledby="home-team-value-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-14 sm:py-20 lg:py-24 flex flex-col items-center text-center">
          <motion.p
            variants={fadeStaggerItem}
            className="text-sm font-semibold tracking-[0.2em] text-gray-900 uppercase mb-5 sm:mb-6"
          >
            {t("home.teamEyebrow")}
          </motion.p>
          <motion.h2
            id="home-team-value-heading"
            variants={fadeStaggerItem}
            className="font-[Cormorant_Garamond,Georgia,serif] text-[clamp(1.75rem,6vw,3.5rem)] md:text-6xl font-black text-black tracking-tight mb-8 sm:mb-10 max-w-4xl leading-[1.1] px-2"
          >
            {t("home.teamTitle")}
          </motion.h2>
          <motion.div variants={fadeStaggerItem}>
            <MotionLink
              to="/team"
              whileHover={reduceMotion ? undefined : { scale: 1.03, y: -3 }}
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              className="inline-flex items-center justify-center min-h-[44px] bg-brand-navy text-white px-10 py-4 text-sm uppercase tracking-widest hover:bg-brand-navy-hover transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              {t("home.ctaTeam")}
            </MotionLink>
          </motion.div>
        </div>

        <div className="h-px w-full max-w-3xl mx-auto bg-gradient-to-r from-transparent via-neutral-200 to-transparent" aria-hidden />

        <div className="py-12 sm:py-14 lg:py-16 bg-[#f7f8fa] -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 rounded-t-2xl sm:rounded-t-3xl">
          <motion.p
            variants={fadeStaggerItem}
            className="olink-eyebrow text-brand-gold-muted mb-8 text-center"
          >
            {t("home.valueEyebrow")}
          </motion.p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {teamStats.map((stat) => (
              <motion.div
                key={`${i18n.language}-${stat.title}`}
                variants={fadeStaggerItem}
                className="rounded-xl border border-neutral-200/90 bg-white p-4 sm:p-5 lg:p-6 shadow-[0_1px_3px_rgba(22,45,61,0.06)] text-center hover:border-brand-gold/35 hover:shadow-md transition-[border-color,box-shadow] duration-300"
              >
                <p className="font-[Cormorant_Garamond,Georgia,serif] text-2xl sm:text-3xl lg:text-[2.125rem] font-semibold text-brand-surface tabular-nums">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-neutral-900 mt-2 leading-snug">{stat.title}</p>
                <p className="text-xs text-neutral-500 mt-2 leading-relaxed line-clamp-3">{stat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}