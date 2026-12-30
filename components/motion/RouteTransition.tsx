"use client";

import React from "react";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";

/**
 * Wraps route content inside PublicLayout or AdminLayoutClient so fixed chrome
 * (Navbar / Footer / Sidebar) stays steady while new route content enters smoothly.
 * Avoids initial SSR flash by animating subtle opacity + transform only on navigation.
 */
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
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DURATION.normal, ease: MOTION_EASE.out }}
    >
      {children}
    </motion.div>
  );
}
