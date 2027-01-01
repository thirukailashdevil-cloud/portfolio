"use client";

import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { MOTION_DURATION, MOTION_EASE, VIEWPORT_ONCE } from "@/lib/motion";

/**
 * Letter-by-letter or word-by-word masked typographic reveal.
 * Keeps full accessible text via aria-label on the wrapper for SEO & screen readers.
 */
export function SplitText({
  text,
  className = "",
  charClassName = "",
  mode = "letters",
  trigger = "view",
  delay = 0,
  stagger = 0.028,
}: {
  text: string;
  className?: string;
  charClassName?: string;
  mode?: "letters" | "words";
  trigger?: "mount" | "view";
  delay?: number;
  stagger?: number;
}) {
  const units = mode === "words" ? text.split(/(\s+)/) : Array.from(text);

  const animProps =
    trigger === "mount"
      ? { initial: "hidden", animate: "visible" }
      : { initial: "hidden", whileInView: "visible", viewport: VIEWPORT_ONCE };

  return (
    <span className={`inline-block ${className}`} aria-label={text}>
      <motion.span
        aria-hidden="true"
        className="inline"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: stagger,
              delayChildren: delay,
            },
          },
        }}
        {...animProps}
      >
        {units.map((unit, idx) => {
          if (unit.trim() === "") {
            return <span key={`sp-${idx}`}>{unit === " " ? "\u00A0" : unit}</span>;
          }
          return (
            <span
              key={`${unit}-${idx}`}
              className="inline-block overflow-hidden align-bottom"
            >
              <motion.span
                className={`inline-block ${charClassName}`}
                variants={{
                  hidden: { y: "110%", opacity: 0 },
                  visible: {
                    y: "0%",
                    opacity: 1,
                    transition: {
                      duration: MOTION_DURATION.normal,
                      ease: MOTION_EASE.out,
                    },
                  },
                }}
              >
                {unit}
              </motion.span>
            </span>
          );
        })}
      </motion.span>
    </span>
  );
}

/**
 * Subtle scroll-linked ambient light orbs behind public pages (GPU transforms only).
 */
export function AmbientParallaxBg() {
  const { scrollYProgress } = useScroll();
  const orbOneY = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const orbTwoY = useTransform(scrollYProgress, [0, 1], [0, 180]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden hidden sm:block"
    >
      <motion.div
        style={{ y: orbOneY }}
        className="absolute -top-32 right-[8%] w-[520px] h-[520px] rounded-full bg-[#0066FF]/10 blur-[140px] will-change-transform"
      />
      <motion.div
        style={{ y: orbTwoY }}
        className="absolute top-[45%] -left-24 w-[460px] h-[460px] rounded-full bg-[#00E5FF]/6 blur-[140px] will-change-transform"
      />
    </div>
  );
}
