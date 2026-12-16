import type { Transition } from 'motion/react';

/**
 * Shared SunCell Load Studio motion system:
 * - Controlled cubic-bezier curves (no exaggerated bounce or rotation)
 * - Outer panel expansion (450-650ms) -> subtle header reveal -> sequential card-deal stagger
 * - Smooth progressive fold-collapse without abrupt unmounts
 */
export const STUDIO_EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const STUDIO_EASE_FOLD = [0.4, 0, 0.2, 1] as const;

export const PANEL_OPEN_DURATION = 0.52;
export const PANEL_CLOSE_DURATION = 0.36;
export const CARD_FIRST_DELAY = 0.11;
export const CARD_STAGGER = 0.075;
export const CARD_SETTLE_DURATION = 0.24;

export function getCardDealDelay(
  index: number,
  baseDelay = CARD_FIRST_DELAY,
  stagger = CARD_STAGGER
): number {
  const clampedPrimary = Math.min(index, 7);
  const overflow = Math.max(0, index - 7);
  return Number((baseDelay + clampedPrimary * stagger + overflow * 0.028).toFixed(3));
}

export function getCardDealInitial(reducedMotion: boolean | null) {
  if (reducedMotion) {
    return { opacity: 0 };
  }
  return {
    opacity: 0,
    y: 12,
    scale: 0.965,
  };
}

export function getCardDealAnimate(
  index: number,
  reducedMotion: boolean | null,
  baseDelay = CARD_FIRST_DELAY,
  stagger = CARD_STAGGER
) {
  if (reducedMotion) {
    return {
      opacity: 1,
      transition: { duration: 0.14 } as Transition,
    };
  }
  return {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: CARD_SETTLE_DURATION,
      delay: getCardDealDelay(index, baseDelay, stagger),
      ease: STUDIO_EASE_OUT,
    } as Transition,
  };
}

export function getCardDealExit(reducedMotion: boolean | null) {
  if (reducedMotion) {
    return {
      opacity: 0,
      transition: { duration: 0.1 } as Transition,
    };
  }
  return {
    opacity: 0,
    y: -4,
    scale: 0.985,
    transition: {
      duration: 0.16,
      ease: STUDIO_EASE_FOLD,
    } as Transition,
  };
}

export function getHeaderRevealProps(reducedMotion: boolean | null) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.12 } as Transition },
      exit: { opacity: 0, transition: { duration: 0.1 } as Transition },
    };
  }
  return {
    initial: { opacity: 0, y: 7 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.24,
        delay: 0.05,
        ease: STUDIO_EASE_OUT,
      } as Transition,
    },
    exit: {
      opacity: 0,
      y: -3,
      transition: {
        duration: 0.14,
        ease: STUDIO_EASE_FOLD,
      } as Transition,
    },
  };
}

export function getDockPanelProps(
  reducedMotion: boolean | null,
  origin: string
) {
  if (reducedMotion) {
    return {
      style: { transformOrigin: origin },
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.14 } as Transition },
      exit: { opacity: 0, transition: { duration: 0.12 } as Transition },
    };
  }
  return {
    style: { transformOrigin: origin },
    initial: {
      opacity: 0,
      scale: 0.96,
      y: -4,
      clipPath: 'inset(0% 0% 90% 0% round 12px)',
    },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      clipPath: 'inset(0% 0% 0% 0% round 12px)',
      transition: {
        duration: PANEL_OPEN_DURATION,
        ease: STUDIO_EASE_OUT,
        clipPath: { duration: PANEL_OPEN_DURATION, ease: STUDIO_EASE_OUT },
        opacity: { duration: 0.24, ease: STUDIO_EASE_OUT },
      } as Transition,
    },
    exit: {
      opacity: 0,
      scale: 0.955,
      y: -4,
      clipPath: 'inset(0% 0% 90% 0% round 12px)',
      pointerEvents: 'none' as const,
      transition: {
        duration: PANEL_CLOSE_DURATION,
        ease: STUDIO_EASE_FOLD,
        opacity: { duration: 0.26, delay: 0.06, ease: STUDIO_EASE_FOLD },
      } as Transition,
    },
  };
}

