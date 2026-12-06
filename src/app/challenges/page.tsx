"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Zap, CheckCircle2, Lightbulb, ArrowRight, Flame } from "lucide-react";
import { CAREER_DOMAIN_LIST, CareerDomainSlug, isValidCareerDomain } from "@/lib/domainWorkspaces";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedSwitchTabs } from "@/components/ui/DesignSystem";

interface DailyChallenge {
  id: string;
  domain: string;
  title: string;
  prompt: string;
  hint: string;
  points: number;
  labHref: string;
  completed: boolean;
  explanation: string | null;
}

function ChallengesContent() {
  const { user, refreshUser } = useAuth();
  const searchParams = useSearchParams();
  const urlDom = searchParams.get("domain") || user?.primary_domain || "ai-ml";
  const [domain, setDomain] = useState<CareerDomainSlug>(isValidCareerDomain(urlDom) ? urlDom : "ai-ml");

  const [today, setToday] = useState("");
  const [challenges, setChallenges] = useState<DailyChallenge[]>([]);
  const [totalCompleted, setTotalCompleted] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});

  useEffect(() => {
    const paramDom = searchParams.get("domain");
    if (isValidCareerDomain(paramDom)) setDomain(paramDom);
    else if (isValidCareerDomain(user?.primary_domain)) setDomain(user!.primary_domain as CareerDomainSlug);
  }, [searchParams, user]);

  const loadChallenges = useCallback(async () => {
    const res = await fetch(`/api/daily-challenges?domain=${domain}`, { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setToday(d.today);
      setChallenges(d.challenges || []);
      setTotalCompleted(d.totalCompleted || 0);
    }
  }, [domain]);

  useEffect(() => {
    loadChallenges();
  }, [loadChallenges]);

  async function submitAnswer(id: string, e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/daily-challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeId: id, answer: answers[id] || "" }),
    });
    const d = await res.json();
    if (!res.ok) {
      setFeedback((prev) => ({ ...prev, [id]: { ok: false, text: d.error || "Sign in to submit." } }));
    } else {
      setFeedback((prev) => ({ ...prev, [id]: { ok: d.isCorrect, text: d.message } }));
      if (d.isCorrect) {
        await loadChallenges();
        await refreshUser();
      }
    }
  }

  return (
    <div className="space-y-7 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Zap className="h-6 w-6 text-amber-400" />
            Domain Challenges ({today})
          </h1>
          <p className="text-sm text-slate-400">
            5 dedicated challenges for your selected domain (+25 pts each). Zero unrelated domain clutter.
          </p>
        </div>
        <div className="glass-pill rounded-2xl px-4 py-2 flex items-center gap-2 text-xs font-semibold text-amber-300">
          <Flame className="h-4 w-4 text-amber-400" />
          Total Solves: {totalCompleted}
        </div>
      </div>

      {/* Domain Filter */}
      <AnimatedSwitchTabs
        layoutId="challenges-domain-tabs"
        active={domain}
        onChange={(d) => setDomain(d)}
        tabs={CAREER_DOMAIN_LIST.map((d) => ({ id: d.slug, label: d.shortTitle }))}
      />

      <div className="grid gap-5 md:grid-cols-2">
        {challenges.map((c, idx) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            className="glass-card rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-cyan-300">
                {c.domain}
              </span>
              {c.completed ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Completed (+{c.points} pts)
                </span>
              ) : (
                <span className="text-xs font-semibold text-amber-300">+{c.points} pts</span>
              )}
            </div>

            <h2 className="text-lg font-bold text-white">{c.title}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{c.prompt}</p>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setHintsOpen((prev) => ({ ...prev, [c.id]: !prev[c.id] }))}
                className="inline-flex items-center gap-1 text-amber-300 hover:underline"
              >
                <Lightbulb className="h-3.5 w-3.5" /> {hintsOpen[c.id] ? "Hide Hint" : "Show Hint"}
              </button>
              <Link href={c.labHref} className="inline-flex items-center gap-1 text-emerald-300 hover:underline">
                Open Domain Lab <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {hintsOpen[c.id] && <div className="text-xs text-amber-200/90">Hint: {c.hint}</div>}

            {c.completed && c.explanation ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                <strong>Explanation:</strong> {c.explanation}
              </div>
            ) : (
              <form onSubmit={(e) => submitAnswer(c.id, e)} className="flex gap-2">
                <input
                  required
                  value={answers[c.id] || ""}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [c.id]: e.target.value }))}
                  placeholder="Enter answer..."
                  className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                />
                <button type="submit" className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400">
                  Submit
                </button>
              </form>
            )}

            {feedback[c.id] && (
              <div className={`text-xs ${feedback[c.id].ok ? "text-emerald-300" : "text-rose-300"}`}>
                {feedback[c.id].text}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default function ChallengesPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md" />}>
      <ChallengesContent />
    </Suspense>
  );
}
