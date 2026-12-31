"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  MOTION_DURATION,
  MOTION_EASE,
  VIEWPORT_ONCE,
  fadeUpItem,
  staggerContainer,
} from "@/lib/motion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
  duration?: number;
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
  distance = 22,
  duration = MOTION_DURATION.normal,
}: RevealProps) {
  const offset =
    direction === "up"
      ? { y: distance, x: 0 }
      : direction === "down"
      ? { y: -distance, x: 0 }
      : direction === "left"
      ? { x: distance, y: 0 }
      : direction === "right"
      ? { x: -distance, y: 0 }
      : { x: 0, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: MOTION_EASE.out }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MaskReveal({
  children,
  className = "",
  delay = 0,
  duration = MOTION_DURATION.image,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, clipPath: "inset(8% 0% 0% 0% round 24px)", scale: 1.02 }}
      whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 24px)", scale: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: MOTION_EASE.out }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function TextReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: MOTION_DURATION.slow, delay, ease: MOTION_EASE.out }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function StaggerGrid({
  children,
  className = "",
  stagger = 0.06,
  delayChildren = 0.04,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  return (
    <motion.div
      variants={staggerContainer(stagger, delayChildren)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={fadeUpItem} className={className}>
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked vertical timeline spine that fills as the visitor scrolls through
 * career/education milestones. Pure GPU transform (scaleY).
 */
export function TimelineSpine({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 60%"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={containerRef} className={`relative ml-4 sm:ml-6 pl-6 sm:pl-8 ${className}`}>
      {/* Static track */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-2 bottom-2 w-[2px] bg-border rounded-full"
      />
      {/* Animated fill track */}
      <motion.div
        aria-hidden="true"
        style={{ scaleY }}
        className="absolute left-0 top-2 bottom-2 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#0066FF] via-[#00E5FF] to-[#0066FF]"
      />
      {children}
    </div>
  );
}