export function getChipProps(reducedMotion: boolean | null) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.12 } as Transition },
      exit: { opacity: 0, transition: { duration: 0.1 } as Transition },
    };
  }
  return {
    initial: { opacity: 0, scale: 0.94, y: -3 },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.26,
        delay: 0.12,
        ease: STUDIO_EASE_OUT,
      } as Transition,
    },
    exit: {
      opacity: 0,
      scale: 0.94,
      y: -2,
      pointerEvents: 'none' as const,
      transition: {
        duration: 0.16,
        ease: STUDIO_EASE_FOLD,
      } as Transition,
    },
  };
}

export function getAccordionProps(reducedMotion: boolean | null) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.12 } as Transition },
      exit: { opacity: 0, transition: { duration: 0.1 } as Transition },
    };
  }
  return {
    initial: { opacity: 0, height: 0 },
    animate: {
      opacity: 1,
      height: 'auto',
      transition: {
        height: { duration: 0.42, ease: STUDIO_EASE_OUT },
        opacity: { duration: 0.24, delay: 0.04, ease: STUDIO_EASE_OUT },
      } as Transition,
    },
    exit: {
      opacity: 0,
      height: 0,
      transition: {
        height: { duration: 0.3, ease: STUDIO_EASE_FOLD },
        opacity: { duration: 0.16, ease: STUDIO_EASE_FOLD },
      } as Transition,
    },
  };
}

export interface PopoverFlipCustom {
  scaleX: number;
  scaleY: number;
}

export interface ReverseCardDealCustom {
  index: number;
  total: number;
  isHeader?: boolean;
}

export function getPopoverFlipVariants(reducedMotion: boolean | null) {
  if (reducedMotion) {
    return {
      closed: {
        opacity: 0,
        pointerEvents: 'none' as const,
        transition: { duration: 0.12 },
      },
      open: {
        opacity: 1,
        pointerEvents: 'auto' as const,
        transition: { duration: 0.14 },
      },
    };
  }
  return {
    closed: (custom: PopoverFlipCustom = { scaleX: 0.13, scaleY: 0.125 }) => ({
      opacity: 0,
      scaleX: custom.scaleX,
      scaleY: custom.scaleY,
      borderRadius: 180,
      pointerEvents: 'none' as const,
      transition: {
        scaleX: { duration: 0.42, delay: 0.11, ease: STUDIO_EASE_FOLD },
        scaleY: { duration: 0.42, delay: 0.11, ease: STUDIO_EASE_FOLD },
        borderRadius: { duration: 0.4, delay: 0.11, ease: STUDIO_EASE_FOLD },
        opacity: { duration: 0.22, delay: 0.28, ease: STUDIO_EASE_FOLD },
      },
    }),
    open: {
      opacity: 1,
      scaleX: 1,
      scaleY: 1,
      borderRadius: 24,
      pointerEvents: 'auto' as const,
      transition: {
        scaleX: { duration: 0.5, ease: STUDIO_EASE_OUT },
        scaleY: { duration: 0.5, ease: STUDIO_EASE_OUT },
        borderRadius: { duration: 0.48, ease: STUDIO_EASE_OUT },
        opacity: { duration: 0.18, ease: STUDIO_EASE_OUT },
      },
    },
  };
}

export function getReverseCardDealVariants(reducedMotion: boolean | null) {
  if (reducedMotion) {
    return {
      closed: { opacity: 0, transition: { duration: 0.1 } },
      open: { opacity: 1, transition: { duration: 0.14 } },
    };
  }
  return {
    closed: ({ index, total, isHeader }: ReverseCardDealCustom) => {
      const reverseIdx = Math.max(0, total - 1 - index);
      return {
        opacity: 0,
        y: isHeader ? 6 : 10,
        scale: isHeader ? 0.98 : 0.96,
        transition: {
          duration: 0.16,
          delay: Number((reverseIdx * 0.042).toFixed(3)),
          ease: STUDIO_EASE_FOLD,
        },
      };
    },
    open: ({ index }: ReverseCardDealCustom) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: CARD_SETTLE_DURATION,
        delay: getCardDealDelay(index, 0.1, 0.075),
        ease: STUDIO_EASE_OUT,
      },
    }),
  };
}
