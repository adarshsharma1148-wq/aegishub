"use client";

import { useEffect, useState, use, useCallback } from "react";
import Link from "next/link";
import {
  BookOpen,
  HelpCircle,
  Code2,
  Bug,
  CheckCircle2,
  Lightbulb,
  Play,
  Activity,
  ArrowRight,
  FolderGit2,
  Award,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedProgress, AnimatedSwitchTabs } from "@/components/ui/DesignSystem";
import { LearnPathsSection } from "@/components/LearnPathsSection";

interface DomainInfo {
  id: number;
  slug: string;
  short_name: string;
  name: string;
  description: string;
  accent: string;
}

interface Lesson {
  id: number;
  title: string;
  summary: string;
  content: string;
  points: number;
  completed: boolean;
}

interface Question {
  id: number;
  title: string;
  qtype: "mcq" | "short" | "flag";
  prompt: string;
  options: string[];
  hint: string;
  points: number;
  solved: boolean;
  explanation: string | null;
}

interface CodingLab {
  id: number;
  slug: string;
  title: string;
  prompt: string;
  starter_code: string;
  test_cases: Array<{ input: unknown[]; expected: unknown }>;
  badge_name: string;
  completed: boolean;
}

interface DomainHubData {
  domain: DomainInfo;
  lessons: Lesson[];
  questions: Question[];
  codingLab: CodingLab | null;
  ideas: Array<{ id: number; title: string; summary: string; difficulty: string; tags: string }>;
  programs: Array<{ id: number; title: string; description: string; org_name: string; reward_table: Record<string, number> }>;
  interactiveLabs: Array<{ id: number; slug: string; title: string; difficulty: string; description: string; base_points: number }>;
}

const ALL_HUBS = [
  { slug: "programming-fundamentals", label: "Programming" },
  { slug: "data-structures-algorithms", label: "DSA" },
  { slug: "web-development", label: "Web & Fullstack" },
  { slug: "databases-sql", label: "Databases & SQL" },
  { slug: "ai-machine-learning", label: "AI & ML" },
  { slug: "cybersecurity", label: "Cybersecurity" },
  { slug: "systems-networking", label: "Systems & Net" },
  { slug: "cloud-devops", label: "Cloud & DevOps" },
];

