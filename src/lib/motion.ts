import type { Transition, Variants } from "framer-motion";

/**
 * Centralised motion system grounded in 6Minded.com observed timings & tokens.
 * Uses GPU-composited properties (transform, opacity) for 60fps performance.
 */
export const SIX_MINDED_COLORS = {
  obsidian: "#050212",
  teal: "#00a5c9",
  indigo: "#6e56ff",
  lime: "#92eb00",
  lightSurface: "#f8f8fc",
} as const;

export const EASE_EDITORIAL: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_CURTAIN: [number, number, number, number] = [0.76, 0, 0.24, 1]; // 6Minded .pl__dark wipe
export const EASE_COUNTER: [number, number, number, number] = [0.45, 0, 0.25, 1]; // 6Minded counter curve

export const SPRING_TACTILE: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 28,
  mass: 0.7,
};

export const SPRING_GENTLE: Transition = {
  type: "spring",
  stiffness: 240,
  damping: 26,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.14,
} as const;

export const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_EDITORIAL },
  },
};

export const STAGGER_CONTAINER: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const STAGGER_ITEM: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.48, ease: EASE_EDITORIAL },
  },
};

export const ROUTE_TRANSITION_VARIANTS: Variants = {
  initial: { opacity: 0, y: 14, scale: 0.996 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.34, ease: EASE_CURTAIN },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.996,
    transition: { duration: 0.22, ease: EASE_CURTAIN },
  },
};
