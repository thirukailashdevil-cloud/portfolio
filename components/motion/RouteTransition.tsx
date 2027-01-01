"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";

export function RouteTransition({
  children,
  variant = "public",
}: {
  children: React.ReactNode;
  variant?: "public" | "admin";
}) {
  const pathname = usePathname();

  if (variant === "admin") {
    return (
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE.snappy }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.56, ease: MOTION_EASE.out }}
    >
      {children}
    </motion.div>
  );
}
