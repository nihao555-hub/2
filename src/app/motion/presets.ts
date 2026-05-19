/**
 * Shared Motion presets — stagger containers/items & viewport defaults.
 */
export const viewportOnce = {
  once: true,
  amount: 0.12,
  margin: "-56px 0px -24px 0px",
};

/** 页脚专用：负 margin 容易导致底部「差一点没进视口」时不触发；放宽底部检测区 */
export const footerViewportOnce = {
  once: true,
  amount: 0.02,
  margin: "0px 0px 220px 0px",
};

export const fadeStaggerParent = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.065, delayChildren: 0.04 },
  },
};

export const fadeStaggerItem = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export const scaleInItem = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const },
  },
};
