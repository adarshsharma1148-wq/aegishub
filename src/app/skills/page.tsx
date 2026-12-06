"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Award, AlertTriangle, CheckCircle2, X, Play } from "lucide-react";
import { CAREER_DOMAIN_LIST, CareerDomainSlug, isValidCareerDomain } from "@/lib/domainWorkspaces";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedSwitchTabs } from "@/components/ui/DesignSystem";

interface SkillMatrixItem {
  id: string;
  name: string;
  dependsOn: string[];
  assessed: boolean;
  assessmentScore: number | null;
  combinedScore: number;
  level: string;
  quiz: Array<{ prompt: string; options: string[] }>;
}

interface KnowledgeGap {
  skillId: string;
  skillName: string;
  reason: string;
}

function SkillsContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialDom = searchParams.get("domain") || user?.primary_domain || "cybersecurity";
  const [domain, setDomain] = useState<CareerDomainSlug>(isValidCareerDomain(initialDom) ? initialDom : "cybersecurity");

  const [skills, setSkills] = useState<SkillMatrixItem[]>([]);
  const [gaps, setGaps] = useState<KnowledgeGap[]>([]);
  const [labCount, setLabCount] = useState(0);

  // Active Quiz
  const [activeSkill, setActiveSkill] = useState<SkillMatrixItem | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizResult, setQuizResult] = useState<{ scorePct: number; levelAchieved: string; correct: number; total: number } | null>(null);

  const loadSkills = useCallback(async () => {
    const res = await fetch(`/api/roadmap?domain=${domain}`, { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setSkills(d.skills || []);
      setGaps(d.knowledgeGaps || []);
      setLabCount(d.practicalLabCount || 0);
    }
  }, [domain]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  async function submitQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSkill) return;
    const ansArray = activeSkill.quiz.map((_, i) => answers[i] || "");
    const res = await fetch("/api/skills/assess", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain, skillId: activeSkill.id, answers: ansArray }),
    });
    const d = await res.json();
    if (res.ok) {
      setQuizResult(d);
      await loadSkills();
    }
  }

  return (
    <div className="space-y-7 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Award className="h-6 w-6 text-cyan-400" />
            Skills Matrix &amp; Assessment Centre
          </h1>
          <p className="text-sm text-slate-400">
            Proficiency combines verified assessments + practical lab completions ({labCount} practical labs solved), never lessons alone.
          </p>
        </div>
        <AnimatedSwitchTabs
          layoutId="skills-domain-tabs"
          active={domain}
          onChange={(d) => setDomain(d)}
          tabs={CAREER_DOMAIN_LIST.map((d) => ({ id: d.slug, label: d.shortTitle }))}
        />
      </div>

      {/* Skill Matrix Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {skills.map((s, idx) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.06 }}
            className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-white">{s.name}</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    s.level === "advanced"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : s.level === "intermediate"
                      ? "bg-cyan-500/15 text-cyan-300"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {s.level}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Verified Proficiency</span>
                  <span className="font-mono font-bold text-white">{s.combinedScore}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.04] backdrop-blur-md border border-white/10 overflow-hidden">
                  <div className="h-full bg-cyan-400 transition-all duration-500" style={{ width: `${s.combinedScore}%` }} />
                </div>
              </div>

              <div className="text-[11px] text-slate-400">
                Quiz Score: {s.assessmentScore !== null ? `${s.assessmentScore}%` : "Not taken"}
                {s.dependsOn.length > 0 && ` • Depends on: ${s.dependsOn.join(", ")}`}
              </div>
            </div>

            <button
              onClick={() => {
                setActiveSkill(s);
                setAnswers({});
                setQuizResult(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-cyan-500 hover:text-slate-950 transition-all"
            >
              <Play className="h-3.5 w-3.5" /> {s.assessed ? "Retake Assessment" : "Take Skill Assessment"}
            </button>
          </motion.div>
        ))}
      </div>

      {/* Knowledge Gaps */}
      <div className="glass-card rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
          <AlertTriangle className="h-4 w-4" /> Knowledge Gap Detector
        </div>
        {gaps.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> No knowledge gaps detected in {domain}! All core skills verified at 60%+.
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {gaps.map((g) => (
              <div key={g.skillId} className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs">
                <strong className="text-white">{g.skillName}:</strong> <span className="text-slate-300">{g.reason}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assessment Modal */}
      <AnimatePresence>
        {activeSkill && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="glass-card w-full max-w-lg rounded-3xl p-6 space-y-4"
            >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">{activeSkill.name} Assessment</h3>
              <button onClick={() => setActiveSkill(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {quizResult ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 text-center space-y-1">
                  <div className="text-3xl font-bold text-emerald-300">{quizResult.scorePct}%</div>
                  <div className="text-xs text-slate-200">
                    {quizResult.correct}/{quizResult.total} correct • Verified Level:{" "}
                    <strong className="uppercase text-white">{quizResult.levelAchieved}</strong>
                  </div>
                </div>
                <button
                  onClick={() => setActiveSkill(null)}
                  className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submitQuiz} className="space-y-4">
                {activeSkill.quiz.map((q, qIdx) => (
                  <div key={qIdx} className="space-y-2">
                    <div className="text-xs font-semibold text-white">
                      {qIdx + 1}. {q.prompt}
                    </div>
                    <div className="space-y-1.5">
                      {q.options.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-slate-200 cursor-pointer"
                        >
                          <input
                            type="radio"
                            name={`quiz-${qIdx}`}
                            value={opt}
                            checked={answers[qIdx] === opt}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [qIdx]: e.target.value }))}
                            required
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-cyan-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                >
                  Submit Assessment
                </button>
              </form>
            )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SkillsPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md" />}>
      <SkillsContent />
    </Suspense>
  );
}
