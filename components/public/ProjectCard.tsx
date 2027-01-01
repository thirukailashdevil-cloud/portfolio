"use client";

import React from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import Image from "next/image";
import { motion } from "framer-motion";
import { Project } from "@/lib/db/types";
import { ArrowUpRight, Github, ExternalLink, Sparkles, Layers } from "lucide-react";
import { MOTION_EASE } from "@/lib/motion";

interface ProjectCardProps {
  project: Project;
  featured?: boolean;
}

export function ProjectCard({ project, featured = false }: ProjectCardProps) {
  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.28, ease: MOTION_EASE.out }}
      className={`group relative flex flex-col h-full rounded-2xl elevated-card overflow-hidden ${
        featured ? "md:col-span-2" : ""
      }`}
    >
      {/* Cover Image Area */}
      <TransitionLink
        href={`/projects/${project.slug}`}
        transitionLabel="Case Study"
        className="relative aspect-[16/9] w-full overflow-hidden bg-[#05070A] border-b border-border block"
      >
        {project.cover_image_url ? (
          <Image
            src={project.cover_image_url}
            alt={project.title}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0D1117] via-[#05070A] to-black p-6 text-center">
            <Layers className="w-10 h-10 text-[#00E5FF]/50 mb-2 transition-transform duration-500 group-hover:scale-110" />
            <span className="text-xs font-mono text-muted uppercase tracking-wider">
              {project.category} Project
            </span>
          </div>
        )}

        {/* Hover sheen overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-50 group-hover:opacity-85 transition-opacity duration-500"
        />

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2 z-10">
          <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-black/80 backdrop-blur-md text-[#00E5FF] border border-[#00E5FF]/30">
            {project.category}
          </span>
          {project.dev_status && (
            <span
              className={`px-2.5 py-1 text-[11px] font-medium rounded-full backdrop-blur-md border ${
                project.dev_status === "Completed"
                  ? "bg-[#0066FF]/25 text-white border-[#0066FF]/50"
                  : "bg-black/80 text-[#00E5FF] border-[#00E5FF]/35"
              }`}
            >
              {project.dev_status}
            </span>
          )}
        </div>

        {project.is_featured && (
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-black/80 backdrop-blur-md text-[#00E5FF] border border-[#00E5FF]/40">
            <Sparkles className="w-3 h-3" />
            <span>Featured</span>
          </div>
        )}

        {/* Hover cue */}
        <div className="absolute bottom-3 right-3 z-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0066FF]/90 backdrop-blur-md border border-[#00E5FF]/40 text-[11px] font-semibold text-white">
            <span>View Case Study</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>
      </TransitionLink>

      {/* Content Area */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <TransitionLink
            href={`/projects/${project.slug}`}
            transitionLabel="Case Study"
            className="block group-hover:text-[#00E5FF] transition-colors"
          >
            <h3 className="text-xl font-bold tracking-tight text-foreground line-clamp-1">
              {project.title}
            </h3>
          </TransitionLink>
          <p className="text-sm text-muted line-clamp-2 leading-relaxed">
            {project.short_description}
          </p>

          {/* Tech Stack Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.technologies.slice(0, 4).map((tech, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 text-xs font-mono rounded-md bg-background-alt text-foreground/85 border border-border transition-colors group-hover:border-[#00E5FF]/30"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 4 && (
              <span className="px-2 py-0.5 text-xs font-mono rounded-md bg-background-alt text-muted border border-border">
                +{project.technologies.length - 4}
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 mt-6 border-t border-border flex items-center justify-between">
          <TransitionLink
            href={`/projects/${project.slug}`}
            transitionLabel="Case Study"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00E5FF] hover:text-white transition-colors group/link"
          >
            <span className="animated-underline">Explore Case Study</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
          </TransitionLink>

          <div className="flex items-center gap-2">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg border border-border text-muted hover:text-[#00E5FF] hover:border-[#00E5FF]/40 transition-colors"
                title="View GitHub Repository"
                aria-label="GitHub Repository"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg border border-border text-muted hover:text-[#00E5FF] hover:border-[#00E5FF]/40 transition-colors"
                title="View Live Application"
                aria-label="Live Application"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
