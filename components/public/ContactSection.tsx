"use client";

import React from "react";
import type { Profile, SocialLink } from "@/lib/db/types";
import { ContactForm } from "@/components/public/ContactForm";
import { Reveal } from "@/components/motion/Reveal";
import {
  Mail,
  MapPin,
  Clock,
  Github,
  Linkedin,
  Instagram,
  Facebook,
  ExternalLink,
} from "lucide-react";

function getSocialIcon(platform: string) {
  const p = platform.toLowerCase();
  if (p.includes("github")) return <Github className="w-4 h-4" />;
  if (p.includes("linkedin")) return <Linkedin className="w-4 h-4" />;
  if (p.includes("instagram")) return <Instagram className="w-4 h-4" />;
  if (p.includes("facebook")) return <Facebook className="w-4 h-4" />;
  if (p.includes("mail") || p.includes("email")) return <Mail className="w-4 h-4" />;
  return <ExternalLink className="w-4 h-4" />;
}

/**
 * Mirrors the video's "Get in Touch" section:
 *  - Centered Cyan -> Violet gradient heading
 *  - 2-column layout: left info cards with glowing square badges + social icons,
 *    right contact form with gradient pill submit button
 */
export function ContactSection({
  profile,
  socialLinks = [],
}: {
  profile: Profile;
  socialLinks?: SocialLink[];
}) {
  return (
    <section id="contact" className="py-20 scroll-mt-20 lg:pr-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <Reveal className="text-center">
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight text-brand-gradient">
            Get in Touch
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Contact Info Cards */}
          <Reveal className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-foreground">
                Let&apos;s Connect &amp; Collaborate
              </h3>
              <p className="text-xs sm:text-sm text-muted">
                Whether it&apos;s a new project, internship, or collaboration — I&apos;d love to hear from you!
              </p>
            </div>

            <div className="space-y-3.5">
              <div className="p-4 rounded-2xl border border-border bg-card/85 flex items-center gap-4 hover:border-[#00E5FF]/40 transition-colors">
                <div
                  style={{
                    background: "linear-gradient(135deg, var(--primary) 0%, var(--violet) 100%)",
                    color: "var(--primary-foreground)",
                  }}
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                >
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] text-muted block">Email</span>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-xs sm:text-sm font-semibold text-foreground hover:text-[#00E5FF] transition-colors truncate block"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-border bg-card/85 flex items-center gap-4 hover:border-[#00E5FF]/40 transition-colors">
                <div
                  style={{
                    background: "linear-gradient(135deg, var(--accent) 0%, var(--primary) 100%)",
                    color: "var(--accent-foreground)",
                  }}
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                >
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] text-muted block">Location</span>
                  <span className="text-xs sm:text-sm font-semibold text-foreground block truncate">
                    {profile.location}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-border bg-card/85 flex items-center gap-4 hover:border-[#00E5FF]/40 transition-colors">
                <div
                  style={{
                    background: "linear-gradient(135deg, var(--violet) 0%, var(--primary) 100%)",
                    color: "var(--primary-foreground)",
                  }}
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                >
                  <Clock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] text-muted block">Availability</span>
                  <span className="text-xs sm:text-sm font-semibold text-foreground block truncate">
                    {profile.hero_badge || "Available for Opportunities"}
                  </span>
                </div>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                    aria-label={link.platform}
                    title={link.platform}
                    className="w-10 h-10 rounded-xl border border-border bg-card/85 flex items-center justify-center text-[var(--accent-text)] hover:border-[var(--accent)] hover:-translate-y-0.5 transition-all"
                  >
                    {getSocialIcon(link.icon || link.platform)}
                  </a>
                ))}
              </div>
            )}
          </Reveal>

          {/* Right Column: Contact Form */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-3xl border border-border bg-card/85 backdrop-blur-xl">
              <ContactForm fallbackEmail={profile.email} />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
