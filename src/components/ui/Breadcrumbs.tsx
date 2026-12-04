"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  tracks: "Learning Centre",
  roadmap: "Learning Roadmap",
  skills: "Skills & Assessments",
  labs: "Practical Labs",
  projects: "Projects",
  challenges: "Daily Challenges",
  workspace: "Personal Workspace",
  leaderboard: "Career Centre",
  profile: "Profile & Settings",
  programs: "Bug Bounties",
  soc: "SOC Triage",
  company: "Company Hub",
  admin: "Admin Panel",
  cybersecurity: "Cybersecurity",
  devops: "DevOps & Cloud",
  "ai-ml": "AI & ML",
  "software-development": "Software Development",
  fullstack: "Full-stack Development",
};

function BreadcrumbsInner() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const { user } = useAuth();

  if (pathname === "/" || pathname === "/login" || pathname === "/domain-selection") {
    return null;
  }

  const parts = pathname.split("/").filter(Boolean);
  const domainQuery = searchParams?.get("domain") || user?.primary_domain || null;

  const crumbs: Array<{ label: string; href: string }> = [{ label: "Home", href: "/" }];

  if (domainQuery && !parts.includes("dashboard") && !parts.includes("tracks") && !parts.includes("admin") && !parts.includes("company")) {
    crumbs.push({
      label: SEGMENT_LABELS[domainQuery] || domainQuery,
      href: `/dashboard/${domainQuery}`,
    });
  }

  let acc = "";
  parts.forEach((part, idx) => {
    acc += `/${part}`;
    if (part === "dashboard" && parts[idx + 1]) return;
    const label = SEGMENT_LABELS[part] || decodeURIComponent(part).replace(/-/g, " ");
    crumbs.push({ label, href: acc });
  });

  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
      {crumbs.map((c, idx) => {
        const isLast = idx === crumbs.length - 1;
        return (
          <React.Fragment key={`${c.href}-${idx}`}>
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-600" />}
            {isLast ? (
              <span className="font-medium text-white capitalize">{c.label}</span>
            ) : (
              <Link
                href={c.href}
                className="inline-flex items-center gap-1 hover:text-white transition-colors capitalize"
              >
                {idx === 0 && <Home className="h-3 w-3" />}
                {c.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function Breadcrumbs() {
  return (
    <React.Suspense fallback={null}>
      <BreadcrumbsInner />
    </React.Suspense>
  );
}
