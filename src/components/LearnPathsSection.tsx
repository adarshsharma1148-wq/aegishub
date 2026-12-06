"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, Clock, CheckCircle2, CircleDot, Circle, ArrowRight, RotateCcw } from "lucide-react";
import { LEARN_PATHS, LearnPathSlug, resolveLearnPath } from "@/lib/learnCatalog";
import { AnimatedSwitchTabs } from "@/components/ui/DesignSystem";

interface CategorySummary {
  slug: string;
  title: string;
  pathSlug: LearnPathSlug;
  level: "beginner" | "intermediate" | "advanced";
  summary: string;
  totalModules: number;
  completedModules: number;
  status: "not_started" | "in_progress" | "completed";
  visited: boolean;
  lastVisitedAt: string | null;
  lastModuleId: string | null;
}

export function LearnPathsSection({ initialDomain }: { initialDomain: string }) {
  const [activePath, setActivePath] = useState<LearnPathSlug>(resolveLearnPath(initialDomain));
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    setActivePath(resolveLearnPath(initialDomain));
  }, [initialDomain]);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        path: activePath,
        level: levelFilter,
        status: statusFilter,
      });
      if (search.trim()) params.set("q", search.trim());
      const res = await fetch(`/api/learn?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setCategories(d.categories || []);
        setAuthenticated(Boolean(d.authenticated));
      }
    } finally {
      setLoading(false);
    }
  }, [activePath, levelFilter, statusFilter, search]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const pathSpec = LEARN_PATHS.find((p) => p.slug === activePath) || LEARN_PATHS[0];

  function formatDate(iso: string | null) {
    if (!iso) return null;
    const d = new Date(iso.replace(" ", "T") + "Z");
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  return (
    <section className="glass-card rounded-3xl p-6 space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
            5 Learning Paths • {pathSpec.categories.length} Categories in {pathSpec.title}
          </div>
          <h2 className="text-xl font-bold text-white mt-0.5">{pathSpec.title} Learning Path</h2>
          <p className="text-xs text-slate-400">{pathSpec.description}</p>
        </div>

        <AnimatedSwitchTabs
          layoutId="learn-path-switcher"
          active={activePath}
          onChange={(p) => setActivePath(p as LearnPathSlug)}
          tabs={LEARN_PATHS.map((p) => ({ id: p.slug, label: p.shortTitle }))}
        />
      </div>

      {/* Search & Filters */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories (e.g. Linux, OWASP, Kubernetes, RAG, SQL)..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md pl-8 pr-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by level"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
        >
          <option value="all">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select
          aria-label="Filter by progress"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
        >
          <option value="all">All Progress</option>
          <option value="not_started">Not started</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {!authenticated && (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs text-slate-400">
          Browse any category freely. <Link href="/login" className="text-emerald-400 underline">Sign in</Link> to save your lesson completions, visit history, and resume position.
        </div>
      )}

      {/* Category Chips / Cards */}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/[0.04]" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center space-y-3">
          <div className="text-sm font-medium text-slate-300">No categories match your current search or filters.</div>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setLevelFilter("all");
              setStatusFilter("all");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const statusLabel =
              cat.status === "completed"
                ? "Completed"
                : cat.status === "in_progress"
                ? "In progress"
                : "Not started";
            const statusStyle =
              cat.status === "completed"
                ? "text-emerald-300 bg-emerald-500/15 border-emerald-500/30"
                : cat.status === "in_progress"
                ? "text-cyan-300 bg-cyan-500/15 border-cyan-500/30"
                : "text-slate-400 bg-white/[0.04] border-white/10";
            const StatusIcon =
              cat.status === "completed" ? CheckCircle2 : cat.status === "in_progress" ? CircleDot : Circle;

            return (
              <Link
                key={cat.slug}
                href={`/tracks/${cat.pathSlug}/${cat.slug}`}
                className="group rounded-2xl border border-white/12 bg-white/[0.03] p-4 space-y-2.5 hover:border-cyan-400/40 hover:bg-white/[0.07] transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                      {cat.level}
                    </span>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusStyle}`}>
                      <StatusIcon className="h-3 w-3" /> {statusLabel}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{cat.summary}</p>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-400">
                  <span>
                    {cat.completedModules}/{cat.totalModules} modules
                    {cat.visited && cat.lastVisitedAt ? ` • Last opened ${formatDate(cat.lastVisitedAt)}` : ""}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                    Open <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
