"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { Skill } from "@/lib/db/types";
import {
  Atom,
  Globe,
  Palette,
  Sparkles,
  Server,
  Workflow,
  Network,
  FileCode,
  FileJson,
  Database,
  Zap,
  GitBranch,
  Cloud,
  Figma,
  Code2,
  Terminal,
  Cpu,
  Layers,
  Shield,
} from "lucide-react";

/** Balanced non-overlapping floating coordinates (% of container width/height) */
const FLOAT_SLOTS = [
  { x: 9, y: 20, dur: 5.8, delay: 0.0, dx: 5, dy: 10 },
  { x: 24, y: 14, dur: 6.4, delay: 0.4, dx: -6, dy: 11 },
  { x: 43, y: 22, dur: 5.2, delay: 0.8, dx: 4, dy: 9 },
  { x: 64, y: 15, dur: 6.9, delay: 0.2, dx: -5, dy: 12 },
  { x: 84, y: 24, dur: 5.6, delay: 0.6, dx: -6, dy: 9 },
  { x: 17, y: 46, dur: 6.1, delay: 1.0, dx: 6, dy: 10 },
  { x: 35, y: 50, dur: 7.2, delay: 0.3, dx: -5, dy: 8 },
  { x: 54, y: 44, dur: 5.4, delay: 0.9, dx: 6, dy: 11 },
  { x: 74, y: 48, dur: 6.6, delay: 0.5, dx: -4, dy: 10 },
  { x: 90, y: 54, dur: 5.9, delay: 1.1, dx: -5, dy: 9 },
  { x: 12, y: 74, dur: 6.7, delay: 0.7, dx: 5, dy: 10 },
  { x: 29, y: 78, dur: 5.5, delay: 0.1, dx: -6, dy: 9 },
  { x: 48, y: 76, dur: 6.3, delay: 1.2, dx: 5, dy: 11 },
  { x: 68, y: 75, dur: 7.0, delay: 0.4, dx: -4, dy: 10 },
  { x: 83, y: 80, dur: 5.7, delay: 0.8, dx: -5, dy: 8 },
  { x: 21, y: 31, dur: 6.8, delay: 0.5, dx: 4, dy: 9 },
  { x: 56, y: 28, dur: 5.3, delay: 0.2, dx: -5, dy: 10 },
  { x: 76, y: 31, dur: 6.2, delay: 0.9, dx: 4, dy: 8 },
  { x: 39, y: 65, dur: 6.5, delay: 0.6, dx: -4, dy: 9 },
  { x: 61, y: 64, dur: 5.8, delay: 1.3, dx: 5, dy: 8 },
  { x: 92, y: 72, dur: 6.0, delay: 0.3, dx: -4, dy: 9 },
];

function getSkillMeta(name: string, iconKey?: string | null) {
  const n = name.toLowerCase();
  if (n.includes("react")) return { color: "#61DAFB", bg: "rgba(97,218,251,0.12)", Icon: Atom, badge: null };
  if (n.includes("next")) return { color: "#FFFFFF", bg: "rgba(148,163,184,0.18)", Icon: Globe, badge: "N" };
  if (n.includes("typescript") || n === "ts") return { color: "#3178C6", bg: "rgba(49,120,198,0.16)", Icon: FileCode, badge: "TS" };
  if (n.includes("javascript") || n === "js") return { color: "#F7DF1E", bg: "rgba(247,223,30,0.18)", Icon: FileJson, badge: "JS" };
  if (n.includes("tailwind")) return { color: "#38BDF8", bg: "rgba(56,189,248,0.14)", Icon: Palette, badge: null };
  if (n.includes("html")) return { color: "#E34F26", bg: "rgba(227,79,38,0.16)", Icon: Code2, badge: "H5" };
  if (n.includes("css")) return { color: "#1572B6", bg: "rgba(21,114,182,0.16)", Icon: Palette, badge: "C3" };
  if (n.includes("python")) return { color: "#3776AB", bg: "rgba(55,118,171,0.16)", Icon: Terminal, badge: "Py" };
  if (n.includes("node")) return { color: "#5FA04E", bg: "rgba(95,160,78,0.15)", Icon: Server, badge: null };
  if (n.includes("express")) return { color: "#A1A1AA", bg: "rgba(161,161,170,0.15)", Icon: Workflow, badge: "ex" };
  if (n.includes("postgres") || n.includes("sql")) return { color: "#336791", bg: "rgba(51,103,145,0.18)", Icon: Database, badge: null };
  if (n.includes("supabase")) return { color: "#3ECF8E", bg: "rgba(62,207,142,0.16)", Icon: Zap, badge: null };
  if (n.includes("mongo")) return { color: "#47A248", bg: "rgba(71,162,72,0.15)", Icon: Database, badge: null };
  if (n.includes("git") && !n.includes("github")) return { color: "#F05032", bg: "rgba(240,80,50,0.15)", Icon: GitBranch, badge: null };
  if (n.includes("github")) return { color: "#E2E8F0", bg: "rgba(148,163,184,0.18)", Icon: GitBranch, badge: null };
  if (n.includes("vercel")) return { color: "#00E5FF", bg: "rgba(0,229,255,0.12)", Icon: Cloud, badge: "▲" };
  if (n.includes("figma")) return { color: "#F24E1E", bg: "rgba(242,78,30,0.15)", Icon: Figma, badge: null };
  if (n.includes("framer") || n.includes("motion")) return { color: "#A855F7", bg: "rgba(168,85,247,0.15)", Icon: Sparkles, badge: null };
  if (n.includes("rest") || n.includes("api")) return { color: "#00E5FF", bg: "rgba(0,229,255,0.14)", Icon: Network, badge: null };
  if (n.includes("java") && !n.includes("script")) return { color: "#EA2D2E", bg: "rgba(234,45,46,0.16)", Icon: Cpu, badge: null };
  if (n.includes("c++") || n === "c") return { color: "#00599C", bg: "rgba(0,89,156,0.18)", Icon: Code2, badge: n.includes("++") ? "C+" : "C" };

  const key = (iconKey || "").toLowerCase();
  if (key.includes("database")) return { color: "#38BDF8", bg: "rgba(56,189,248,0.14)", Icon: Database, badge: null };
  if (key.includes("shield")) return { color: "#00E5FF", bg: "rgba(0,229,255,0.14)", Icon: Shield, badge: null };
  if (key.includes("layer")) return { color: "#8B5CF6", bg: "rgba(139,92,246,0.14)", Icon: Layers, badge: null };
  return { color: "#00E5FF", bg: "rgba(0,229,255,0.12)", Icon: Code2, badge: null };
}

