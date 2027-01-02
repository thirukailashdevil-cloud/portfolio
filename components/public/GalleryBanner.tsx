"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { Reveal } from "@/components/motion/Reveal";
import { Images, ArrowRight } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

/**
 * Full-bleed atmospheric gallery teaser banner mirroring the video's
 * "My Gallery — A Journey Captured in Frames" section.
 */
export function GalleryBanner({
  coverImage,
  totalPhotos,
  headingPrefix = "My",
  headingAccent = "Gallery",
  bannerTitle = "A Journey Captured in Frames",
  buttonLabel = "View My Gallery",
}: {
  coverImage?: string | null;
  totalPhotos: number;
  headingPrefix?: string;
  headingAccent?: string;
  bannerTitle?: string;
  buttonLabel?: string;
}) {
  return (
    <section id="gallery" className="py-20 scroll-mt-20">
      <Reveal className="text-center mb-10 px-4">
        <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight">
          <span className="text-foreground">{headingPrefix} </span>
          <span className="text-violet-gradient">{headingAccent}</span>
        </h2>
      </Reveal>

      <Reveal>
        <div className="relative w-full min-h-[340px] sm:min-h-[420px] lg:min-h-[470px] overflow-hidden border-y border-border flex items-end group bg-gradient-to-br from-slate-900 via-zinc-900 to-black">
          {coverImage ? (
            <Image
              src={coverImage}
              alt="Portfolio Gallery Preview"
              fill
              sizes="100vw"
              className="object-cover grayscale contrast-105 opacity-75 transition-transform duration-1000 ease-out group-hover:scale-105"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,229,255,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(139,92,246,0.24),transparent_55%)]"
            />
          )}

          {/* Atmospheric dark overlay for crisp text legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/20"
          />

          <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 lg:px-12 py-12 sm:py-16 space-y-5">
            <div className="flex items-center gap-3.5 text-white">
              <Images className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 opacity-90" />
              <h3 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight drop-shadow-lg">
                {bannerTitle}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                <TransitionLink
                  href="/gallery"
                  transitionLabel="Gallery"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black dark:bg-white dark:text-black font-bold text-xs sm:text-sm shadow-xl hover:bg-[#00E5FF] transition-colors group/btn"
                >
                  <span>{buttonLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                </TransitionLink>
              </motion.div>

              {totalPhotos > 0 && (
                <span className="text-xs font-mono text-white/80">
                  {totalPhotos} curated visual{totalPhotos === 1 ? "" : "s"}
                </span>
              )}
            </div>
          </div>

          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: MOTION_EASE.out }}
            style={{
              background:
                "linear-gradient(90deg, var(--accent) 0%, var(--primary) 50%, var(--violet) 100%)",
            }}
            className="absolute bottom-0 inset-x-0 h-[2px] origin-left"
          />
        </div>
      </Reveal>
    </section>
  );
}