export default function DomainHubPage({ params }: { params: Promise<{ domain: string }> }) {
  const { domain: slug } = use(params);
  const { refreshUser } = useAuth();
  const [data, setData] = useState<DomainHubData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"learn" | "practice" | "code" | "challenges">("learn");

  // Practice state
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<number, boolean>>({});
  const [qFeedback, setQFeedback] = useState<Record<number, { ok: boolean; text: string }>>({});
  const [lessonMsg, setLessonMsg] = useState("");

  // Browser Web Worker Code Editor state
  const [code, setCode] = useState("");
  const [workerOutput, setWorkerOutput] = useState('Click "Run Tests in Browser" to execute your solve() function inside an isolated Web Worker.');

  const loadHub = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/domains/${slug}`, { cache: "no-store" });
      if (res.ok) {
        const d = (await res.json()) as DomainHubData;
        setData(d);
        if (d.codingLab) {
          setCode((prev) => prev || d.codingLab!.starter_code);
        }
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    setCode("");
    setLessonMsg("");
    setQFeedback({});
    loadHub();
  }, [slug, loadHub]);

  async function completeLesson(lessonId: number) {
    setLessonMsg("");
    const res = await fetch(`/api/lessons/${lessonId}/complete`, { method: "POST" });
    const d = await res.json();
    if (!res.ok) {
      setLessonMsg(d.error || "Sign in to earn lesson points.");
    } else {
      setLessonMsg(d.message);
      await loadHub();
      await refreshUser();
    }
  }

  async function submitQuestion(qId: number, e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/questions/${qId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: answers[qId] || "" }),
    });
    const d = await res.json();
    if (!res.ok) {
      setQFeedback((prev) => ({ ...prev, [qId]: { ok: false, text: d.error || "Sign in to submit answers." } }));
    } else {
      setQFeedback((prev) => ({ ...prev, [qId]: { ok: d.isCorrect, text: d.message } }));
      if (d.isCorrect) {
        await loadHub();
        await refreshUser();
      }
    }
  }

  function runInWebWorker() {
    if (!data?.codingLab) return;
    setWorkerOutput("Running tests in isolated browser Web Worker...");
    const worker = new Worker("/lab_worker.js");
    let done = false;

    const timer = setTimeout(() => {
      if (!done) {
        done = true;
        worker.terminate();
        setWorkerOutput("Execution timed out (1500ms limit). Check for infinite loops.");
      }
    }, 1500);

    worker.onmessage = async (ev) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      worker.terminate();

      const res = ev.data;
      if (!res.ok) {
        setWorkerOutput(`Error: ${res.error}`);
        return;
      }

      const lines = res.results.map(
        (r: { index: number; input: unknown; expected: unknown; actual: unknown; passed: boolean }) =>
          `[${r.passed ? "PASS" : "FAIL"}] Test #${r.index} | input=${JSON.stringify(r.input)} | expected=${JSON.stringify(
            r.expected
          )} | got=${JSON.stringify(r.actual)}`
      );

      if (res.allPassed) {
        lines.push("\nAll test cases passed! Saving completion badge...");
        setWorkerOutput(lines.join("\n"));
        const badgeRes = await fetch(`/api/coding-labs/${data.codingLab!.slug}/complete`, { method: "POST" });
        if (badgeRes.ok) {
          const bData = await badgeRes.json();
          setWorkerOutput((prev) => `${prev}\nBadge unlocked: ${bData.badge}`);
          await loadHub();
        }
      } else {
        setWorkerOutput(lines.join("\n"));
      }
    };

    worker.postMessage({ code, testCases: data.codingLab.test_cases });
  }

  if (loading) {
    return <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md" />;
  }
  if (!data) {
    return (
      <div className="glass-card rounded-2xl p-6 text-sm text-slate-300">
        Domain hub not found. <Link href="/tracks/cybersecurity" className="text-emerald-400 underline">Go to Cybersecurity Hub</Link>
      </div>
    );
  }

  const totalItems = data.lessons.length + data.questions.length;
  const doneItems = data.lessons.filter((l) => l.completed).length + data.questions.filter((q) => q.solved).length;
  const pct = Math.round((doneItems / Math.max(1, totalItems)) * 100);

  return (
    <div className="space-y-7 animate-fade-up">
      {/* 8-Domain Hub Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-md/75 p-2">
        {ALL_HUBS.map((h) => (
          <Link
            key={h.slug}
            href={`/tracks/${h.slug}`}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
              h.slug === slug ? "bg-emerald-500 text-slate-950 shadow-sm" : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            {h.label}
          </Link>
        ))}
      </div>

      {/* Domain Hub Hero + Progress */}
      <section className={`glass-card rounded-3xl p-7 border ${data.domain.accent} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
              AegisHub Domain Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-0.5">{data.domain.name}</h1>
            <p className="text-sm text-slate-300 mt-1 max-w-3xl">{data.domain.description}</p>
          </div>
          {slug === "cybersecurity" && (
            <div className="flex flex-wrap gap-2">
              <Link
                href="/soc"
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
              >
                <Activity className="h-4 w-4" /> SOC Triage Stream
              </Link>
              <Link
                href="/programs?domain=cybersec"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
              >
                <Bug className="h-4 w-4" /> Bug Bounty &amp; Pentest
              </Link>
            </div>
          )}
        </div>

        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">
              Domain Mastery: <strong className="text-white">{doneItems}/{totalItems}</strong> lessons &amp; questions completed
            </span>
            <span className="font-mono font-bold text-emerald-400">{pct}%</span>
          </div>
          <AnimatedProgress value={pct} />
        </div>
      </section>

      {/* Hub Section Tabs */}
      <AnimatedSwitchTabs
        layoutId="track-hub-tabs"
        active={tab}
        onChange={(next) => setTab(next)}
        tabs={[
          { id: "learn", label: `Deep Lessons (${data.lessons.length})`, icon: <BookOpen className="h-3.5 w-3.5" /> },
          { id: "practice", label: `Practice Questions (${data.questions.length})`, icon: <HelpCircle className="h-3.5 w-3.5" /> },
          { id: "code", label: slug === "cybersecurity" ? "Browser Code Editor & Sandbox Labs" : "Browser Code Editor", icon: <Code2 className="h-3.5 w-3.5" /> },
          { id: "challenges", label: slug === "cybersecurity" ? `Bounties & Project Ideas (${data.programs.length + data.ideas.length})` : `Project Ideas (${data.ideas.length})`, icon: <FolderGit2 className="h-3.5 w-3.5" /> },
        ]}
      />

      {/* TAB 1: Structured Learning Paths + Deep Lessons */}
      {tab === "learn" && (
        <div className="space-y-6">
          <LearnPathsSection initialDomain={slug} />
          {lessonMsg && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
              {lessonMsg}
            </div>
          )}
          {data.lessons.map((l) => (
            <div key={l.id} className="glass-card rounded-2xl p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white">{l.title}</h2>
                {l.completed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                  </span>
                ) : (
                  <span className="rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-1 text-xs text-slate-300">
                    +{l.points} pts
                  </span>
                )}
              </div>
              <div className="text-xs font-medium text-cyan-300">{l.summary}</div>
              <div className="whitespace-pre-line text-sm text-slate-300 leading-relaxed border-t border-white/10 pt-3">
                {l.content}
              </div>
              {!l.completed && (
                <div className="pt-2">
                  <button
                    onClick={() => completeLesson(l.id)}
                    className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
                  >
                    Mark Complete (+{l.points} pts)
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: Practice Questions (MCQ, Short Answer, Flag) */}
      {tab === "practice" && (
        <div className="space-y-4">
          {data.questions.map((q) => (
            <div key={q.id} className="glass-card rounded-2xl p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">{q.title}</h3>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">
                    {q.qtype}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    +{q.points} pts
                  </span>
                </div>
                {q.solved && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Solved
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-200">{q.prompt}</p>

              {q.hint && (
                <div>
                  <button
                    type="button"
                    onClick={() => setHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                    className="inline-flex items-center gap-1 text-xs text-amber-300 hover:underline"
                  >
                    <Lightbulb className="h-3.5 w-3.5" /> {hintsOpen[q.id] ? "Hide Hint" : "Show Hint"}
                  </button>
                  {hintsOpen[q.id] && <div className="mt-1.5 text-xs text-amber-200/90">Hint: {q.hint}</div>}
                </div>
              )}

              {q.solved && q.explanation ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              ) : (
                <form onSubmit={(e) => submitQuestion(q.id, e)} className="space-y-3 pt-1">
                  {q.qtype === "mcq" && q.options.length > 0 ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-slate-200 cursor-pointer hover:border-white/15"
                        >
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            value={opt}
                            checked={answers[q.id] === opt}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                            required
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <input
                      required
                      value={answers[q.id] || ""}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder={q.qtype === "flag" ? "AEGIS{...}" : "Type your answer..."}
                      className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                    />
                  )}
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Submit Answer
                  </button>
                </form>
              )}

              {qFeedback[q.id] && (
                <div
                  className={`text-xs ${qFeedback[q.id].ok ? "text-emerald-300" : "text-rose-300"}`}
                >
                  {qFeedback[q.id].text}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Browser Code Editor (Web Worker) + Interactive Labs */}
      {tab === "code" && (
        <div className="space-y-6">
          {data.codingLab && (
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase text-cyan-400">
                    Browser Web Worker Code Editor (1500ms Timeout • Never Runs on Server)
                  </div>
                  <h2 className="text-xl font-bold text-white mt-0.5">{data.codingLab.title}</h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    data.codingLab.completed
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  <Award className="h-3.5 w-3.5" /> Badge: {data.codingLab.badge_name}
                  {data.codingLab.completed ? " ✓" : ""}
                </span>
              </div>

              <p className="text-sm text-slate-300">{data.codingLab.prompt}</p>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-400">JavaScript Editor</label>
                  <textarea
                    rows={10}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#040711] p-4 font-mono text-xs text-emerald-300 focus:border-emerald-500 focus:outline-none"
                  />
                  <button
                    onClick={runInWebWorker}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    <Play className="h-3.5 w-3.5" /> Run Tests in Browser
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-400">Visible Test Cases</div>
                  <div className="space-y-2">
                    {data.codingLab.test_cases.map((tc, i) => (
                      <div key={i} className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-2.5 font-mono text-[11px] text-slate-300">
                        <div>Input: {JSON.stringify(tc.input)}</div>
                        <div className="text-cyan-300">Expected: {JSON.stringify(tc.expected)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs font-semibold text-slate-400 pt-1">Runner Output</div>
                  <pre className="rounded-xl border border-white/10 bg-[#040711] p-3 font-mono text-xs text-slate-200 whitespace-pre-wrap">
                    {workerOutput}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {slug === "cybersecurity" && data.interactiveLabs.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-white">Deep Scenario &amp; Sandbox Labs</h3>
              <div className="grid gap-4 md:grid-cols-2">
                {data.interactiveLabs.map((il) => (
                  <div key={il.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="text-[10px] font-semibold uppercase text-violet-300">{il.difficulty}</div>
                      <h4 className="text-base font-bold text-white mt-1">{il.title}</h4>
                      <p className="text-xs text-slate-400 mt-1">{il.description}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-xs text-emerald-400 font-semibold">{il.base_points} base pts</span>
                      <Link
                        href={`/labs/${il.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-violet-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-400"
                      >
                        Open Lab <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Bounties (Cybersecurity only) & Project Ideas */}
      {tab === "challenges" && (
        <div className="space-y-6">
          {slug === "cybersecurity" && data.programs.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-bold text-white">Live Security Programs &amp; Bug Bounties</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {data.programs.map((p) => {
                  const maxReward = Math.max(...Object.values(p.reward_table || { low: 100 }));
                  return (
                    <div key={p.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="text-xs font-semibold text-cyan-300">{p.org_name}</div>
                        <h3 className="text-base font-bold text-white mt-0.5">{p.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">{p.description}</p>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="text-xs text-emerald-400 font-semibold">Up to ${maxReward.toLocaleString()}</span>
                        <Link
                          href={`/programs/${p.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 hover:text-slate-950"
                        >
                          Open Program <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Recommended Project Ideas</h2>
              <Link href="/projects" className="text-xs font-semibold text-emerald-400 hover:underline">
                Post your project in Community Showcase →
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {data.ideas.map((idea) => (
                <div key={idea.id} className="glass-card rounded-2xl p-5 space-y-2">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                    {idea.difficulty}
                  </span>
                  <h3 className="text-sm font-bold text-white">{idea.title}</h3>
                  <p className="text-xs text-slate-400">{idea.summary}</p>
                  <div className="text-[11px] text-slate-500">Tags: {idea.tags}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
