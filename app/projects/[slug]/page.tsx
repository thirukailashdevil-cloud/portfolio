import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PublicLayout } from "@/components/public/PublicLayout";
import { Reveal, MaskReveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { getProjectBySlug } from "@/lib/db/queries";
import {
  ArrowLeft,
  Github,
  ExternalLink,
  CheckCircle2,
  Target,
  Sparkles,
  Code2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Back Link */}
        <Reveal>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span className="animated-underline">Back to Projects</span>
          </Link>
        </Reveal>

        {/* Hero Title and Meta */}
        <Reveal delay={0.06} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-sky-500/10 text-sky-500 dark:text-sky-400 border border-sky-500/20">
              {project.category} Project
            </span>
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border border-emerald-500/20">
              Status: {project.dev_status}
            </span>
            {project.is_featured && (
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Featured
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
            {project.title}
          </h1>

          <p className="text-base sm:text-xl text-muted leading-relaxed">
            {project.short_description}
          </p>

          {(project.demo_url || project.github_url) && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {project.demo_url && (
                <a
                  href={project.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover shadow-lg transition-all hover:-translate-y-0.5"
                >
                  <span>Launch Live Application</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted-background transition-all hover:-translate-y-0.5"
                >
                  <Github className="w-4 h-4" />
                  <span>View Source Code</span>
                </a>
              )}
            </div>
          )}
        </Reveal>

        {/* Cover Image with Clip-Path Mask Reveal */}
        {project.cover_image_url && (
          <MaskReveal delay={0.12}>
            <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-border shadow-2xl bg-slate-950">
              <Image
                src={project.cover_image_url}
                alt={project.title}
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
              />
            </div>
          </MaskReveal>
        )}

        {/* Tech Stack Matrix */}
        <Reveal className="p-6 rounded-2xl border border-border bg-card/60 backdrop-blur-md space-y-3">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted flex items-center gap-2">
            <Code2 className="w-4 h-4 text-primary" />
            <span>Technologies & Engineering Stack</span>
          </h3>
          <div className="flex flex-wrap gap-2 pt-1">
            {project.technologies.map((tech, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 text-xs font-mono font-medium rounded-lg bg-muted-background border border-border text-foreground hover:border-primary/40 transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        </Reveal>

        {/* Project Objective */}
        {project.objective && (
          <Reveal className="p-6 sm:p-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-500 font-mono flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span>Project Objective & Vision</span>
            </h3>
            <p className="text-base text-foreground/90 leading-relaxed">
              {project.objective}
            </p>
          </Reveal>
        )}

        {/* Full Architectural Description */}
        <Reveal className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground">
            Architecture & Implementation Overview
          </h2>
          <div className="prose dark:prose-invert max-w-none text-foreground/80 leading-relaxed text-base space-y-4">
            <p>{project.full_description}</p>
          </div>
        </Reveal>

        {/* Key Features */}
        {project.features && project.features.length > 0 && (
          <div className="space-y-6 border-t border-border pt-10">
            <Reveal>
              <h2 className="text-2xl font-bold text-foreground">
                Key Capabilities & Features
              </h2>
            </Reveal>
            <StaggerGrid stagger={0.05} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.features.map((feat, idx) => (
                <StaggerItem key={idx}>
                  <div className="h-full p-4 rounded-xl border border-border bg-card/40 hover:border-emerald-500/40 transition-colors flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground/90 leading-relaxed">
                      {feat}
                    </span>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        )}

        {/* Gallery Images */}
        {project.gallery_images && project.gallery_images.length > 1 && (
          <div className="space-y-6 border-t border-border pt-10">
            <Reveal>
              <h2 className="text-2xl font-bold text-foreground">
                Visual Highlights & Screenshots
              </h2>
            </Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {project.gallery_images.map((img, idx) => (
                <MaskReveal key={idx} delay={idx * 0.08}>
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-border bg-slate-950 group">
                    <Image
                      src={img}
                      alt={`${project.title} screenshot ${idx + 1}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="(max-width: 640px) 100vw, 50vw"
                    />
                  </div>
                </MaskReveal>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <Reveal className="pt-10 border-t border-border flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:text-primary-hover group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span className="animated-underline">Explore Other Projects</span>
          </Link>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary-hover transition-all hover:-translate-y-0.5"
          >
            <span>Inquire About Similar Work</span>
          </Link>
        </Reveal>
      </div>
    </PublicLayout>
  );
}
