"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MOTION_EASE } from "@/lib/motion";
import { useThemeConfig } from "@/components/theme/ThemeConfigProvider";

const emptySubscribe = () => () => {};

export function ThemeToggle({
  className = "",
  forceVisible = false,
}: {
  className?: string;
  forceVisible?: boolean;
}) {
  const { setTheme, resolvedTheme } = useTheme();
  const { themeConfig } = useThemeConfig();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!forceVisible && !themeConfig.allow_theme_switch) {
    return null;
  }

  if (!mounted) {
    return (
      <div
        className={`w-9 h-9 rounded-xl border border-border bg-card/50 flex items-center justify-center opacity-70 ${className}`}
      >
        <span className="w-4 h-4" />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.94 }}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={`relative w-9 h-9 flex items-center justify-center rounded-xl border border-border bg-card/80 backdrop-blur-md text-foreground hover:border-[var(--accent)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] overflow-hidden ${className}`}
      aria-label="Toggle theme"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            initial={{ rotate: -45, scale: 0.7, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 45, scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.18, ease: MOTION_EASE.snappy }}
          >
            <Sun className="w-4 h-4 text-[var(--accent-text)]" />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{ rotate: 45, scale: 0.7, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -45, scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.18, ease: MOTION_EASE.snappy }}
          >
            <Moon className="w-4 h-4 text-[var(--primary-text)]" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
