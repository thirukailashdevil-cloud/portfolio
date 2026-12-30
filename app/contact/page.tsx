import React from "react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { ContactForm } from "@/components/public/ContactForm";
import { Reveal } from "@/components/motion/Reveal";
import { getProfile, getSocialLinks } from "@/lib/db/queries";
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

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [profile, socialLinks] = await Promise.all([
    getProfile(),
    getSocialLinks(),
  ]);

  const getIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p.includes("github")) return <Github className="w-5 h-5" />;
    if (p.includes("linkedin")) return <Linkedin className="w-5 h-5" />;
    if (p.includes("instagram")) return <Instagram className="w-5 h-5" />;
    if (p.includes("facebook")) return <Facebook className="w-5 h-5" />;
    return <Mail className="w-5 h-5" />;
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <Reveal className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-semibold">
            <Mail className="w-3.5 h-3.5" />
            <span>Direct Inquiries</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-foreground">
            Get in Touch
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed">
            Have an engineering role, internship opportunity, or technical collaboration? Leave a message below and I will respond promptly.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Form Area */}
          <Reveal delay={0.06} className="lg:col-span-2 p-6 sm:p-10 rounded-3xl border border-border bg-card/70 backdrop-blur-md shadow-xl">
            <ContactForm fallbackEmail={profile.email} />
          </Reveal>

          {/* Contact Details & Channels */}
          <Reveal delay={0.14} className="space-y-6">
            <div className="p-6 rounded-2xl border border-border bg-card/60 backdrop-blur-md space-y-5">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted">
                Direct Channels
              </h3>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-muted block">Email Address</span>
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-sm font-semibold text-foreground hover:text-primary transition-colors animated-underline break-all"
                    >
                      {profile.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs text-muted block">Location</span>
                    <span className="text-sm font-semibold text-foreground">
                      {profile.location}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs text-muted block">Availability</span>
                    <span className="text-sm font-semibold text-emerald-500 dark:text-emerald-400">
                      {profile.hero_badge || "Available for Opportunities"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Network Directory */}
            {socialLinks.length > 0 && (
              <div className="p-6 rounded-2xl border border-border bg-card/60 backdrop-blur-md space-y-4">
                <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-muted">
                  Social Profiles
                </h3>
                <div className="space-y-2">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                      rel={link.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                      className="flex items-center justify-between p-3 rounded-xl border border-border bg-card hover:bg-muted-background hover:border-primary/50 hover:-translate-y-0.5 transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-muted group-hover:text-primary transition-colors">
                          {getIcon(link.icon || link.platform)}
                        </div>
                        <span className="text-xs font-semibold text-foreground">
                          {link.platform}
                        </span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </PublicLayout>
  );
}
