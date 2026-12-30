import type { Transition, Variants } from "framer-motion";

/**
 * Centralized motion tokens for Thirukailash Portfolio & Admin CMS.
 * Keeping all timing, easing, and stagger values here ensures consistency
 * across every page and makes tuning simple once the live reference site
 * inspection is completed.
 */
export const MOTION_EASE = {
  /** Refined architectural deceleration for reveals and entrances */
  out: [0.22, 1, 0.36, 1] as const,
  /** Crisp snappy deceleration for UI controls and Admin CMS */
  snappy: [0.25, 0.46, 0.45, 0.94] as const,
  /** Smooth symmetric curve for curtains and overlays */
  inOut: [0.65, 0, 0.35, 1] as const,
};

export const MOTION_DURATION = {
  instant: 0.16,
  fast: 0.24,
  normal: 0.48,
  slow: 0.68,
  image: 0.78,
};

export const MOTION_SPRING: Record<string, Transition> = {
  soft: { type: "spring", stiffness: 260, damping: 28, mass: 0.9 },
  snappy: { type: "spring", stiffness: 420, damping: 34, mass: 0.8 },
  indicator: { type: "spring", stiffness: 380, damping: 32 },
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: "some" as const,
};

export const staggerContainer = (stagger = 0.06, delayChildren = 0.04): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.normal,
      ease: MOTION_EASE.out,
    },
  },
};

export const scaleFadeItem: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.normal,
      ease: MOTION_EASE.out,
    },
  },
};

export const adminItemVariant: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.fast,
      ease: MOTION_EASE.snappy,
    },
  },
};
