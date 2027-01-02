"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Link, { type LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { MOTION_EASE } from "@/lib/motion";
import { BRAND_NAME } from "@/lib/branding";

interface TransitionContextValue {
  navigate: (href: string, label?: string) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigate: () => {},
  isTransitioning: false,
});

const ROUTE_LABELS: Record<string, string> = {
  "/": "HOME",
  "/about": "ABOUT ME",
  "/projects": "PROJECTS",
  "/gallery": "GALLERY",
  "/skills": "SKILLS",
  "/experience": "EXPERIENCE",
  "/achievements": "ACHIEVEMENTS",
  "/resume": "RESUME",
  "/contact": "CONTACT",
};

function getRouteLabel(href: string, explicit?: string): string {
  if (explicit) return explicit.toUpperCase();
  const clean = href.split("?")[0].split("#")[0];
  if (ROUTE_LABELS[clean]) return ROUTE_LABELS[clean];
  if (clean.startsWith("/projects/")) return "CASE STUDY";
  return BRAND_NAME;
}

/**
 * Coordinates full-screen curtain page transitions across all public routes.
 * Preserves browser back/forward navigation, direct URL loads, and instant
 * fallback if navigation takes longer than expected.
 */
export function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [curtainState, setCurtainState] = useState<"idle" | "covering" | "revealing">("idle");
  const [targetLabel, setTargetLabel] = useState<string>(BRAND_NAME);
  const pendingHrefRef = useRef<string | null>(null);
  const pushTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    if (safetyTimerRef.current) window.clearTimeout(safetyTimerRef.current);
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    pushTimerRef.current = null;
    safetyTimerRef.current = null;
    revealTimerRef.current = null;
  }, []);

  const triggerReveal = useCallback(() => {
    pendingHrefRef.current = null;
    if (safetyTimerRef.current) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    setCurtainState("revealing");
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    revealTimerRef.current = window.setTimeout(() => {
      setCurtainState("idle");
    }, 560);
  }, []);

  // Reveal curtain once Next.js commits the new pathname
  useEffect(() => {
    if (curtainState === "covering" && pendingHrefRef.current) {
      const targetClean = pendingHrefRef.current.split("?")[0].split("#")[0];
      if (pathname === targetClean) {
        const raf = window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: "auto" });
          triggerReveal();
        });
        return () => window.cancelAnimationFrame(raf);
      }
    }
  }, [pathname, curtainState, triggerReveal]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const navigate = useCallback(
    (href: string, label?: string) => {
      if (!href) return;
      const cleanHref = href.split("?")[0].split("#")[0];

      // Same route or admin routes navigate normally without blocking curtain
      if (
        cleanHref === pathname ||
        cleanHref.startsWith("/admin") ||
        pathname.startsWith("/admin")
      ) {
        router.push(href);
        return;
      }

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reduced) {
        router.push(href);
        return;
      }

      clearTimers();
      pendingHrefRef.current = href;
      setTargetLabel(getRouteLabel(href, label));
      setCurtainState("covering");

      // Push route once curtain fully covers viewport
      pushTimerRef.current = window.setTimeout(() => {
        router.push(href);
      }, 340);

      // Safety fallback ensures a slow route never traps the screen
      safetyTimerRef.current = window.setTimeout(() => {
        triggerReveal();
      }, 1400);
    },
    [clearTimers, pathname, router, triggerReveal]
  );

  return (
    <TransitionContext.Provider
      value={{
        navigate,
        isTransitioning: curtainState !== "idle",
      }}
    >
      {children}

      {/* Full-Screen Coordinated Transition Curtain */}
      <AnimatePresence>
        {curtainState !== "idle" && (
          <motion.div
            key="page-transition-curtain"
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            animate={
              curtainState === "covering"
                ? { scaleY: 1, transformOrigin: "bottom" }
                : { scaleY: 0, transformOrigin: "top" }
            }
            exit={{ scaleY: 0, transformOrigin: "top" }}
            transition={{ duration: 0.44, ease: MOTION_EASE.inOut }}
            className="fixed inset-0 z-[110] bg-black flex flex-col items-center justify-center pointer-events-none will-change-transform"
          >
            {/* Active Theme accent borders */}
            <div
              style={{
                background:
                  "linear-gradient(90deg, var(--accent) 0%, var(--primary) 50%, var(--violet) 100%)",
              }}
              className="absolute top-0 inset-x-0 h-[2px]"
            />
            <div
              style={{
                background:
                  "linear-gradient(90deg, var(--accent) 0%, var(--primary) 50%, var(--violet) 100%)",
              }}
              className="absolute bottom-0 inset-x-0 h-[2px]"
            />
            <div
              style={{
                background:
                  "radial-gradient(circle, rgba(var(--accent-rgb), 0.16) 0%, rgba(var(--primary-rgb), 0.12) 45%, rgba(var(--violet-rgb), 0.16) 100%)",
              }}
              className="absolute w-[440px] h-[220px] rounded-full blur-[100px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: curtainState === "covering" ? 1 : 0, y: curtainState === "covering" ? 0 : -12 }}
              transition={{ duration: 0.24, delay: curtainState === "covering" ? 0.12 : 0 }}
              className="relative z-10 text-center space-y-2 px-6"
            >
              <span className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#8B949E] block">
                {BRAND_NAME}
              </span>
              <span className="text-2xl sm:text-4xl font-black tracking-[0.16em] text-brand-gradient block">
                {targetLabel}
              </span>
              <div
                style={{
                  background:
                    "linear-gradient(90deg, var(--accent) 0%, var(--primary) 50%, var(--violet) 100%)",
                }}
                className="w-20 h-[2px] mx-auto rounded-full"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(TransitionContext);
}

type TransitionLinkProps = LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    transitionLabel?: string;
  };

/**
 * Drop-in replacement for next/link that triggers the full-screen transition curtain
 * for internal public navigation while preserving normal browser modifier-click behavior.
 */
export function TransitionLink({
  href,
  onClick,
  transitionLabel,
  target,
  ...rest
}: TransitionLinkProps) {
  const { navigate } = usePageTransition();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (target && target !== "_self") return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const hrefStr = typeof href === "string" ? href : href.pathname || "";
    if (
      !hrefStr ||
      hrefStr.startsWith("#") ||
      hrefStr.startsWith("http://") ||
      hrefStr.startsWith("https://") ||
      hrefStr.startsWith("mailto:") ||
      hrefStr.startsWith("tel:") ||
      hrefStr.startsWith("/admin")
    ) {
      return;
    }

    e.preventDefault();
    navigate(hrefStr, transitionLabel);
  };

  return <Link href={href} target={target} onClick={handleClick} {...rest} />;
}
