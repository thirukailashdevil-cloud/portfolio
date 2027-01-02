"use client";

import React, { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion";
import {
  ArrowLeft,
  Briefcase,
  Trophy,
  User,
  LayoutGrid,
  X,
} from "lucide-react";

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Projects & Work" | "Achievements" | "Personal";
  imageUrl: string;
  href?: string;
}

const TABS = [
  { key: "All", label: "All", Icon: LayoutGrid },
  { key: "Projects & Work", label: "Projects & Work", Icon: Briefcase },
  { key: "Achievements", label: "Achievements", Icon: Trophy },
  { key: "Personal", label: "Profile & Moments", Icon: User },
] as const;

/**
 * Mirrors the video's "My Collections" sub-page (/gallery):
 *  - Clean header with "My Collections" | horizontal tabbed underline switcher | "← Back To Portfolio"
 *  - Smooth animated masonry/grid layout + lightbox viewer using ONLY real Supabase media.
 */
export function GalleryCollections({ items }: { items: GalleryItem[] }) {
  const [activeTab, setActiveTab] = useState<string>("All");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const visible = useMemo(() => {
    if (activeTab === "All") return items;
    return items.filter((item) => item.category === activeTab);
  }, [activeTab, items]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      {/* Sticky My Collections Top Bar matching sec_64.jpg */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-xl sm:text-2xl font-black tracking-tight shrink-0">
            <span className="text-foreground">My </span>
            <span className="text-violet-gradient">Collections</span>
          </h1>

          {/* Center Tabs */}
          <nav
            aria-label="Gallery collections"
            className="flex items-center gap-4 sm:gap-6 overflow-x-auto order-3 lg:order-2 w-full lg:w-auto pb-1 lg:pb-0"
          >
            {TABS.map(({ key, label, Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`relative inline-flex items-center gap-1.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active ? "text-[#8B5CF6]" : "text-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                  {active && (
                    <motion.span
                      layoutId="gallery-active-tab"
                      transition={MOTION_SPRING.indicator}
                      style={{
                        background:
                          "linear-gradient(90deg, var(--accent) 0%, var(--primary) 50%, var(--violet) 100%)",
                      }}
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 order-2 lg:order-3">
            <ThemeToggle />
            <TransitionLink
              href="/"
              transitionLabel="Home"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-foreground text-background text-xs font-bold hover:opacity-90 transition-opacity"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back To Portfolio</span>
            </TransitionLink>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {visible.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {visible.map((item) => (
                <motion.button
                  layout
                  key={item.id}
                  type="button"
                  onClick={() => setLightbox(item)}
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.28, ease: MOTION_EASE.out }}
                  className="group text-left rounded-2xl border border-border bg-card overflow-hidden elevated-card focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
                >
                  <div className="relative aspect-[16/11] w-full overflow-hidden bg-muted-background">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-text)]">
                      {item.category}
                    </span>
                    <h2 className="text-sm font-bold text-foreground line-clamp-1">
                      {item.title}
                    </h2>
                    <p className="text-xs text-muted line-clamp-1">{item.subtitle}</p>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="rounded-3xl border border-dashed border-border p-16 text-center space-y-2">
            <p className="text-sm font-semibold text-foreground">
              No visuals available in this collection yet.
            </p>
            <p className="text-xs text-muted">
              Upload project cover images, gallery frames, or certificates from the Admin CMS to populate this view.
            </p>
          </div>
        )}
      </main>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.title}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.24, ease: MOTION_EASE.out }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl border border-border bg-card text-foreground overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close image preview"
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-card/85 border border-border text-foreground hover:text-[var(--accent-text)]"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="relative aspect-[16/10] w-full bg-background-alt">
                <Image
                  src={lightbox.imageUrl}
                  alt={lightbox.title}
                  fill
                  className="object-contain"
                  sizes="100vw"
                />
              </div>
              <div className="p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-foreground text-base">{lightbox.title}</h3>
                  <p className="text-xs text-muted">{lightbox.subtitle}</p>
                </div>
                {lightbox.href && (
                  <TransitionLink
                    href={lightbox.href}
                    transitionLabel="Case Study"
                    onClick={() => setLightbox(null)}
                    className="px-4 py-2 rounded-xl btn-video-gradient text-xs font-bold"
                  >
                    Open Project
                  </TransitionLink>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
