"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Map,
  Award,
  BookOpen,
  Terminal,
  FolderGit2,
  Zap,
  Bot,
  Briefcase,
  BarChart3,
  Settings,
  ChevronRight,
  Shield,
  Cloud,
  Brain,
  Cpu,
  Code2,
  ArrowRight,
  Bug,
  Activity,
} from "lucide-react";
import { CAREER_DOMAINS, CAREER_DOMAIN_LIST, CareerDomainSlug, isValidCareerDomain } from "@/lib/domainWorkspaces";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedCounter, AnimatedLoader, GlitchSwitchText, Surface } from "@/components/ui/DesignSystem";
import { DomainMetricsChart } from "@/components/ui/DomainCharts";

const DOMAIN_CHART_HEX: Record<CareerDomainSlug, string> = {
  cybersecurity: "#6366f1",
  devops: "#06b6d4",
  "ai-ml": "#a855f7",
  "software-development": "#6366f1",
  fullstack: "#14b8a6",
};

const ICON_MAP: Record<CareerDomainSlug, React.ComponentType<{ className?: string }>> = {
  cybersecurity: Shield,
  devops: Cloud,
  "ai-ml": Brain,
  "software-development": Cpu,
  fullstack: Code2,
};

export default function DomainDashboardPage({ params }: { params: Promise<{ domain: string }> }) {
  const { domain: rawDomain } = use(params);
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [switching, setSwitching] = useState(false);

  const slug: CareerDomainSlug = isValidCareerDomain(rawDomain) ? rawDomain : "cybersecurity";
  const spec = CAREER_DOMAINS[slug];
  const DomainIcon = ICON_MAP[slug];

  async function switchDomain(nextSlug: CareerDomainSlug) {
    if (nextSlug === slug) return;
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
      router.push(`/dashboard/${nextSlug}`);
    } finally {
      setSwitching(false);
    }
  }

  const projectDomainSlug =
    slug === "cybersecurity"
      ? "cybersecurity"
      : slug === "devops"
      ? "cloud-devops"
      : slug === "ai-ml"
      ? "ai-machine-learning"
      : slug === "software-development"
      ? "data-structures-algorithms"
      : "web-development";

  const sidebarItems = [
    { label: "Overview", href: `/dashboard/${slug}`, icon: LayoutDashboard, active: true },
    { label: "Personal Workspace", href: "/workspace", icon: FolderGit2 },
    { label: "Learning Roadmap", href: `/roadmap?domain=${slug}`, icon: Map },
    { label: "Skills & Assessments", href: `/skills?domain=${slug}`, icon: Award },
    { label: "Learning Centre", href: spec.trackLink, icon: BookOpen },
    { label: "Practical Labs", href: spec.trackLink, icon: Terminal },
    { label: "Projects & Kanban", href: `/projects?domain=${projectDomainSlug}`, icon: FolderGit2 },
    { label: "Daily Challenge", href: `/challenges?domain=${slug}`, icon: Zap },
    { label: "Career & Hiring", href: "/leaderboard", icon: Briefcase },
    { label: "Profile & Settings", href: "/profile", icon: Settings },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr] items-start">
      {/* Floating Liquid Glass Sidebar */}
      <aside className="glass-card rounded-3xl p-4 space-y-4 lg:sticky lg:top-20">
        {/* Domain / Course Dropdown */}
        <div className="space-y-2">
          <label htmlFor="active-course-select" className="block px-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Active Course / Domain
          </label>
          <select
            id="active-course-select"
            disabled={switching}
            value={slug}
            onChange={(e) => switchDomain(e.target.value as CareerDomainSlug)}
            className={`w-full rounded-xl border ${spec.accentBorder} bg-white/[0.04] backdrop-blur-md px-3 py-2.5 text-xs font-semibold ${spec.accentColor} focus:outline-none cursor-pointer`}
          >
            {CAREER_DOMAIN_LIST.map((d) => (
              <option key={d.slug} value={d.slug} className="bg-white/[0.04] backdrop-blur-md text-white">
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
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                  item.active
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main Animated Domain Workspace */}
      {switching ? (
        <div className="glass-card rounded-3xl p-12">
          <AnimatedLoader label="Switching domain workspace..." />
        </div>
      ) : (
        <motion.div
          key={slug}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
            {/* Domain Hero */}
            <section className={`glass-card rounded-3xl p-7 border ${spec.accentBorder} space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <motion.div
                    initial={{ scale: 0.85, rotate: -8 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 360, damping: 22 }}
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${spec.accentBg} ${spec.accentBorder} ${spec.accentColor}`}
                  >
                    <DomainIcon className="h-6 w-6" />
                  </motion.div>
                  <div>
                    <div className={`text-[11px] font-semibold uppercase tracking-widest ${spec.accentColor}`}>
                      <GlitchSwitchText text={spec.tagline} triggerKey={`${slug}-tagline`} />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white">
                      <GlitchSwitchText text={`${spec.title} Workspace`} triggerKey={`${slug}-title`} />
                    </h1>
                  </div>
                </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={spec.trackLink}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-all"
                >
                  Open Lessons &amp; Code Lab <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {slug === "cybersecurity" && (
                  <>
                    <Link
                      href="/programs"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                    >
                      <Bug className="h-3.5 w-3.5" /> Bug Bounties
                    </Link>
                    <Link
                      href="/soc"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                    >
                      <Activity className="h-3.5 w-3.5" /> SOC Triage
                    </Link>
                  </>
                )}
              </div>
            </div>

            <p className="text-sm text-slate-300">{spec.description}</p>
          </section>

          {/* Daily Challenge + Quick Stats */}
          <div className="grid gap-5 md:grid-cols-2">
            <Surface interactive className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <Zap className="h-4 w-4" /> Today&apos;s Domain Challenge
              </div>
              <h2 className="text-lg font-bold text-white">{spec.dailyChallenge.title}</h2>
              <p className="text-xs text-slate-400">{spec.dailyChallenge.prompt}</p>
              <Link
                href={spec.dailyChallenge.ctaHref}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-transform active:scale-95"
              >
                Launch Challenge <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Surface>

            <Surface interactive delay={0.05} className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                <BarChart3 className="h-4 w-4" /> Your Progress &amp; Rank
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-3">
                  <div className="text-xl font-bold text-emerald-400 font-mono">
                    <AnimatedCounter value={user?.rank ?? 0} suffix=" pts" />
                  </div>
                  <div className="text-[11px] text-slate-400">Unified Score</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-3">
                  <div className="text-xl font-bold text-white uppercase">{user?.trust_level || "standard"}</div>
                  <div className="text-[11px] text-slate-400">Trust Level</div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
                <Bot className="h-4 w-4 text-emerald-400" />
                <span>Ask <strong>AegisAI</strong> in the bottom-right for a {spec.shortTitle} study plan.</span>
              </div>
            </Surface>
          </div>

          {/* Domain Curriculum Analytics Chart */}
          <Surface delay={0.08} className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">{spec.shortTitle} Track Composition</h2>
                <p className="text-xs text-slate-400">Live module distribution inside your selected domain workspace</p>
              </div>
              <span className={`rounded-full border ${spec.accentBorder} ${spec.accentBg} px-2.5 py-0.5 text-[10px] font-semibold ${spec.accentColor}`}>
                Real-Time Spec
              </span>
            </div>
            <DomainMetricsChart
              accentHex={DOMAIN_CHART_HEX[slug]}
              height={200}
              data={[
                { name: "Categories", value: spec.categories.length },
                { name: "Skills", value: spec.skillsCovered.length },
                { name: "Tools", value: spec.tools.length },
                { name: "Labs", value: spec.labs.length },
                { name: "Projects", value: spec.projects.length },
                { name: "Careers", value: spec.careers.length },
              ]}
            />
          </Surface>

          {/* Domain Curriculum Categories & Tools */}
          <div className="grid gap-5 md:grid-cols-2">
            <div className="glass-card rounded-2xl p-6 space-y-3">
              <h2 className="text-base font-bold text-white">Learning Categories ({spec.categories.length})</h2>
              <div className="flex flex-wrap gap-1.5">
                {spec.categories.map((c) => (
                  <span key={c} className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md px-2.5 py-1 text-[11px] text-slate-200">
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-3">
              <h2 className="text-base font-bold text-white">Tools &amp; Stack</h2>
              <div className="flex flex-wrap gap-1.5">
                {spec.tools.map((t) => (
                  <span key={t} className={`rounded-lg border ${spec.accentBorder} ${spec.accentBg} px-2.5 py-1 text-[11px] font-medium ${spec.accentColor}`}>
                    {t}
                  </span>
                ))}
              </div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 pt-2">Career Paths</h3>
              <div className="text-xs text-slate-300">{spec.careers.join(" • ")}</div>
            </div>
          </div>

          {/* Practical Labs & Projects */}
          <div className="grid gap-5 md:grid-cols-2">
            <div className="glass-card rounded-2xl p-6 space-y-3">
              <h2 className="text-base font-bold text-white">Practical Labs</h2>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {spec.labs.map((l) => (
                  <li key={l} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.04] backdrop-blur-md/50 px-3 py-2">
                    <span>{l}</span>
                    <Link href={spec.trackLink} className="text-emerald-400 hover:underline">Open →</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-3">
              <h2 className="text-base font-bold text-white">Domain Projects</h2>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {spec.projects.map((p) => (
                  <li key={p} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.04] backdrop-blur-md/50 px-3 py-2">
                    <span>{p}</span>
                    <Link href={`/projects?domain=${projectDomainSlug}`} className="text-cyan-400 hover:underline">Build →</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
