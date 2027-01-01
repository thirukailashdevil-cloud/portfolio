import React from "react";
import { TransitionLink } from "@/components/motion/TransitionProvider";
import { SplitText, Magnetic } from "@/components/motion/PremiumFX";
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
          <TransitionLink
            href="/projects"
            transitionLabel="Projects"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span className="animated-underline">Back to Projects</span>
          </TransitionLink>
        </Reveal>

        {/* Hero Title and Meta */}
        <Reveal delay={0.06} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#0066FF]/15 text-[#00E5FF] border border-[#0066FF]/30">
              {project.category} Project
            </span>
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/25">
              Status: {project.dev_status}
            </span>
            {project.is_featured && (
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-card text-[#00E5FF] border border-[#00E5FF]/35 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Featured
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
            <SplitText text={project.title} mode="words" trigger="mount" delay={0.08} stagger={0.05} />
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-electric font-semibold text-xs hover:-translate-y-0.5"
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-all hover:-translate-y-0.5"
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
            <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-border shadow-[0_24px_80px_-24px_rgba(0,102,255,0.4)] bg-black">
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
        <Reveal className="p-6 rounded-2xl elevated-card space-y-3">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#00E5FF]" />
            <span>Technologies & Engineering Stack</span>
          </h3>
          <div className="flex flex-wrap gap-2 pt-1">
            {project.technologies.map((tech, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 text-xs font-mono font-medium rounded-lg bg-background-alt border border-border text-foreground hover:border-[#00E5FF]/40 transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        </Reveal>

        {/* Project Objective */}
        {project.objective && (
          <Reveal className="p-6 sm:p-8 rounded-2xl border border-[#0066FF]/35 bg-[#0066FF]/10 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#00E5FF] font-mono flex items-center gap-2">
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
                  <div className="h-full p-4 rounded-xl elevated-card flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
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
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-border bg-black group">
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
          <TransitionLink
            href="/projects"
            transitionLabel="Projects"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#00E5FF] hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span className="animated-underline">Explore Other Projects</span>
          </TransitionLink>

          <Magnetic strength={0.2}>
            <TransitionLink
              href="/contact"
              transitionLabel="Contact"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-electric text-xs font-semibold hover:-translate-y-0.5"
            >
              <span>Inquire About Similar Work</span>
            </TransitionLink>
          </Magnetic>
        </Reveal>
      </div>
    </PublicLayout>
  );
}
