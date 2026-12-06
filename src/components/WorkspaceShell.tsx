"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FolderGit2,
  Map,
  Award,
  BookOpen,
  Terminal,
  Zap,
  Briefcase,
  Settings,
  Bug,
  Activity,
  Shield,
  Cloud,
  Brain,
  Cpu,
  Code2,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import {
  CAREER_DOMAIN_LIST,
  CAREER_DOMAINS,
  CareerDomainSlug,
  isValidCareerDomain,
} from "@/lib/domainWorkspaces";

function resolveDomainSlug(slug: string | null | undefined): CareerDomainSlug {
  return isValidCareerDomain(slug) ? slug : "cybersecurity";
}

const WORKSPACE_PREFIXES = [
  "/dashboard",
  "/workspace",
  "/roadmap",
  "/skills",
  "/challenges",
  "/tracks",
  "/labs",
  "/projects",
  "/leaderboard",
  "/profile",
  "/programs",
  "/soc",
];

function inferDomainFromPath(pathname: string, userDomain?: string | null): CareerDomainSlug {
  if (pathname.startsWith("/dashboard/")) {
    return resolveDomainSlug(pathname.split("/")[2]);
  }
  if (pathname.startsWith("/tracks/")) {
    const seg = pathname.split("/")[2];
    if (seg === "cloud-devops" || seg === "devops") return "devops";
    if (seg === "ai-machine-learning" || seg === "aiml" || seg === "ai-ml") return "ai-ml";
    if (seg === "web-development" || seg === "fullstack") return "fullstack";
    if (seg === "data-structures-algorithms" || seg === "programming-fundamentals" || seg === "software") {
      return "software-development";
    }
    if (seg === "cybersecurity" || seg === "cybersec") return "cybersecurity";
  }
  return resolveDomainSlug(userDomain);
}

function getProjectDomainSlug(slug: CareerDomainSlug): string {
  if (slug === "cybersecurity") return "cybersecurity";
  if (slug === "devops") return "cloud-devops";
  if (slug === "ai-ml") return "ai-machine-learning";
  if (slug === "software-development") return "data-structures-algorithms";
  return "web-development";
}

function getDomainIcon(slug: CareerDomainSlug) {
  if (slug === "devops") return Cloud;
  if (slug === "ai-ml") return Brain;
  if (slug === "software-development") return Cpu;
  if (slug === "fullstack") return Code2;
  return Shield;
}

function getIconHoverMotion(label: string) {
  switch (label) {
    case "Profile & Settings":
      return { rotate: 180, scale: 1.15 };
    case "SOC Triage":
      return { scale: [1, 1.28, 0.95, 1.22, 1.1], transition: { duration: 0.55 } };
    case "Bug Bounties":
      return { rotate: [0, -14, 14, -10, 10, 0], y: -2, transition: { duration: 0.5 } };
    case "Daily Challenge":
      return { scale: [1, 1.3, 0.96, 1.2], rotate: [0, -12, 8, 0], transition: { duration: 0.4 } };
    case "Practical Labs":
      return { x: [0, 3, 0], scale: 1.18, transition: { duration: 0.35 } };
    case "Learning Centre":
      return { scaleX: 1.24, scaleY: 1.06, y: -1 };
    case "Learning Roadmap":
      return { rotate: [0, -10, 8, 0], scale: 1.15, transition: { duration: 0.45 } };
    case "Skills & Assessments":
      return { rotate: [0, 16, -12, 6, 0], y: -2, transition: { duration: 0.5 } };
    case "Career & Hiring":
      return { y: [0, -3, -1], rotate: [0, -6, 4, 0], transition: { duration: 0.4 } };
    case "Projects & Kanban":
      return { x: 3, y: -2, scale: 1.12 };
    case "Personal Workspace":
      return { y: -3, scaleX: 1.14, skewX: -4 };
    default: // Overview
      return { scale: [1, 1.2, 1.08], rotate: 90, transition: { duration: 0.38 } };
  }
}

