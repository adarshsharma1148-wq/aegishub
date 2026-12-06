"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useGsapStaggerReveal } from "@/lib/useGsapScroll";
import {
  Shield,
  Cloud,
  Brain,
  Cpu,
  Code2,
  ArrowRight,
  Map,
  Terminal,
  FolderGit2,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { GuidedTutorial } from "./GuidedTutorial";
import { CAREER_DOMAIN_LIST, CareerDomainSlug } from "@/lib/domainWorkspaces";
import { AnimatedCounter, GlitchSwitchText, SectionHeader, Surface } from "./ui/DesignSystem";
import { FlowstateLandingSections } from "./FlowstateLandingSections";

interface PlatformStats {
  programs: number;
  labs: number;
  orgs: number;
  rewards: number;
  alerts: number;
}

const DOMAIN_ICONS: Record<CareerDomainSlug, React.ComponentType<{ className?: string }>> = {
  cybersecurity: Shield,
  devops: Cloud,
  "ai-ml": Brain,
  "software-development": Cpu,
  fullstack: Code2,
};

export function RoleHomeClient({ stats }: { stats: PlatformStats }) {
  const { user } = useAuth();
  const [tourOpen, setTourOpen] = useState(false);
  const [previewDomain, setPreviewDomain] = useState<CareerDomainSlug>("cybersecurity");
  const activePreview = CAREER_DOMAIN_LIST.find((d) => d.slug === previewDomain) ?? CAREER_DOMAIN_LIST[0];
  const domainsGridRef = useRef<HTMLDivElement>(null);
  useGsapStaggerReveal(domainsGridRef);

  const primaryHref =
    user?.role === "company"
      ? "/company"
      : user?.role === "admin"
      ? "/admin"
      : user?.primary_domain
      ? `/dashboard/${user.primary_domain}`
      : "/domain-selection";

  const primaryLabel =
    user?.role === "company"
      ? "Open Company Hub"
      : user?.role === "admin"
      ? "Open Admin Console"
      : user?.primary_domain
      ? "Enter My Workspace"
      : user
      ? "Choose Your Domain"
      : "Get Started Free";

  return (
    <div className="space-y-24">
      {/* 1. Editorial Hero Section */}
      <section className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] items-center pt-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-xs font-medium text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            One Platform • Five Specialised Engineering Environments
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-white">
            Master your technical domain in a workspace built for your craft.
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl">
            Not a generic course catalog. AegisHub pairs adaptive learning roadmaps, verified skill assessments,
            browser-isolated coding labs, Kanban project boards, and direct company hiring inside one cohesive operating
            system.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={user ? primaryHref : "/login"}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-slate-200 transition-all"
            >
              {user ? primaryLabel : "Start Free"} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/domain-selection"
              className="glass-pill inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-slate-200"
            >
              Explore 5 Domains
            </Link>
            <button
              onClick={() => setTourOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              <Compass className="h-4 w-4 text-emerald-400" /> Interactive Tour
            </button>
          </div>
        </motion.div>

        {/* Right: Minimalist Interactive System Architecture Summary Card */}
        <Surface delay={0.12} interactive className="p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-400">
                Live Ecosystem
              </div>
              <div className="text-sm font-semibold text-white mt-0.5">
                <GlitchSwitchText text={activePreview.title} triggerKey={activePreview.slug} />
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
              <motion.span
                animate={{ scale: [1, 1.35, 1], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="h-1.5 w-1.5 rounded-full bg-emerald-400"
              />
              Online
            </span>
          </div>

          {/* Quick Interactive Domain Switcher */}
          <div className="flex flex-wrap gap-1.5">
            {CAREER_DOMAIN_LIST.map((d) => {
              const active = d.slug === previewDomain;
              return (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => setPreviewDomain(d.slug)}
                  className={`relative rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active ? "text-slate-950 font-semibold" : "text-slate-400 hover:text-white bg-white/[0.03]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hero-domain-switch"
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                      className="absolute inset-0 rounded-lg bg-emerald-400"
                    />
                  )}
                  <span className="relative z-10">{d.shortTitle}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePreview.slug}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <p className="text-xs text-slate-400 leading-relaxed">{activePreview.description}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                  <div className="font-mono text-xl font-bold text-white">
                    <AnimatedCounter value={activePreview.skillsCovered.length} />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Skill Modules</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                  <div className="font-mono text-xl font-bold text-emerald-400">
                    <AnimatedCounter value={stats.labs} />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Platform Labs</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                  <div className="font-mono text-xl font-bold text-white">
                    <AnimatedCounter value={stats.orgs} />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Verified Companies</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/25 p-3.5">
                  <div className="font-mono text-xl font-bold text-white">
                    <AnimatedCounter value={stats.programs} />
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Active Challenges</div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="space-y-2 border-t border-white/10 pt-4 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              Single sign-on with Email OTP &amp; role-adaptive routing
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              Zero cross-domain clutter — each track stays strictly focused
            </div>
          </div>
        </Surface>
      </section>

      {/* 2. Five Domain Introductions */}
      <section className="space-y-8">
        <SectionHeader
          eyebrow="Specialised Environments"
          title="Five domains. One unified operating system."
          subtitle="Select your primary discipline during onboarding and enter a workspace tailored to your tools, labs, and career path."
          action={
            <Link href="/domain-selection" className="text-xs font-semibold text-emerald-400 hover:underline">
              Compare &amp; Select Domain →
            </Link>
          }
        />

        <div ref={domainsGridRef} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CAREER_DOMAIN_LIST.map((d, idx) => {
            const Icon = DOMAIN_ICONS[d.slug];
            return (
              <div key={d.slug} data-gsap-card className="h-full">
                <Surface delay={idx * 0.04} interactive className="p-6 h-full flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${d.accentBg} ${d.accentBorder} ${d.accentColor}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{d.title}</h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{d.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {d.skillsCovered.slice(0, 4).map((s) => (
                      <span key={s} className="rounded-md border border-white/10 bg-black/25 px-2 py-0.5 text-[10px] text-slate-300">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <Link
                  href={`/dashboard/${d.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-emerald-400 transition-colors pt-2 border-t border-white/10"
                >
                  Open {d.shortTitle} Workspace <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Surface>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Learning Methodology & Practical Ecosystem */}
      <section className="space-y-8">
        <SectionHeader
          eyebrow="Methodology"
          title="From structured fundamentals to production execution."
          subtitle="Every domain follows a disciplined progression combining theory, practical verification, and portfolio shipping."
        />

        <div className="grid gap-6 md:grid-cols-3">
          <Surface className="p-6 space-y-3">
            <Map className="h-5 w-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Adaptive Learning Roadmaps</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Beginner → Intermediate → Advanced milestones calibrated to your weekly hours and experience level, with
              prerequisite enforcement.
            </p>
          </Surface>
          <Surface delay={0.06} className="p-6 space-y-3">
            <Terminal className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Browser Code Labs &amp; Sandboxes</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Execute JavaScript challenges safely in isolated browser Web Workers, or run authorised security &amp; SOC
              triage inside dedicated cyber sandboxes.
            </p>
          </Surface>
          <Surface delay={0.12} className="p-6 space-y-3">
            <FolderGit2 className="h-5 w-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white">Project Centre &amp; Kanban</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Manage project milestones on interactive Kanban boards, share GitHub repositories, and build a verifiable
              engineering portfolio.
            </p>
          </Surface>
        </div>
      </section>

      {/* 4. AI Mentor & Career Development Showcase */}
      <section className="grid gap-6 md:grid-cols-2">
        <Surface className="p-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <Bot className="h-4 w-4" /> Context-Aware Guidance
          </div>
          <h3 className="text-2xl font-bold text-white">AegisAI Domain Mentor</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Built directly into every workspace to answer architecture questions, explain scoring and skill gaps, and
            guide your next milestone without leaving the page.
          </p>
          <Link href="/skills" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline">
            Explore Skills &amp; Gap Analysis →
          </Link>
        </Surface>

        <Surface delay={0.08} className="p-8 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
            <Briefcase className="h-4 w-4" /> Talent Discovery
          </div>
          <h3 className="text-2xl font-bold text-white">Verified Skills Lead Directly to Hiring</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Companies browse ranked learners across all five domains, inspect verified practical achievements, and send
            direct hiring interest with learner consent.
          </p>
          <Link href="/leaderboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:underline">
            View Unified Leaderboard →
          </Link>
        </Surface>
      </section>

      <FlowstateLandingSections primaryHref={user ? primaryHref : "/login"} />

      {/* 5. Professional Footer */}
      <footer className="border-t border-white/10 pt-10 pb-4 grid gap-8 sm:grid-cols-3 text-xs text-slate-400">
        <div className="space-y-2">
          <div className="text-sm font-bold text-white">AegisHub</div>
          <p className="leading-relaxed">
            A unified, personalised technical development platform for learners, engineers, security researchers, and
            hiring teams.
          </p>
        </div>
        <div className="space-y-2">
          <div className="font-semibold text-white">Workspaces</div>
          <div className="grid grid-cols-2 gap-1.5">
            {CAREER_DOMAIN_LIST.map((d) => (
              <Link key={d.slug} href={`/dashboard/${d.slug}`} className="hover:text-white transition-colors">
                {d.shortTitle}
              </Link>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <div className="font-semibold text-white">Platform</div>
          <div className="flex flex-col gap-1.5">
            <Link href="/roadmap" className="hover:text-white">Learning Roadmaps</Link>
            <Link href="/skills" className="hover:text-white">Skills &amp; Assessments</Link>
            <Link href="/projects" className="hover:text-white">Project Showcase</Link>
            <Link href="/login" className="hover:text-white">Sign In / Register</Link>
          </div>
        </div>
      </footer>

      <GuidedTutorial open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
}
