"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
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
 * Subtle magnetic hover interaction for fine-pointer desktop devices.
 * Automatically stays inert on touch devices and prefers-reduced-motion.
 */
export function Magnetic({
  children,
  strength = 0.24,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.5 });
  const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.5 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (finePointer && !reduced) {
      const raf = window.requestAnimationFrame(() => setEnabled(true));
      return () => window.cancelAnimationFrame(raf);
    }
  }, []);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    x.set(relX * strength);
    y.set(relY * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={enabled ? { x, y } : undefined}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Refined electric-cyan dot + soft blue ring cursor follower for desktop pointers only.
 * Disabled automatically on touch devices, Admin CMS routes, and reduced-motion.
 */
export function CustomCursor() {
  const [active, setActive] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const mouseX = useSpring(-100, { stiffness: 420, damping: 32, mass: 0.4 });
  const mouseY = useSpring(-100, { stiffness: 420, damping: 32, mass: 0.4 });
  const ringX = useSpring(-100, { stiffness: 180, damping: 24, mass: 0.7 });
  const ringY = useSpring(-100, { stiffness: 180, damping: 24, mass: 0.7 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!finePointer || reduced) return;

    const raf = window.requestAnimationFrame(() => setActive(true));

    const onMove = (e: MouseEvent) => {
      setVisible(true);
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      ringX.set(e.clientX);
      ringY.set(e.clientY);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest("a, button, [role='button'], [data-cursor='expand'], input, textarea, select");
      setHovering(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [mouseX, mouseY, ringX, ringY]);

  if (!active) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95] hidden lg:block">
      {/* Outer ring */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: hovering ? 1.85 : 1,
          opacity: visible ? (hovering ? 0.85 : 0.45) : 0,
          borderColor: hovering ? "#00E5FF" : "#0066FF",
        }}
        transition={{ duration: 0.2, ease: MOTION_EASE.snappy }}
        className="fixed -top-4 -left-4 w-8 h-8 rounded-full border will-change-transform"
      />
      {/* Precision center dot */}
      <motion.div
        style={{ x: mouseX, y: mouseY }}
        animate={{
          scale: hovering ? 0.45 : 1,
          opacity: visible ? 1 : 0,
        }}
        transition={{ duration: 0.16 }}
        className="fixed -top-1 -left-1 w-2 h-2 rounded-full bg-[#00E5FF] shadow-[0_0_10px_#00E5FF] will-change-transform"
      />
    </div>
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
