"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { RTLogo } from "@/components/ui/RTLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion";
import { BRAND_NAME } from "@/lib/branding";
import type { SocialLink } from "@/lib/db/types";
import {
  Mail,
  MapPin,
  Github,
  Linkedin,
  Instagram,
  Facebook,
  ExternalLink,
} from "lucide-react";

const NAV_ITEMS = [
  { num: "01", name: "Home", href: "/" },
  { num: "02", name: "About", href: "/about" },
  { num: "03", name: "Projects", href: "/projects" },
  { num: "04", name: "Gallery", href: "/gallery" },
  { num: "05", name: "Skills", href: "/skills" },
  { num: "06", name: "Resume", href: "/resume" },
  { num: "07", name: "Experience", href: "/experience" },
  { num: "08", name: "Achievements", href: "/achievements" },
  { num: "09", name: "Contact", href: "/contact" },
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
    const handleScroll = () => setScrolled(window.scrollY > 18);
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
    if (lower.includes("mail") || lower.includes("email")) return <Mail className="w-4 h-4" />;
    return <ExternalLink className="w-4 h-4" />;
  };

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.42, ease: MOTION_EASE.out }}
        className={`fixed top-0 left-0 right-0 z-[70] transition-all duration-300 ${
          scrolled || menuOpen
            ? "bg-background/80 backdrop-blur-2xl border-b border-border py-2.5"
            : "bg-background/35 backdrop-blur-md border-b border-transparent py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center justify-between gap-4">
            {/* Left: Enlarged logo with NO adjacent brand name */}
            <RTLogo href="/" showWordmark={false} />

            {/* Center: Clean borderless single-line nav row matching the video */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-6 xl:gap-7 absolute left-1/2 -translate-x-1/2"
            >
              {NAV_ITEMS.filter((item) => item.name !== "Achievements").map((item) => {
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
                    className={`relative py-1.5 text-xs xl:text-[13px] font-medium whitespace-nowrap transition-colors duration-200 ${
                      isActive
                        ? "text-foreground font-semibold"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    <span>{item.name}</span>
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-underline"
                        transition={MOTION_SPRING.indicator}
                        style={{
                          background:
                            "linear-gradient(90deg, var(--accent) 0%, var(--primary) 50%, var(--violet) 100%)",
                        }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full"
                      />
                    )}
                  </TransitionLink>
                );
              })}
            </nav>

            {/* Right: Mobile/tablet ThemeToggle + subtle spacer on desktop (theme floats cleanly below header) */}
            <div className="flex items-center gap-2.5">
              <div className="lg:hidden">
                <ThemeToggle />
              </div>

              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="lg:hidden relative inline-flex items-center justify-center w-9 h-9 rounded-xl border border-border bg-card/85 backdrop-blur-md text-foreground hover:border-[#00E5FF]/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] transition-colors"
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={menuOpen}
              >
                <span className="relative w-4 h-3.5 flex flex-col justify-between">
                  <motion.span
                    animate={
                      menuOpen
                        ? { rotate: 45, y: 6, backgroundColor: "#00E5FF" }
                        : { rotate: 0, y: 0, backgroundColor: "currentColor" }
                    }
                    transition={{ duration: 0.25, ease: MOTION_EASE.inOut }}
                    className="block w-4 h-[2px] rounded-full origin-center"
                  />
                  <motion.span
                    animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.16 }}
                    className="block w-3 h-[2px] rounded-full bg-current ml-auto"
                  />
                  <motion.span
                    animate={
                      menuOpen
                        ? { rotate: -45, y: -6, backgroundColor: "#00E5FF" }
                        : { rotate: 0, y: 0, backgroundColor: "currentColor" }
                    }
                    transition={{ duration: 0.25, ease: MOTION_EASE.inOut }}
                    className="block w-4 h-[2px] rounded-full origin-center"
                  />
                </span>
              </button>

              {/* Desktop subtle spacer balancing centered nav */}
              <div className="hidden lg:block w-10" aria-hidden="true" />
            </div>
          </div>
        </div>
      </motion.header>

      {/* Spacious Full-Screen Mobile Navigation Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="fullscreen-nav-overlay"
            initial={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.85 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.85 }}
            transition={{ duration: 0.44, ease: MOTION_EASE.inOut }}
            className="fixed inset-0 z-[65] bg-background/97 backdrop-blur-2xl pt-24 pb-10 px-6 sm:px-10 overflow-y-auto flex flex-col justify-between"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="max-w-3xl w-full mx-auto space-y-6 my-auto">
              <nav aria-label="Mobile menu" className="space-y-1.5">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  return (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{
                        duration: 0.34,
                        delay: 0.05 + idx * 0.03,
                        ease: MOTION_EASE.out,
                      }}
                    >
                      <TransitionLink
                        href={item.href}
                        transitionLabel={item.name}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-baseline gap-4 py-1.5 focus:outline-none"
                      >
                        <span
                          className={`text-xs font-mono tracking-widest ${
                            isActive ? "text-[#00E5FF]" : "text-muted group-hover:text-[#00E5FF]"
                          }`}
                        >
                          {item.num}
                        </span>
                        <span
                          className={`text-3xl sm:text-4xl font-black tracking-tight transition-transform duration-200 group-hover:translate-x-2 ${
                            isActive ? "text-brand-gradient" : "text-foreground"
                          }`}
                        >
                          {item.name}
                        </span>
                      </TransitionLink>
                    </motion.div>
                  );
                })}
              </nav>

              <div className="pt-6 border-t border-border space-y-3 text-sm text-muted">
                <p className="font-mono text-xs uppercase tracking-widest text-[#00E5FF]">
                  {BRAND_NAME} — {tagline}
                </p>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0066FF]" />
                  <span>{location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#00E5FF]" />
                  <a href={`mailto:${email}`} className="hover:text-[#00E5FF] break-all">
                    {email}
                  </a>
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
                        className="p-2.5 rounded-xl border border-border bg-card text-muted hover:text-[#00E5FF] hover:border-[#00E5FF]/50 transition-all"
                      >
                        {getSocialIcon(link.icon || link.platform)}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
