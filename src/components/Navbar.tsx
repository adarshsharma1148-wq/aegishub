"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Shield,
  Bug,
  Terminal,
  Activity,
  Trophy,
  Building2,
  Lock,
  User,
  LogOut,
  LogIn,
  Compass,
  FolderGit2,
  Sun,
  Moon,
  Bell,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { GuidedTutorial } from "./GuidedTutorial";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

function getNavForRole(role?: string, primaryDomain?: string | null): NavItem[] {
  if (role === "company") {
    return [
      { href: "/", label: "Overview", icon: Shield },
      { href: "/company", label: "Company Hub", icon: Building2 },
      { href: "/programs", label: "Programs", icon: Bug },
      { href: "/leaderboard", label: "Career & Hire", icon: Trophy },
    ];
  }
  if (role === "admin") {
    return [
      { href: "/", label: "Overview", icon: Shield },
      { href: "/admin", label: "Admin Panel", icon: Lock },
      { href: "/company", label: "Companies", icon: Building2 },
      { href: "/leaderboard", label: "Career", icon: Trophy },
    ];
  }
  if (role === "student" || role === "researcher") {
    const dashHref = primaryDomain ? `/dashboard/${primaryDomain}` : "/domain-selection";
    const learnHref =
      primaryDomain === "devops"
        ? "/tracks/cloud-devops"
        : primaryDomain === "ai-ml"
        ? "/tracks/ai-machine-learning"
        : primaryDomain === "fullstack"
        ? "/tracks/web-development"
        : primaryDomain === "software-development"
        ? "/tracks/data-structures-algorithms"
        : "/tracks/cybersecurity";

    const baseItems: NavItem[] = [
      { href: dashHref, label: "Dashboard", icon: Shield },
      { href: learnHref, label: "Learn", icon: Activity },
      { href: "/projects", label: "Projects", icon: FolderGit2 },
      { href: "/workspace", label: "Workspace", icon: Terminal },
      { href: "/leaderboard", label: "Career", icon: Trophy },
    ];
    if (primaryDomain === "cybersecurity") {
      baseItems.splice(2, 0, { href: "/programs", label: "Bounties", icon: Bug });
    }
    return baseItems;
  }
  // Guest editorial navigation
  return [
    { href: "/", label: "Platform", icon: Shield },
    { href: "/domain-selection", label: "Domains", icon: Activity },
    { href: "/projects", label: "Projects", icon: FolderGit2 },
    { href: "/leaderboard", label: "Career", icon: Trophy },
  ];
}

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [tourOpen, setTourOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: string; title: string; detail: string; href: string; tone: string }>>([]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    fetch("/api/notifications", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { notifications: [] }))
      .then((d) => setNotifications(d.notifications || []))
      .catch(() => {});
  }, [user, pathname]);

  useEffect(() => {
    const saved = localStorage.getItem("aegishub-theme") as "dark" | "light" | null;
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("aegishub-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }

  const navItems = getNavForRole(user?.role, user?.primary_domain);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#070516]/30 backdrop-blur-3xl backdrop-saturate-200 shadow-[0_10px_36px_rgba(0,0,0,0.32),inset_0_-1px_0_rgba(255,255,255,0.08)] transition-colors">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-emerald-400 transition-transform duration-300 group-hover:scale-105">
                <Shield className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight">AegisHub</span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("?")[0]);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      active ? "text-white" : "text-slate-400 hover:text-slate-100"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="glass-pill absolute inset-0 -z-10 rounded-lg"
                      />
                    )}
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              title="Toggle Dark / Light Theme"
              className="glass-pill flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:text-white"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              onClick={() => setTourOpen(true)}
              className="glass-pill hidden sm:inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-200"
            >
              <Compass className="h-3.5 w-3.5 text-emerald-400" />
              Guide
            </button>

            {user ? (
              <>
                <div className="relative">
                  <button
                    onClick={() => setNotifOpen((o) => !o)}
                    title="Notifications"
                    className="glass-pill relative flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:text-white"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    {notifications.length > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-slate-950">
                        {notifications.length}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-white/15 bg-[#0b0820]/95 backdrop-blur-2xl p-3 shadow-2xl space-y-2 z-50">
                      <div className="flex items-center justify-between px-1 pb-1 border-b border-white/10">
                        <span className="text-xs font-bold text-white">Notifications</span>
                        <span className="text-[10px] text-slate-400">{notifications.length} active</span>
                      </div>
                      {notifications.length === 0 ? (
                        <div className="py-4 text-center text-xs text-slate-400">You&apos;re all caught up.</div>
                      ) : (
                        <div className="space-y-1.5 max-h-64 overflow-y-auto">
                          {notifications.map((n) => (
                            <Link
                              key={n.id}
                              href={n.href}
                              onClick={() => setNotifOpen(false)}
                              className="block rounded-xl border border-white/10 bg-white/[0.04] p-2.5 hover:bg-white/[0.09] transition-colors"
                            >
                              <div className="text-xs font-semibold text-white">{n.title}</div>
                              <div className="text-[11px] text-slate-400 truncate">{n.detail}</div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <Link
                  href="/profile"
                  className="glass-pill flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-200"
                >
                  <User className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="max-w-[100px] truncate">{user.name}</span>
                  {(user.role === "researcher" || user.role === "student") && (
                    <span className="font-mono text-[11px] text-emerald-400">{user.rank}p</span>
                  )}
                </Link>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-rose-400"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-slate-200 transition-colors"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      <GuidedTutorial open={tourOpen} onClose={() => setTourOpen(false)} />
    </>
  );
}