function getDomainIconHover(slug: CareerDomainSlug) {
  if (slug === "devops") return { y: [0, -3, 0], x: [0, 2, 0], transition: { duration: 0.5 } };
  if (slug === "ai-ml") return { scale: [1, 1.25, 1.05, 1.2], transition: { duration: 0.5 } };
  if (slug === "software-development") return { rotate: 90, scale: 1.15 };
  if (slug === "fullstack") return { scaleX: 1.25, scaleY: 1.08 };
  return { scale: [1, 1.22, 1.1], y: -2, transition: { duration: 0.38 } };
}

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [switching, setSwitching] = useState(false);

  const showBar = WORKSPACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!showBar) {
    return <>{children}</>;
  }

  const activeSlug = inferDomainFromPath(pathname, user?.primary_domain);
  const spec = CAREER_DOMAINS[activeSlug];
  const projectDomainSlug = getProjectDomainSlug(activeSlug);
  const DomainIcon = getDomainIcon(activeSlug);

  async function handleDomainSwitch(nextSlug: CareerDomainSlug) {
    setSwitching(true);
    try {
      if (user) {
        await fetch("/api/auth/domain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ primaryDomain: nextSlug }),
        });
        await refreshUser();
      }
      const nextSpec = CAREER_DOMAINS[nextSlug];
      if (pathname.startsWith("/dashboard/")) {
        router.push(`/dashboard/${nextSlug}`);
      } else if (pathname.startsWith("/roadmap")) {
        router.push(`/roadmap?domain=${nextSlug}`);
      } else if (pathname.startsWith("/skills")) {
        router.push(`/skills?domain=${nextSlug}`);
      } else if (pathname.startsWith("/challenges")) {
        router.push(`/challenges?domain=${nextSlug}`);
      } else if (pathname.startsWith("/tracks/")) {
        router.push(nextSpec.trackLink);
      } else if (pathname.startsWith("/projects")) {
        router.push(`/projects?domain=${getProjectDomainSlug(nextSlug)}`);
      }
    } finally {
      setSwitching(false);
    }
  }

  const barItems = [
    { label: "Overview", href: `/dashboard/${activeSlug}`, match: "/dashboard", icon: LayoutDashboard },
    { label: "Personal Workspace", href: "/workspace", match: "/workspace", icon: FolderGit2 },
    { label: "Learning Roadmap", href: `/roadmap?domain=${activeSlug}`, match: "/roadmap", icon: Map },
    { label: "Skills & Assessments", href: `/skills?domain=${activeSlug}`, match: "/skills", icon: Award },
    { label: "Learning Centre", href: spec.trackLink, match: "/tracks", icon: BookOpen },
    { label: "Practical Labs", href: "/labs", match: "/labs", icon: Terminal },
    { label: "Projects & Kanban", href: `/projects?domain=${projectDomainSlug}`, match: "/projects", icon: FolderGit2 },
    { label: "Daily Challenge", href: `/challenges?domain=${activeSlug}`, match: "/challenges", icon: Zap },
    ...(activeSlug === "cybersecurity"
      ? [
          { label: "Bug Bounties", href: "/programs", match: "/programs", icon: Bug },
          { label: "SOC Triage", href: "/soc", match: "/soc", icon: Activity },
        ]
      : []),
    { label: "Career & Hiring", href: "/leaderboard", match: "/leaderboard", icon: Briefcase },
    { label: "Profile & Settings", href: "/profile", match: "/profile", icon: Settings },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[248px_1fr] items-start">
      {/* Docked Left-Side Liquid Glass Bar */}
      <aside className="glass-card rounded-2xl p-3.5 space-y-4 lg:sticky lg:top-[76px] lg:min-h-[calc(100vh-112px)] flex flex-col justify-between">
        <div className="space-y-4">
          {/* Active Course / Domain */}
          <div className="space-y-2">
            <label
              htmlFor="global-active-course-select"
              className="block px-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400"
            >
              Active Course / Domain
            </label>
            <div className="flex items-center gap-2">
              <motion.div
                whileHover={getDomainIconHover(activeSlug)}
                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${spec.accentBorder} bg-white/[0.06] ${spec.accentColor}`}
              >
                <DomainIcon data-custom-icon="true" className="h-4 w-4" />
              </motion.div>
              <select
                id="global-active-course-select"
                disabled={switching}
                value={activeSlug}
                onChange={(e) => handleDomainSwitch(e.target.value as CareerDomainSlug)}
                className={`w-full min-w-0 rounded-xl border ${spec.accentBorder} bg-white/[0.05] backdrop-blur-md px-2.5 py-2 text-xs font-semibold ${spec.accentColor} focus:outline-none cursor-pointer`}
              >
                {CAREER_DOMAIN_LIST.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Left-Side Vertical Module Bar */}
          <div className="border-t border-white/10 pt-3 space-y-1">
            <div className="px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1.5">
              Workspace Modules
            </div>
            <nav aria-label="Workspace modules" className="space-y-1">
              {barItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.match || pathname.startsWith(`${item.match}/`);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors duration-200 ${
                      isActive ? "text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="workspace-left-bar-active"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="glass-pill absolute inset-0 -z-10 rounded-xl"
                      />
                    )}
                    <motion.div
                      whileHover="hovered"
                      className="flex items-center gap-2.5 w-full"
                    >
                      <motion.span
                        className="inline-flex items-center justify-center"
                        variants={{
                          hovered: getIconHoverMotion(item.label),
                        }}
                        transition={{ type: "spring", stiffness: 420, damping: 18 }}
                      >
                        <Icon
                          data-custom-icon="true"
                          className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${
                            isActive ? spec.accentColor : "text-slate-400 group-hover:text-cyan-300"
                          }`}
                        />
                      </motion.span>
                      <span className="inline-block transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:tracking-wide group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]">
                        {item.label}
                      </span>
                    </motion.div>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
