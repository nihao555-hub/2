import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useReducedMotion } from "motion/react";
import { fadeStaggerItem, fadeStaggerParent, scaleInItem, viewportOnce } from "./presets";

const instantParent = { hidden: {}, visible: {} };
const instantItem = { hidden: {}, visible: {} };

/** Scroll-reveal config; remount section with key={i18n.language} when copy changes. */
export function useMotionSection() {
  const { i18n } = useTranslation();
  const reduceMotion = useReducedMotion();

  return useMemo(() => {
    if (reduceMotion) {
      return {
        languageKey: i18n.language,
        reduceMotion: true,
        parent: instantParent,
        item: instantItem,
        scale: instantItem,
        initial: "visible" as const,
        animate: "visible" as const,
        viewport: viewportOnce,
      };
    }
    return {
      languageKey: i18n.language,
      reduceMotion: false,
      parent: fadeStaggerParent,
      item: fadeStaggerItem,
      scale: scaleInItem,
      initial: "hidden" as const,
      animate: "visible" as const,
      viewport: viewportOnce,
    };
  }, [i18n.language, reduceMotion]);
}
