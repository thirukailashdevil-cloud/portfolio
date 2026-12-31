"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Project } from "@/lib/db/types";
import { ProjectCard } from "@/components/public/ProjectCard";
import { Search, Layers, X } from "lucide-react";
import { MOTION_EASE, MOTION_SPRING } from "@/lib/motion";

interface ProjectsExplorerProps {
  initialProjects: Project[];
}

export function ProjectsExplorer({ initialProjects }: ProjectsExplorerProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = ["All", "Professional", "Personal"];

  const filteredProjects = initialProjects.filter((project) => {
    const matchesCategory =
      activeCategory === "All" || project.category === activeCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      project.title.toLowerCase().includes(q) ||
      project.short_description.toLowerCase().includes(q) ||
      project.technologies.some((tech) => tech.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  if (initialProjects.length === 0) {
    return (
      <div className="text-center py-20 rounded-2xl border border-dashed border-border bg-card/40 p-8 space-y-3">
        <Layers className="w-10 h-10 text-[#00E5FF]/60 mx-auto" />
        <h3 className="text-lg font-bold text-foreground">No published projects yet</h3>
        <p className="text-xs text-muted max-w-sm mx-auto">
          Projects added and published in the Admin CMS will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-card/85 backdrop-blur-xl">
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {categories.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`relative px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  active ? "text-white" : "text-muted hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="project-category-pill"
                    transition={MOTION_SPRING.indicator}
                    className="absolute inset-0 rounded-xl bg-[#0066FF] shadow-[0_0_20px_-6px_rgba(0,102,255,0.8)] -z-10"
                  />
                )}
                <span className="relative z-10">{category} Projects</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, tech..."
            aria-label="Search projects"
            className="w-full pl-10 pr-9 py-2 text-xs rounded-xl border border-border bg-background focus:outline-none focus:ring-2 focus:ring-[#00E5FF] focus:border-[#00E5FF] text-foreground placeholder:text-muted transition-shadow"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs font-mono text-muted px-1">
        <span>
          Showing <strong className="text-[#00E5FF] tabular-nums">{filteredProjects.length}</strong>{" "}
          of {initialProjects.length} projects
        </span>
      </div>

      {/* Smooth Rearranging Grid */}
      {filteredProjects.length > 0 ? (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{
                  duration: 0.34,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: MOTION_EASE.out,
                  layout: { duration: 0.36, ease: MOTION_EASE.out },
                }}
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 rounded-2xl border border-dashed border-border bg-card/40 p-8 space-y-3"
        >
          <Layers className="w-10 h-10 text-[#00E5FF]/60 mx-auto" />
          <h3 className="text-lg font-bold text-foreground">No projects matched</h3>
          <p className="text-xs text-muted max-w-sm mx-auto">
            Try adjusting your search keywords or switching category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("All");
              setSearchQuery("");
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#0066FF] text-white hover:bg-[#0052CC] transition-colors"
          >
            Clear Filters
          </button>
        </motion.div>
      )}
    </div>
  );
}
