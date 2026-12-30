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
  User,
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
      color: "text-sky-400 bg-sky-500/10",
      href: "/admin/projects",
    },
    {
      title: "Skills",
      value: stats.totalSkills,
      sub: "All registered skills",
      icon: Code2,
      color: "text-emerald-400 bg-emerald-500/10",
      href: "/admin/skills",
    },
    {
      title: "Experience",
      value: stats.experienceEntries,
      sub: "Internships & Leadership",
      icon: Briefcase,
      color: "text-cyan-400 bg-cyan-500/10",
      href: "/admin/experience",
    },
    {
      title: "Education",
      value: stats.educationEntries,
      sub: "Academic records",
      icon: GraduationCap,
      color: "text-indigo-400 bg-indigo-500/10",
      href: "/admin/education",
    },
    {
      title: "Achievements",
      value: stats.achievements,
      sub: "Accolades & honors",
      icon: Award,
      color: "text-amber-400 bg-amber-500/10",
      href: "/admin/achievements",
    },
    {
      title: "Unread Messages",
      value: stats.unreadMessages,
      sub: stats.unreadMessages > 0 ? "Requires review" : "Inbox clear",
      icon: Mail,
      color:
        stats.unreadMessages > 0
          ? "text-rose-400 bg-rose-500/10"
          : "text-muted bg-muted-background",
      href: "/admin/messages",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl border border-border bg-gradient-to-r from-sky-950/20 via-card to-emerald-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2">
          <span className="text-xs font-mono font-semibold text-emerald-500 uppercase tracking-wider">
            Operational Dashboard
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-foreground">
            Welcome Back
          </h2>
          <p className="text-xs sm:text-sm text-muted max-w-xl">
            Signed in as <span className="font-mono text-foreground">{admin.email}</span>. All metrics below are queried live from Supabase PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary-hover shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Manage Projects</span>
          </Link>
          <Link
            href="/admin/profile"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted-background transition-colors"
          >
            <User className="w-4 h-4 text-primary" />
            <span>Edit Profile</span>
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
              className="p-5 rounded-2xl border border-border bg-card/60 backdrop-blur-md hover:border-primary/40 hover:bg-card hover:-translate-y-0.5 transition-all space-y-3 group"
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
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card/60 backdrop-blur-md p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h3 className="font-bold text-base text-foreground">Recent Projects</h3>
              <p className="text-xs text-muted">Published, draft, and archived database records</p>
            </div>
            <Link
              href="/admin/projects"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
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
                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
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
          <div className="rounded-2xl border border-border bg-card/60 backdrop-blur-md p-6 space-y-4">
            <h3 className="font-bold text-base text-foreground">Quick Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/admin/projects"
                className="p-3 rounded-xl border border-border bg-card hover:bg-muted-background transition-colors text-center space-y-1.5"
              >
                <FolderGit2 className="w-4 h-4 text-sky-400 mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Projects CMS</span>
              </Link>
              <Link
                href="/admin/resume"
                className="p-3 rounded-xl border border-border bg-card hover:bg-muted-background transition-colors text-center space-y-1.5"
              >
                <FileText className="w-4 h-4 text-emerald-400 mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Update Resume</span>
              </Link>
              <Link
                href="/admin/messages"
                className="p-3 rounded-xl border border-border bg-card hover:bg-muted-background transition-colors text-center space-y-1.5"
              >
                <Mail className="w-4 h-4 text-amber-400 mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Inquiries</span>
              </Link>
              <Link
                href="/admin/website-settings"
                className="p-3 rounded-xl border border-border bg-card hover:bg-muted-background transition-colors text-center space-y-1.5"
              >
                <Settings className="w-4 h-4 text-cyan-400 mx-auto" />
                <span className="text-xs font-semibold block text-foreground">Site Settings</span>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card/60 backdrop-blur-md p-6 space-y-4">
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
