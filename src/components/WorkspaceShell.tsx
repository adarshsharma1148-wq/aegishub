"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [switching, setSwitching] = useState(false);

  const showSidebar = WORKSPACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!showSidebar) {
    return <>{children}</>;
  }

  const activeSlug = inferDomainFromPath(pathname, user?.primary_domain);
  const spec = CAREER_DOMAINS[activeSlug];
  const projectDomainSlug = getProjectDomainSlug(activeSlug);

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

  const sidebarItems = [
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
    <div className="grid gap-6 lg:grid-cols-[260px_1fr] items-start">
      <aside className="glass-card rounded-3xl p-4 space-y-4 lg:sticky lg:top-20">
        <div className="space-y-2">
          <label
            htmlFor="global-active-course-select"
            className="block px-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400"
          >
            Active Course / Domain
          </label>
          <select
            id="global-active-course-select"
            disabled={switching}
            value={activeSlug}
            onChange={(e) => handleDomainSwitch(e.target.value as CareerDomainSlug)}
            className={`w-full rounded-xl border ${spec.accentBorder} bg-white/[0.04] backdrop-blur-md px-3 py-2.5 text-xs font-semibold ${spec.accentColor} focus:outline-none cursor-pointer`}
          >
            {CAREER_DOMAIN_LIST.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <div className="border-t border-white/10 pt-3 space-y-1">
          <div className="px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1">
            Workspace Modules
          </div>
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.match || pathname.startsWith(`${item.match}/`);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-white/10 text-white shadow-sm"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </aside>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
