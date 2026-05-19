import type { ReactNode } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { fadeStaggerItem, fadeStaggerParent } from "../../motion/presets";
import { Button } from "../ui/button";
import {
  CASE_CONTAINER,
  CASE_EYEBROW,
  CASE_LEAD,
  CASE_SERIF,
  CASE_SURFACE,
} from "../case-study/caseStudyLayout";
import SectionDecor from "../decor/SectionDecor";
import type { PageDecorVariant } from "../decor/PageDecorLayer";

export type PageHeroAction =
  | { kind: "anchor"; href: string; label: string; icon?: ReactNode; primary?: boolean }
  | { kind: "link"; to: string; label: string; icon?: ReactNode; primary?: boolean }
  | { kind: "button"; onClick: () => void; label: string; icon?: ReactNode; primary?: boolean };

type Props = {
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  actions?: PageHeroAction[];
  children?: ReactNode;
  /** SVG + optional PNG + ambient orbs behind hero */
  decor?: PageDecorVariant;
};

function heroButtonVariant(primary?: boolean, kind?: PageHeroAction["kind"]) {
  if (kind === "link") return primary ? "brand" : "brandOutline";
  return primary === false ? "brandOutline" : "brand";
}

export default function PageEditorialHero({ eyebrow, title, lead, actions, children, decor }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <section className={`relative overflow-hidden ${CASE_SURFACE} border-b border-black/[0.06]`}>
      {decor ? <SectionDecor variant={decor} ambientMode="orbs" /> : null}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#f6f7fb] to-transparent"
        aria-hidden
      />
      <motion.div
        className={`relative z-[1] ${CASE_CONTAINER} pt-12 sm:pt-16 lg:pt-20 pb-12 sm:pb-14`}
        variants={reduceMotion ? undefined : fadeStaggerParent}
        initial={reduceMotion ? false : "hidden"}
        animate={reduceMotion ? undefined : "visible"}
      >
        <motion.div variants={reduceMotion ? undefined : fadeStaggerItem} className="max-w-3xl">
          <p className={CASE_EYEBROW}>{eyebrow}</p>
          <h1
            className={`mt-4 ${CASE_SERIF} text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-[1.06] text-brand-navy`}
          >
            {title}
          </h1>
          {lead ? <div className={`mt-5 max-w-2xl ${CASE_LEAD}`}>{lead}</div> : null}
          {actions && actions.length > 0 ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {actions.map((action) => {
                const variant = heroButtonVariant(action.primary, action.kind);
                const content = (
                  <>
                    {action.label}
                    {action.icon}
                  </>
                );
                if (action.kind === "anchor") {
                  return (
                    <Button key={`${action.href}-${action.label}`} variant={variant} size="pill" asChild>
                      <a href={action.href}>{content}</a>
                    </Button>
                  );
                }
                if (action.kind === "link") {
                  return (
                    <Button key={`${action.to}-${action.label}`} variant={variant} size="pill" asChild>
                      <Link to={action.to}>{content}</Link>
                    </Button>
                  );
                }
                return (
                  <Button
                    key={action.label}
                    type="button"
                    variant={variant}
                    size="pill"
                    onClick={action.onClick}
                  >
                    {content}
                  </Button>
                );
              })}
            </div>
          ) : null}
        </motion.div>
        {children ? (
          <motion.div variants={reduceMotion ? undefined : fadeStaggerItem} className="mt-10 sm:mt-12">
            {children}
          </motion.div>
        ) : null}
      </motion.div>
    </section>
  );
}
