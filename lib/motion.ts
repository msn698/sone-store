import type { Transition } from "motion/react";

/**
 * Sone motion language.
 * impulse: fast attack, ~2% overshoot, settles like a driver cone. All UI.
 * sweep: the ease used for route changes and wipes.
 */
export const impulse: Transition = { type: "spring", stiffness: 420, damping: 30, mass: 0.8 };
export const impulseSoft: Transition = { type: "spring", stiffness: 260, damping: 28 };
export const sweep: Transition = { duration: 0.6, ease: [0.65, 0, 0.35, 1] };
export const outSoft: Transition = { duration: 0.5, ease: [0.16, 1, 0.3, 1] };

export const rise = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};
