import React from "react";
import Link from "next/link";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";
import {
  getAdminDashboardStats,
  getAdminProjects,
  getAdminMessages,
} from "@/lib/db/admin-queries";
import { AdminErrorState } from "@/components/admin/AdminFeedback";
import { CountUpStat } from "@/components/motion/CountUpStat";
import { getPublicSiteUrl } from "@/lib/env";
import {
  FolderGit2,
  Code2,
  Briefcase,
  GraduationCap,
  Award,
  Mail,
  Plus,
  ArrowUpRight,
  Eye,
  FileText,
  Home,
  Images,
  Info,
  Palette,
  Settings,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const { supabase, admin } = await requireAdminOrRedirect();
  const publicSiteUrl = getPublicSiteUrl();

  const [statsRes, projectsRes, messagesRes] = await Promise.all([
    getAdminDashboardStats(supabase),
    getAdminProjects(supabase, 5),
    getAdminMessages(supabase, 4),
  ]);

  const stats = statsRes.data;
  const projects = projectsRes.data;
  const recentMessages = messagesRes.data;

  const statCards = [
    {
      title: "Total Projects",
      value: stats.totalProjects,
      sub: `${stats.publishedProjects} Published • ${stats.draftProjects} Drafts`,
      icon: FolderGit2,
      color: "text-[#00E5FF] bg-[#0066FF]/15 border border-[#0066FF]/30",
      href: "/admin/projects",
    },
    {
      title: "Skills",
      value: stats.totalSkills,
      sub: "All registered skills",
      icon: Code2,
      color: "text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/25",
      href: "/admin/skills",
    },
    {
      title: "Experience",
      value: stats.experienceEntries,
      sub: "Internships & Leadership",
      icon: Briefcase,
      color: "text-[#00E5FF] bg-[#0066FF]/15 border border-[#0066FF]/30",
      href: "/admin/experience",
    },
    {
      title: "Education",
      value: stats.educationEntries,
      sub: "Academic records",
      icon: GraduationCap,
      color: "text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/25",
      href: "/admin/education",
    },
    {
      title: "Achievements",
      value: stats.achievements,
      sub: "Accolades & honors",
      icon: Award,
      color: "text-[#00E5FF] bg-[#0066FF]/15 border border-[#0066FF]/30",
      href: "/admin/achievements",
    },
    {
      title: "Unread Messages",
      value: stats.unreadMessages,
      sub: stats.unreadMessages > 0 ? "Requires review" : "Inbox clear",
      icon: Mail,
      color:
        stats.unreadMessages > 0
          ? "text-rose-400 bg-rose-500/10 border border-rose-500/30"
          : "text-muted bg-background-alt border border-border",
      href: "/admin/messages",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl border border-[#0066FF]/35 bg-gradient-to-r from-[#0066FF]/15 via-[#0D1117] to-black flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-[0_24px_80px_-28px_rgba(0,102,255,0.45)]">
        <div aria-hidden="true" className="absolute top-0 inset-x-0 h-px cyan-accent-line" />
        <div className="space-y-2">
          <span className="text-xs font-mono font-semibold text-[#00E5FF] uppercase tracking-wider">
            R.N. THIRUKAILASH • Operational Home
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Welcome Back
          </h2>
          <p className="text-xs sm:text-sm text-[#8B949E] max-w-xl">
            Signed in as <span className="font-mono text-white">{admin.email}</span>. All metrics below are queried live from Supabase PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/admin/home"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl btn-electric font-semibold text-xs"
          >
            <Home className="w-4 h-4" />
            <span>Edit Home &amp; Logo</span>
          </Link>
          <Link
            href="/admin/about"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-black/50 text-white font-semibold text-xs hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-colors"
          >
            <Info className="w-4 h-4 text-[#00E5FF]" />
            <span>Edit About Me</span>
          </Link>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/15 bg-black/50 text-white font-semibold text-xs hover:border-[#00E5FF]/50 hover:text-[#00E5FF] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Projects</span>
          </Link>
        </div>
      </div>

      {statsRes.status === "error" && (
        <AdminErrorState
          title="Unable to load live statistics"
          message={statsRes.error || "Supabase query failed."}
        />
      )}

      {/* Live Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="p-5 rounded-2xl elevated-card hover:-translate-y-0.5 space-y-3 group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted truncate">{card.title}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <span className="text-2xl font-black text-foreground block">
                  {statsRes.status === "error" ? "—" : <CountUpStat value={card.value} durationMs={500} />}
                </span>
                <span className="text-[11px] font-mono text-muted block truncate mt-0.5">
                  {card.sub}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Grid: Recent Projects & Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 rounded-2xl elevated-card p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h3 className="font-bold text-base text-foreground">Recent Projects</h3>
              <p className="text-xs text-muted">Published, draft, and archived database records</p>
            </div>
            <Link
              href="/admin/projects"
              className="text-xs font-semibold text-[#00E5FF] hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {projectsRes.status === "error" ? (
            <AdminErrorState
              title="Projects query failed"
              message={projectsRes.error || "Unable to fetch projects."}
            />
          ) : projects.length > 0 ? (
            <div className="space-y-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="p-4 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-primary/30 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${
                          project.status === "published"
                            ? "bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/30"
                            : "bg-amber-500/10 text-amber-500 border-amber-500/30"
                        }`}
                      >
                        {project.status.toUpperCase()}
                      </span>
                      <span className="text-xs font-mono text-muted">{project.category}</span>
                    </div>
                    <h4 className="font-bold text-sm text-foreground truncate">{project.title}</h4>
                    <p className="text-xs text-muted line-clamp-1">{project.short_description}</p>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                    <Link
                      href="/admin/projects"
                      className="px-3 py-1.5 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-muted-background"
                    >
                      Manage
                    </Link>
                    {project.status === "published" && (
                      <a
                        href={`${publicSiteUrl}/projects/${project.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg border border-border text-muted hover:text-primary"
                        title="Preview Public Page"
                      >
                        <Eye className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-muted border border-dashed border-border rounded-xl">
              No projects found in the database yet. Add your first project from Projects CMS.
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="rounded-2xl elevated-card p-6 space-y-4">
            <h3 className="font-bold text-base text-foreground">Quick Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/admin/home"
                className="p-3 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 transition-colors text-center space-y-1.5"
              >
                <Home className="w-4 h-4 text-[#00E5FF] mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Home &amp; Logo</span>
              </Link>
              <Link
                href="/admin/about"
                className="p-3 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 transition-colors text-center space-y-1.5"
              >
                <Info className="w-4 h-4 text-[#0066FF] mx-auto" />
                <span className="text-xs font-semibold block text-foreground">About Me</span>
              </Link>
              <Link
                href="/admin/gallery"
                className="p-3 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 transition-colors text-center space-y-1.5"
              >
                <Images className="w-4 h-4 text-[#00E5FF] mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Gallery</span>
              </Link>
              <Link
                href="/admin/projects"
                className="p-3 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 transition-colors text-center space-y-1.5"
              >
                <FolderGit2 className="w-4 h-4 text-[#0066FF] mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Projects CMS</span>
              </Link>
              <Link
                href="/admin/resume"
                className="p-3 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 transition-colors text-center space-y-1.5"
              >
                <FileText className="w-4 h-4 text-[#00E5FF] mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Update Resume</span>
              </Link>
              <Link
                href="/admin/theme"
                className="p-3 rounded-xl border border-border bg-background-alt hover:border-[var(--accent)] transition-colors text-center space-y-1.5"
              >
                <Palette className="w-4 h-4 text-[var(--accent-text)] mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Theme &amp; Colors</span>
              </Link>
              <Link
                href="/admin/website-settings"
                className="p-3 rounded-xl border border-border bg-background-alt hover:border-[#00E5FF]/50 transition-colors text-center space-y-1.5"
              >
                <Settings className="w-4 h-4 text-[#0066FF] mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Site Settings</span>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl elevated-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-bold text-sm text-foreground">Recent Inquiries</h3>
              <Link href="/admin/messages" className="text-xs font-semibold text-primary hover:underline">
                View All
              </Link>
            </div>

            {messagesRes.status === "error" ? (
              <p className="text-xs text-rose-500">{messagesRes.error}</p>
            ) : recentMessages.length > 0 ? (
              <div className="space-y-3">
                {recentMessages.map((msg) => (
                  <Link
                    key={msg.id}
                    href="/admin/messages"
                    className="block p-3 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-foreground truncate">
                        {msg.full_name}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                          msg.status === "unread"
                            ? "bg-rose-500/10 text-rose-500"
                            : "bg-muted-background text-muted"
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted truncate">{msg.subject}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted text-center py-4">
                No inquiries submitted yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
