"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, Terminal, FolderKanban, User } from "lucide-react";
import { useAuth } from "./AuthProvider";

export function MobileTabBar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const dom = user?.primary_domain;
  const overviewHref = dom ? `/dashboard/${dom}` : "/";
  const learnHref =
    dom === "cybersecurity"
      ? "/tracks/cybersecurity"
      : dom === "devops"
      ? "/tracks/cloud-devops"
      : dom === "ai-ml"
      ? "/tracks/ai-machine-learning"
      : dom === "fullstack"
      ? "/tracks/web-development"
      : "/tracks/data-structures-algorithms";
  const labsHref = dom === "cybersecurity" ? "/labs" : learnHref;

  const tabs = [
    { href: overviewHref, label: "Dashboard", icon: LayoutDashboard },
    { href: dom ? `/roadmap?domain=${dom}` : learnHref, label: "Roadmap", icon: BookOpen },
    { href: labsHref, label: dom === "cybersecurity" ? "Labs" : "Code", icon: Terminal },
    { href: "/workspace", label: "Workspace", icon: FolderKanban },
    { href: user ? "/profile" : "/login", label: user ? "Profile" : "Sign In", icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-3 left-3 right-3 z-40 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-xl px-2 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.4)]">
      <div className="grid grid-cols-5 gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const baseHref = t.href.split("?")[0];
          const active = baseHref === "/" ? pathname === "/" : pathname.startsWith(baseHref.split("/").slice(0, 2).join("/"));
          return (
            <Link
              key={t.label}
              href={t.href}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium transition-colors ${
                active
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
