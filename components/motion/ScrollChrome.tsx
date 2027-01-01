"use client";

import React, { useEffect, useState } from "react";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";
import { Magnetic } from "@/components/motion/PremiumFX";

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[80] origin-left bg-gradient-to-r from-[#0066FF] via-[#00E5FF] to-[#0066FF] pointer-events-none shadow-[0_0_12px_rgba(0,229,255,0.65)]"
      style={{ scaleX }}
    />
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed bottom-6 right-6 z-40">
          <Magnetic strength={0.28}>
            <motion.button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              initial={{ opacity: 0, y: 16, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.9 }}
              transition={{ duration: 0.24, ease: MOTION_EASE.out }}
              whileTap={{ scale: 0.92 }}
              aria-label="Back to top"
              title="Back to top"
              className="w-11 h-11 rounded-2xl border border-white/15 bg-[#0D1117]/90 backdrop-blur-xl text-white shadow-[0_12px_32px_-12px_rgba(0,102,255,0.55)] hover:border-[#00E5FF]/70 hover:text-[#00E5FF] flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          </Magnetic>
        </div>
      )}
    </AnimatePresence>
  );
}
