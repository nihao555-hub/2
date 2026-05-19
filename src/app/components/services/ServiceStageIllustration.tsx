import { motion, useReducedMotion } from "motion/react";
import { ImageWithFallback } from "../figma/ImageWithFallback";
import type { ServiceStageMeta } from "./serviceStageMeta";

type Props = {
  meta: ServiceStageMeta;
  title: string;
  subtitle: string;
  className?: string;
};

/** 白底插画：multiply 融进浅底 + 轻微浮动 */
export default function ServiceStageIllustration({ meta, title, subtitle, className = "" }: Props) {
  const reduceMotion = useReducedMotion();
  const { illustration, glow, Icon } = meta;

  return (
    <div className={`relative ${className}`}>
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 rounded-full blur-3xl opacity-80"
        style={{ background: glow }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-4 bottom-0 h-28 w-28 rounded-full bg-brand-navy/5 blur-2xl"
        aria-hidden
      />

      <motion.div
        className="relative mx-auto aspect-[4/3] max-h-[220px] sm:max-h-[260px] w-full flex items-center justify-center"
        animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={reduceMotion ? undefined : { duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="relative w-[88%] max-w-[280px] rounded-3xl bg-gradient-to-b from-white to-[#f6f7fb] p-3 sm:p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_48px_-24px_rgba(28,38,64,0.2)] ring-1 ring-black/[0.04]">
          <ImageWithFallback
            src={illustration.primary}
            fallbackSrc={illustration.fallback ?? illustration.primary}
            alt=""
            className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal"
          />
        </div>
      </motion.div>

      <div className="relative mt-5 flex items-start gap-3 px-1">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-navy/8 text-brand-navy ring-1 ring-brand-navy/10">
          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </span>
        <div>
          <p className="font-[Cormorant_Garamond,Georgia,serif] text-xl font-bold text-brand-navy leading-snug">
            {title}
          </p>
          <p className="mt-1 text-sm text-neutral-600 leading-relaxed">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}
