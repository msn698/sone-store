"use client";

import { AnimatePresence, motion } from "motion/react";
import { useUi } from "@/lib/ui";

/** The added product's thumbnail arcs from where it was to the bag icon. */
export function FlyToBag() {
  const fly = useUi((s) => s.fly);
  const clear = useUi((s) => s.clearFly);
  const target = typeof document !== "undefined" ? document.getElementById("bag-target")?.getBoundingClientRect() : undefined;
  return (
    <AnimatePresence>
      {fly && target && (
        <motion.img
          key={fly.id}
          src={fly.src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[70] rounded-xl object-contain"
          style={{ width: 120, height: 150 }}
          initial={{
            x: fly.from.left + fly.from.width / 2 - 60,
            y: fly.from.top + fly.from.height / 2 - 75,
            scale: Math.min(1.6, fly.from.width / 120),
            opacity: 0.95,
          }}
          animate={{
            x: [fly.from.left + fly.from.width / 2 - 60, (fly.from.left + target.left) / 2 - 40, target.left + target.width / 2 - 60],
            y: [fly.from.top + fly.from.height / 2 - 75, Math.min(fly.from.top, target.top) - 80, target.top + target.height / 2 - 75],
            scale: [Math.min(1.6, fly.from.width / 120), 0.7, 0.12],
            opacity: [0.95, 1, 0.4],
          }}
          transition={{ duration: 0.75, ease: [0.5, 0, 0.2, 1], times: [0, 0.45, 1] }}
          onAnimationComplete={() => {
            clear();
            document.getElementById("bag-target")?.animate([{ scale: 1 }, { scale: 1.18 }, { scale: 1 }], { duration: 380, easing: "cubic-bezier(.22,1.25,.36,1)" });
          }}
        />
      )}
    </AnimatePresence>
  );
}
