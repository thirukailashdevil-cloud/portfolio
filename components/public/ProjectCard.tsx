"use client";

import React from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import Image from "next/image";
import { motion } from "framer-motion";
import { Project } from "@/lib/db/types";
import { Github, ExternalLink, ArrowUpRight, Layers } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

interface ProjectCardProps {
  project: Project;
  featured?: boolean;
}

/**
 * Clean dark/light card mirroring the reference video's My Projects showcase:
 *  - Rounded cover image on top with subtle zoom
 *  - Title & concise 2-3 line summary
 *  - Compact cyan/teal tech pills
 *  - Bottom right-aligned Code (bordered dark) + Live (solid cyan) buttons
 */
export function ProjectCard({ project, featured = false }: ProjectCardProps) {
  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25, ease: MOTION_EASE.out }}
      className={`group flex flex-col h-full rounded-2xl elevated-card overflow-hidden ${
        featured ? "lg:col-span-2" : ""
      }`}
    >
      {/* Cover Image */}
      <TransitionLink
        href={`/projects/${project.slug}`}
        transitionLabel="Case Study"
        className="relative aspect-[16/10] w-full overflow-hidden bg-muted-background border-b border-border block"
      >
        {project.cover_image_url ? (
          <Image
            src={project.cover_image_url}
            alt={project.title}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[var(--accent)]/10 via-card to-[var(--violet)]/10 p-6 text-center">
            <Layers className="w-8 h-8 text-[var(--accent-text)] mb-1.5" />
            <span className="text-[11px] font-mono text-muted uppercase tracking-wider">
              {project.category}
            </span>
          </div>
        )}
      </TransitionLink>

      {/* Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <TransitionLink
            href={`/projects/${project.slug}`}
            transitionLabel="Case Study"
            className="block group-hover:text-[var(--accent-text)] transition-colors"
          >
            <h3 className="text-[15px] font-bold tracking-tight text-foreground line-clamp-1">
              {project.title}
            </h3>
          </TransitionLink>
          <p className="text-xs text-muted line-clamp-3 leading-relaxed">
            {project.short_description}
          </p>

          {/* Compact Cyan/Teal Tech Stack Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.technologies.slice(0, 4).map((tech, idx) => (
              <span
                key={idx}
                style={{
                  backgroundColor: "rgba(var(--accent-rgb), 0.12)",
                  borderColor: "rgba(var(--accent-rgb), 0.3)",
                }}
                className="px-2 py-0.5 text-[10px] font-medium rounded-md text-[var(--accent-text)] border"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Footer Buttons: Right-aligned Code + Live/Details matching video */}
        <div className="flex items-center justify-end gap-2 pt-2">
          {project.github_url ? (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background-alt text-[11px] font-semibold text-foreground hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition-colors"
            >
              <Github className="w-3 h-3" />
              <span>Code</span>
            </a>
          ) : (
            <TransitionLink
              href={`/projects/${project.slug}`}
              transitionLabel="Case Study"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background-alt text-[11px] font-semibold text-foreground hover:border-[var(--accent)] hover:text-[var(--accent-text)] transition-colors"
            >
              <span>Details</span>
            </TransitionLink>
          )}

          {project.demo_url ? (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:brightness-110 text-[var(--accent-foreground)] text-[11px] font-bold transition-all"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Live</span>
            </a>
          ) : (
            <TransitionLink
              href={`/projects/${project.slug}`}
              transitionLabel="Case Study"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:brightness-110 text-[var(--accent-foreground)] text-[11px] font-bold transition-all"
            >
              <span>View</span>
              <ArrowUpRight className="w-3 h-3" />
            </TransitionLink>
          )}
        </div>
      </div>
    </motion.article>
  );
}
