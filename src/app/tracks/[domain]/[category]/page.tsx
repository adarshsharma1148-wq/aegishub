"use client";

import { useEffect, useState, use, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  ShieldAlert,
  Wrench,
  FolderGit2,
  Target,
  PlayCircle,
  BookOpen,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedProgress } from "@/components/ui/DesignSystem";
import { LearnModule, resolveLearnPath } from "@/lib/learnCatalog";

interface CategoryDetail {
  slug: string;
  title: string;
  pathSlug: string;
  level: string;
  summary: string;
  prerequisites: string[];
  learningGoals: string[];
  modules: LearnModule[];
  handsOnLabs: Array<{ title: string; task: string; safety: string }>;
  projects: Array<{ title: string; outcome: string }>;
  checkpoints: string[];
  status: "not_started" | "in_progress" | "completed";
  visited: boolean;
  lastVisitedAt: string | null;
  visitCount: number;
  completedModuleIds: string[];
  resumeModuleId: string | null;
}

export default function CategoryTopicPage({
  params,
}: {
  params: Promise<{ domain: string; category: string }>;
}) {
  const { domain, category } = use(params);
  const pathSlug = resolveLearnPath(domain);
  const { user, refreshUser } = useAuth();
  const [detail, setDetail] = useState<CategoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/learn?path=${encodeURIComponent(pathSlug)}&category=${encodeURIComponent(category)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const d = await res.json();
        setDetail(d.categoryDetail || null);
      }
    } finally {
      setLoading(false);
    }
  }, [pathSlug, category]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  // Record real visit in DB when signed in
  useEffect(() => {
    if (!user) return;
    fetch("/api/learn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "visit", pathSlug, categorySlug: category }),
    }).catch(() => {});
  }, [user, pathSlug, category]);

  async function toggleModule(moduleId: string) {
    setFeedback("");
    const res = await fetch("/api/learn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_module",
        pathSlug,
        categorySlug: category,
        moduleId,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setFeedback(d.error || "Sign in to save your progress.");
      return;
    }
    setFeedback(
      d.completed
        ? `Module marked complete! ${d.pointsAwarded ? `+${d.pointsAwarded} points earned.` : ""}`
        : "Module marked incomplete."
    );
    await loadDetail();
    await refreshUser();
  }

  if (loading) {
    return <div className="h-72 animate-pulse rounded-3xl border border-white/10 bg-white/[0.04]" />;
  }

  if (!detail) {
    return (
      <div className="glass-card rounded-2xl p-6 space-y-3">
        <h1 className="text-xl font-bold text-white">Topic Not Found</h1>
        <Link href={`/tracks/${pathSlug}`} className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Learning Path
        </Link>
      </div>
    );
  }

  const doneSet = new Set(detail.completedModuleIds);
  const doneCount = detail.modules.filter((m) => doneSet.has(m.id)).length;
  const pct = Math.round((doneCount / Math.max(1, detail.modules.length)) * 100);
  const statusLabel =
    detail.status === "completed" ? "Completed" : detail.status === "in_progress" ? "In progress" : "Not started";

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/tracks/${pathSlug}`} className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {pathSlug} Learning Path
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-semibold uppercase text-slate-200">
            {detail.level}
          </span>
          <span className="rounded-full border border-cyan-500/35 bg-cyan-500/15 px-3 py-1 font-semibold text-cyan-300">
            {statusLabel}
          </span>
          {detail.visited && detail.lastVisitedAt && (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-slate-300">
              Visited • Last opened {new Date(detail.lastVisitedAt.replace(" ", "T") + "Z").toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {/* Hero */}
      <section className="glass-card rounded-3xl p-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
              {pathSlug} • Structured Topic Roadmap
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">{detail.title}</h1>
            <p className="text-sm text-slate-300">{detail.summary}</p>
          </div>

          {detail.resumeModuleId && detail.status === "in_progress" && (
            <a
              href={`#module-${detail.resumeModuleId}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              <PlayCircle className="h-4 w-4" /> Resume Where Left Off
            </a>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Topic Progress</span>
            <span className="font-mono font-semibold text-emerald-400">
              {doneCount}/{detail.modules.length} modules ({pct}%)
            </span>
          </div>
          <AnimatedProgress value={pct} />
        </div>

        <div className="grid gap-4 pt-2 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-cyan-400" /> Suggested Prerequisites
            </div>
            <ul className="space-y-1 text-xs text-slate-300">
              {detail.prerequisites.map((p) => (
                <li key={p}>• {p}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-emerald-400" /> Learning Goals
            </div>
            <ul className="space-y-1 text-xs text-slate-300">
              {detail.learningGoals.map((g) => (
                <li key={g}>• {g}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {feedback && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
          {feedback}
        </div>
      )}

      {/* Ordered Modules */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">Ordered Roadmap Modules (Beginner → Advanced)</h2>
        {detail.modules.map((mod) => {
          const isDone = doneSet.has(mod.id);
          const isResume = detail.resumeModuleId === mod.id && !isDone;
          return (
            <div
              key={mod.id}
              id={`module-${mod.id}`}
              className={`glass-card rounded-2xl p-6 space-y-3 border ${
                isResume ? "border-cyan-400/50" : isDone ? "border-emerald-500/35" : "border-white/10"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">
                    {mod.level}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" /> {mod.durationMin} min
                  </span>
                  {isResume && (
                    <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                      Resume Here
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleModule(mod.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isDone
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                  {isDone ? "Completed" : "Mark Lesson Complete (+5 pts)"}
                </button>
              </div>

              <h3 className="text-lg font-bold text-white">{mod.title}</h3>
              <p className="text-xs text-cyan-200">{mod.goal}</p>

              <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Key Concepts</div>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {mod.concepts.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs">
                  <div className="font-semibold text-emerald-300 mb-1">Hands-On Exercise</div>
                  <p className="text-slate-300">{mod.practiceExercise}</p>
                </div>
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs">
                  <div className="font-semibold text-amber-300 flex items-center gap-1 mb-1">
                    <ShieldAlert className="h-3.5 w-3.5" /> Safe Practice Guide
                  </div>
                  <p className="text-amber-100/90">{mod.safePracticeNote}</p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Labs, Projects & Review Checkpoints */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Wrench className="h-4 w-4 text-violet-400" /> Hands-On Labs
          </h3>
          {detail.handsOnLabs.map((l) => (
            <div key={l.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs space-y-1">
              <div className="font-semibold text-white">{l.title}</div>
              <p className="text-slate-300">{l.task}</p>
              <div className="text-[11px] text-amber-300">{l.safety}</div>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <FolderGit2 className="h-4 w-4 text-emerald-400" /> Practical Projects
          </h3>
          {detail.projects.map((p) => (
            <div key={p.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs space-y-1">
              <div className="font-semibold text-white">{p.title}</div>
              <p className="text-slate-300">{p.outcome}</p>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-cyan-400" /> Review Checkpoints
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {detail.checkpoints.map((cp) => (
              <li key={cp} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                ✓ {cp}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
