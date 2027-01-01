"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { RTLogo } from "@/components/ui/RTLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import { Magnetic } from "@/components/motion/PremiumFX";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion";
import { BRAND_NAME } from "@/lib/branding";
import type { SocialLink } from "@/lib/db/types";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Github,
  Linkedin,
  Instagram,
  Facebook,
} from "lucide-react";

const NAV_ITEMS = [
  { num: "01", name: "Home", href: "/" },
  { num: "02", name: "About", href: "/about" },
  { num: "03", name: "Projects", href: "/projects" },
  { num: "04", name: "Skills", href: "/skills" },
  { num: "05", name: "Experience", href: "/experience" },
  { num: "06", name: "Achievements", href: "/achievements" },
  { num: "07", name: "Resume", href: "/resume" },
  { num: "08", name: "Contact", href: "/contact" },
];

export function Navbar({
  socialLinks = [],
  email = "thirukailashdevil@gmail.com",
  location = "Chennai, Tamil Nadu, India",
  tagline = "Discipline Beyond Code",
}: {
  socialLinks?: SocialLink[];
  email?: string;
  location?: string;
  tagline?: string;
}) {
  const pathname = usePathname();
  const { stop, start } = useSmoothScroll();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      start();
      document.body.style.overflow = "";
      return;
    }
    stop();
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      start();
    };
  }, [menuOpen, start, stop]);

  const getSocialIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("github")) return <Github className="w-4 h-4" />;
    if (lower.includes("linkedin")) return <Linkedin className="w-4 h-4" />;
    if (lower.includes("instagram")) return <Instagram className="w-4 h-4" />;
    if (lower.includes("facebook")) return <Facebook className="w-4 h-4" />;
    return <Mail className="w-4 h-4" />;
  };

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: MOTION_EASE.out }}
        className={`fixed top-0 left-0 right-0 z-[70] transition-all duration-300 ${
          scrolled || menuOpen
            ? "bg-background/85 backdrop-blur-2xl border-b border-border shadow-[0_10px_40px_-20px_rgba(0,102,255,0.28)] py-3"
            : "bg-transparent py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <RTLogo href="/" showWordmark={false} />

            {/* Desktop quick nav pill */}
            <nav
              aria-label="Primary navigation"
              className="hidden xl:flex items-center gap-0.5 bg-card/80 backdrop-blur-xl px-2 py-1.5 rounded-full border border-border"
            >
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <TransitionLink
                    key={item.name}
                    href={item.href}
                    transitionLabel={item.name}
                    prefetch={true}
                    className={`relative px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors duration-200 ${
                      isActive
                        ? "text-white font-semibold"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={MOTION_SPRING.indicator}
                        className="absolute inset-0 rounded-full bg-[#0066FF] shadow-[0_0_20px_-4px_rgba(0,102,255,0.75)] -z-10"
                      />
                    )}
                    <span className="relative z-10">{item.name}</span>
                  </TransitionLink>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <ThemeToggle />

              <Magnetic strength={0.18} className="hidden sm:inline-block">
                <TransitionLink
                  href="/contact"
                  transitionLabel="Contact"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl btn-electric hover:-translate-y-0.5 active:translate-y-0 group"
                >
                  <span>Get in Touch</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </TransitionLink>
              </Magnetic>

              {/* Animated Morphing Hamburger Button (opens full-screen overlay) */}
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="relative inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-border bg-card/85 backdrop-blur-md text-foreground hover:border-[#00E5FF]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] transition-colors"
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={menuOpen}
              >
                <span className="hidden sm:inline text-[11px] font-mono uppercase tracking-widest text-muted">
                  {menuOpen ? "Close" : "Menu"}
                </span>
                <span className="relative w-5 h-4 flex flex-col justify-between">
                  <motion.span
                    animate={
                      menuOpen
                        ? { rotate: 45, y: 7, backgroundColor: "#00E5FF" }
                        : { rotate: 0, y: 0, backgroundColor: "currentColor" }
                    }
                    transition={{ duration: 0.28, ease: MOTION_EASE.inOut }}
                    className="block w-5 h-[2px] rounded-full origin-center"
                  />
                  <motion.span
                    animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.18 }}
                    className="block w-3.5 h-[2px] rounded-full bg-current ml-auto"
                  />
                  <motion.span
                    animate={
                      menuOpen
                        ? { rotate: -45, y: -7, backgroundColor: "#00E5FF" }
                        : { rotate: 0, y: 0, backgroundColor: "currentColor" }
                    }
                    transition={{ duration: 0.28, ease: MOTION_EASE.inOut }}
                    className="block w-5 h-[2px] rounded-full origin-center"
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Spacious Full-Screen Navigation Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="fullscreen-nav-overlay"
            initial={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.8 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.8 }}
            transition={{ duration: 0.48, ease: MOTION_EASE.inOut }}
            className="fixed inset-0 z-[65] bg-black/97 backdrop-blur-2xl pt-24 pb-10 px-6 sm:px-10 lg:px-16 overflow-y-auto flex flex-col justify-between"
            role="dialog"
            aria-modal="true"
            aria-label="Full screen navigation"
          >
            {/* Ambient background glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/4 right-1/4 w-[480px] h-[480px] rounded-full bg-[#0066FF]/12 blur-[140px]"
            />

            <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center my-auto relative z-10">
              {/* Left: Giant Staggered Navigation Links */}
              <nav aria-label="Full screen menu" className="lg:col-span-8 space-y-1 sm:space-y-2">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -32 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{
                        duration: 0.38,
                        delay: 0.08 + idx * 0.04,
                        ease: MOTION_EASE.out,
                      }}
                    >
                      <TransitionLink
                        href={item.href}
                        transitionLabel={item.name}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-baseline gap-4 sm:gap-6 py-1.5 sm:py-2 focus:outline-none"
                      >
                        <span
                          className={`text-xs font-mono tracking-widest transition-colors ${
                            isActive ? "text-[#00E5FF]" : "text-[#8B949E] group-hover:text-[#00E5FF]"
                          }`}
                        >
                          {item.num}
                        </span>
                        <span
                          className={`text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight transition-all duration-300 group-hover:translate-x-3 ${
                            isActive
                              ? "text-[#00E5FF]"
                              : "text-white/90 group-hover:text-white"
                          }`}
                        >
                          {item.name}
                        </span>
                        {isActive && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#00E5FF] shadow-[0_0_12px_#00E5FF] self-center" />
                        )}
                      </TransitionLink>
                    </motion.div>
                  );
                })}
              </nav>

              {/* Right: Identity & Direct Connect Panel */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.42, delay: 0.25, ease: MOTION_EASE.out }}
                className="lg:col-span-4 space-y-6 border-t lg:border-t-0 lg:border-l border-white/10 pt-8 lg:pt-0 lg:pl-10"
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#00E5FF]">
                    {BRAND_NAME}
                  </span>
                  <p className="text-sm text-[#8B949E] leading-relaxed">
                    {tagline}
                  </p>
                </div>

                <div className="space-y-3 text-sm text-white/85">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#0066FF] shrink-0" />
                    <span>{location}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#00E5FF] shrink-0" />
                    <a
                      href={`mailto:${email}`}
                      className="hover:text-[#00E5FF] transition-colors animated-underline break-all"
                    >
                      {email}
                    </a>
                  </div>
                </div>

                {socialLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {socialLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                        rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                        aria-label={link.platform}
                        className="p-2.5 rounded-xl border border-white/10 bg-[#0D1117] text-[#8B949E] hover:text-[#00E5FF] hover:border-[#00E5FF]/50 transition-all"
                      >
                        {getSocialIcon(link.icon || link.platform)}
                      </a>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>

            <div className="max-w-7xl w-full mx-auto pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#8B949E] relative z-10">
              <span>© {new Date().getFullYear()} {BRAND_NAME}</span>
              <span>Press ESC to close</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