/**
 * Signature floating skills orb constellation matching the reference video.
 * Desktop: Wide rounded glowing canvas with independently drifting GPU-composited badges.
 * Mobile: Clean spacious grid with subtle staggered vertical bobbing (zero overlap!).
 */
export function FloatingSkillsConstellation({ skills }: { skills: Skill[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const displayed = skills.slice(0, FLOAT_SLOTS.length);

  if (displayed.length === 0) return null;

  return (
    <div
      style={{ borderColor: "rgba(var(--accent-rgb), 0.25)" }}
      className="relative rounded-3xl border bg-card/85 backdrop-blur-xl shadow-lg overflow-hidden"
    >
      {/* Subtle inner ambient corner glow */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: "rgba(var(--accent-rgb), 0.1)" }}
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full blur-[90px]"
      />
      <div
        aria-hidden="true"
        style={{ backgroundColor: "rgba(var(--violet-rgb), 0.12)" }}
        className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full blur-[90px]"
      />

      {/* Desktop Floating Canvas */}
      <div className="hidden md:block relative w-full h-[390px] lg:h-[430px]">
        {displayed.map((skill, idx) => {
          const slot = FLOAT_SLOTS[idx % FLOAT_SLOTS.length];
          const meta = getSkillMeta(skill.name, skill.icon);
          const Icon = meta.Icon;
          const isHovered = hoveredId === skill.id;

          return (
            <motion.div
              key={skill.id}
              style={{
                position: "absolute",
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                transform: "translate(-50%, -50%)",
                zIndex: isHovered ? 20 : 1,
              }}
              animate={
                isHovered
                  ? { x: 0, y: -6, scale: 1.14 }
                  : {
                      x: [0, slot.dx, 0, -slot.dx * 0.7, 0],
                      y: [0, -slot.dy, 0, slot.dy * 0.65, 0],
                      scale: 1,
                    }
              }
              transition={
                isHovered
                  ? { duration: 0.2 }
                  : {
                      duration: slot.dur,
                      delay: slot.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              onMouseEnter={() => setHoveredId(skill.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="flex flex-col items-center gap-1.5 cursor-default select-none group"
            >
              <div
                style={{
                  backgroundColor: meta.bg,
                  borderColor: isHovered ? meta.color : "rgba(148,163,184,0.22)",
                  boxShadow: isHovered
                    ? `0 0 28px -4px ${meta.color}`
                    : "0 8px 20px -12px rgba(0,0,0,0.4)",
                }}
                className="w-12 h-12 lg:w-14 lg:h-14 rounded-2xl border backdrop-blur-md flex items-center justify-center transition-colors duration-200"
              >
                {meta.badge ? (
                  <span
                    style={{ color: meta.color === "#FFFFFF" ? undefined : meta.color }}
                    className={`font-black text-base lg:text-lg tracking-tight ${
                      meta.color === "#FFFFFF" ? "text-foreground" : ""
                    }`}
                  >
                    {meta.badge}
                  </span>
                ) : (
                  <Icon
                    style={{ color: meta.color === "#FFFFFF" ? undefined : meta.color }}
                    className={`w-6 h-6 lg:w-7 lg:h-7 ${
                      meta.color === "#FFFFFF" ? "text-foreground" : ""
                    }`}
                  />
                )}
              </div>
              <span className="text-[11px] font-medium text-muted group-hover:text-foreground whitespace-nowrap transition-colors">
                {skill.name}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Mobile / Tablet Responsive Floating Grid (zero overlap) */}
      <div className="md:hidden grid grid-cols-3 sm:grid-cols-4 gap-4 p-6">
        {displayed.map((skill, idx) => {
          const meta = getSkillMeta(skill.name, skill.icon);
          const Icon = meta.Icon;

          return (
            <motion.div
              key={skill.id}
              animate={{ y: [0, -5, 0] }}
              transition={{
                duration: 4.5 + (idx % 3) * 0.8,
                delay: (idx % 4) * 0.25,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex flex-col items-center gap-1.5 text-center"
            >
              <div
                style={{
                  backgroundColor: meta.bg,
                  borderColor: "rgba(148,163,184,0.22)",
                }}
                className="w-12 h-12 rounded-2xl border flex items-center justify-center"
              >
                {meta.badge ? (
                  <span
                    style={{ color: meta.color === "#FFFFFF" ? undefined : meta.color }}
                    className={`font-black text-sm ${
                      meta.color === "#FFFFFF" ? "text-foreground" : ""
                    }`}
                  >
                    {meta.badge}
                  </span>
                ) : (
                  <Icon
                    style={{ color: meta.color === "#FFFFFF" ? undefined : meta.color }}
                    className={`w-5 h-5 ${
                      meta.color === "#FFFFFF" ? "text-foreground" : ""
                    }`}
                  />
                )}
              </div>
              <span className="text-[11px] font-medium text-muted line-clamp-1">
                {skill.name}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
