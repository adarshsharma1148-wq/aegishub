"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Map, CheckCircle2, Lock, ExternalLink, BookmarkPlus, ArrowRight, Sparkles } from "lucide-react";
import { CAREER_DOMAIN_LIST, CareerDomainSlug, isValidCareerDomain } from "@/lib/domainWorkspaces";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedProgress, AnimatedSwitchTabs } from "@/components/ui/DesignSystem";

interface Milestone {
  id: string;
  title: string;
  tier: "beginner" | "intermediate" | "advanced";
  estimatedHours: number;
  recommendedWeeks: number;
  prerequisites: string[];
  description: string;
  skills: string[];
  resourceTitle: string;
  resourceUrl: string;
  practiceHref: string;
  completed: boolean;
  unlocked: boolean;
}

function RoadmapContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialDom = searchParams.get("domain") || user?.primary_domain || "cybersecurity";
  const [domain, setDomain] = useState<CareerDomainSlug>(isValidCareerDomain(initialDom) ? initialDom : "cybersecurity");

  const [expLevel, setExpLevel] = useState("beginner");
  const [hoursPerWeek, setHoursPerWeek] = useState(8);
  const [careerGoal, setCareerGoal] = useState("");
  const [jobRoles, setJobRoles] = useState<Array<{ role: string; summary: string; milestoneIds: string[] }>>([]);
  const [activeRole, setActiveRole] = useState<{ role: string; summary: string } | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [msg, setMsg] = useState("");

  const loadRoadmap = useCallback(async (overrideGoal?: string) => {
    const goalParam = overrideGoal ? `&goal=${encodeURIComponent(overrideGoal)}` : "";
    const res = await fetch(`/api/roadmap?domain=${domain}${goalParam}`, { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setMilestones(d.milestones || []);
      setJobRoles(d.jobRoles || []);
      setActiveRole(d.activeRole || null);
      setExpLevel(d.config?.experience_level || "beginner");
      setHoursPerWeek(d.config?.hours_per_week || 8);
      setCareerGoal(d.config?.career_goal || "");
    }
  }, [domain]);

  useEffect(() => {
    loadRoadmap();
  }, [loadRoadmap]);

  async function savePreferences(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain, experienceLevel: expLevel, hoursPerWeek, careerGoal }),
    });
    if (res.ok) {
      setMsg("Adaptive roadmap updated!");
      await loadRoadmap();
    } else {
      const d = await res.json();
      setMsg(d.error || "Sign in to save roadmap preferences.");
    }
  }

  async function toggleMilestone(milestoneId: string) {
    const res = await fetch("/api/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_milestone", domain, milestoneId }),
    });
    if (res.ok) await loadRoadmap();
    else setMsg("Sign in to track milestone completion.");
  }

  async function bookmarkResource(title: string, url: string) {
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "bookmark", domain, title, url }),
    });
    if (res.ok) setMsg(`Bookmarked "${title}" to your Personal Workspace!`);
  }

  const doneCount = milestones.filter((m) => m.completed).length;
  const pct = Math.round((doneCount / Math.max(1, milestones.length)) * 100);

  return (
    <div className="space-y-7 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Map className="h-6 w-6 text-emerald-400" />
            Personalised Learning Roadmap
          </h1>
          <p className="text-sm text-slate-400">
            Adaptive Beginner → Intermediate → Advanced progression with prerequisite tracking.
          </p>
        </div>
        <AnimatedSwitchTabs
          layoutId="roadmap-domain-tabs"
          active={domain}
          onChange={(d) => setDomain(d)}
          tabs={CAREER_DOMAIN_LIST.map((d) => ({ id: d.slug, label: d.shortTitle }))}
        />
      </div>

      {/* Adaptive Config */}
      <form onSubmit={savePreferences} className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Sparkles className="h-4 w-4" /> Adaptive Roadmap Generator
          </div>
          <span className="font-mono text-xs font-bold text-emerald-400">{pct}% Complete ({doneCount}/{milestones.length})</span>
        </div>
        <AnimatedProgress value={pct} />

        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Experience Level</label>
            <select
              value={expLevel}
              onChange={(e) => setExpLevel(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
            >
              <option value="beginner">Beginner (Enforce Prereqs)</option>
              <option value="intermediate">Intermediate (Unlock All)</option>
              <option value="advanced">Advanced (Fast Track)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Hours / Week</label>
            <input
              type="number"
              min={2}
              max={60}
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] text-slate-400 mb-1">Career Goal (Job Role in Domain)</label>
            <div className="flex gap-2">
              <select
                value={careerGoal}
                onChange={(e) => {
                  const nextGoal = e.target.value;
                  setCareerGoal(nextGoal);
                  loadRoadmap(nextGoal);
                }}
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
              >
                {jobRoles.map((jr) => (
                  <option key={jr.role} value={jr.role}>
                    {jr.role}
                  </option>
                ))}
              </select>
              <button type="submit" className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400">
                Save Goal
              </button>
            </div>
          </div>
        </div>
        {activeRole && (
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs text-slate-300">
            <strong className="text-emerald-300">{activeRole.role}:</strong> {activeRole.summary}
          </div>
        )}
        {msg && <div className="text-xs text-emerald-300">{msg}</div>}
      </form>

      {/* Timeline */}
      <div className="space-y-4">
        {milestones.map((m, idx) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            className={`glass-card rounded-2xl p-6 space-y-3 ${m.completed ? "border-emerald-500/40" : ""}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    m.tier === "beginner"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : m.tier === "intermediate"
                      ? "bg-cyan-500/15 text-cyan-300"
                      : "bg-violet-500/15 text-violet-300"
                  }`}
                >
                  {m.tier}
                </span>
                <h2 className="text-lg font-bold text-white">{m.title}</h2>
              </div>
              <div className="text-xs text-slate-400 font-mono">
                ~{m.estimatedHours}h ({m.recommendedWeeks} wk{m.recommendedWeeks > 1 ? "s" : ""})
              </div>
            </div>

            <p className="text-xs text-slate-300">{m.description}</p>

            <div className="flex flex-wrap gap-1.5">
              {m.skills.map((s) => (
                <span key={s} className="rounded-md bg-white/[0.04] backdrop-blur-md border border-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                  {s}
                </span>
              ))}
              {m.prerequisites.length > 0 && (
                <span className="text-[10px] text-slate-500 self-center ml-1">
                  Prereqs: {m.prerequisites.join(", ")}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <a
                  href={m.resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> {m.resourceTitle}
                </a>
                <button
                  type="button"
                  onClick={() => bookmarkResource(m.resourceTitle, m.resourceUrl)}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" /> Bookmark
                </button>
                <Link href={m.practiceHref} className="inline-flex items-center gap-1 text-emerald-300 hover:underline">
                  Practise <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <button
                onClick={() => toggleMilestone(m.id)}
                disabled={!m.unlocked && !m.completed}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  m.completed
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : m.unlocked
                    ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                    : "bg-white/[0.05] backdrop-blur-md text-slate-500 border border-white/5 cursor-not-allowed"
                }`}
              >
                {m.completed ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                  </>
                ) : m.unlocked ? (
                  "Mark Complete"
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" /> Complete Prereqs First
                  </>
                )}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md" />}>
      <RoadmapContent />
    </Suspense>
  );
}
