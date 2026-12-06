"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ArrowLeft, Terminal, Flag, Lightbulb, Clock, ShieldOff, CheckCircle2, AlertCircle, Play, Code2, Cpu, Cloud, Brain } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedLoader, Surface } from "@/components/ui/DesignSystem";

interface LabDetail {
  id: number;
  slug: string;
  title: string;
  module: string;
  domain: "cybersec" | "fullstack" | "software" | "devops" | "aiml";
  difficulty: string;
  description: string;
  scenario: string;
  lab_image: string;
  base_points: number;
  hints: string[];
  files: Array<{ name: string; language: string; content: string }>;
  availableCommands: string[];
  networkPolicy: { isolated: boolean; outboundTraffic: string; autoDestroyMinutes: number };
  bestSubmission: { points_awarded: number; submitted_at: string } | null;
}

const DOMAIN_UI: Record<
  string,
  {
    label: string;
    badgeCls: string;
    runnerTitle: string;
    submitTitle: string;
    submitPlaceholder: string;
    submitBtn: string;
    envBadge: string;
  }
> = {
  cybersec: {
    label: "Cybersecurity",
    badgeCls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    runnerTitle: "Sandbox Terminal",
    submitTitle: "Submit Lab Flag",
    submitPlaceholder: "AEGIS{...}",
    submitBtn: "Verify Flag",
    envBadge: "Outbound Traffic: BLOCKED",
  },
  fullstack: {
    label: "Fullstack Dev",
    badgeCls: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    runnerTitle: "API & Transaction Runner",
    submitTitle: "Verify API / DB Patch Output",
    submitPlaceholder: "Paste verification token from runner (AEGIS{...})",
    submitBtn: "Verify Patch",
    envBadge: "Isolated Dev Container",
  },
  software: {
    label: "Software Dev",
    badgeCls: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    runnerTitle: "Test Suite & Profiler",
    submitTitle: "Verify Concurrency / Heap Fix",
    submitPlaceholder: "Paste profiler verification key (AEGIS{...})",
    submitBtn: "Verify Fix",
    envBadge: "Isolated Test Runner",
  },
  devops: {
    label: "DevOps & Cloud",
    badgeCls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    runnerTitle: "IaC & Pipeline Validator",
    submitTitle: "Verify Infrastructure Audit",
    submitPlaceholder: "Paste scanner verification key (AEGIS{...})",
    submitBtn: "Verify IaC Fix",
    envBadge: "Cloud Sandbox (No Egress)",
  },
  aiml: {
    label: "AI & ML",
    badgeCls: "bg-pink-500/15 text-pink-300 border-pink-500/30",
    runnerTitle: "ML Eval & Guardrail Runner",
    submitTitle: "Verify Model / Guardrail Fix",
    submitPlaceholder: "Paste eval verification key (AEGIS{...})",
    submitBtn: "Verify Eval",
    envBadge: "Isolated ML Sandbox",
  },
};

export default function LabDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { refreshUser } = useAuth();
  const [lab, setLab] = useState<LabDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFile, setActiveFile] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  // Hints
  const [revealedHints, setRevealedHints] = useState(0);

  // Runner / Terminal
  const [cmdInput, setCmdInput] = useState("");
  const [termLines, setTermLines] = useState<Array<{ type: "cmd" | "out"; text: string }>>([
    { type: "out", text: 'Workspace ready. Click a quick command above or type "help" to begin.' },
  ]);

  // Verification submission
  const [flagInput, setFlagInput] = useState("");
  const [flagResult, setFlagResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch(`/api/labs/${slug}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setLab(d.lab || null))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    const t = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  async function executeCommand(cmdToRun: string) {
    const cmd = cmdToRun.trim();
    if (!cmd) return;
    setCmdInput("");
    setTermLines((prev) => [...prev, { type: "cmd", text: `$ ${cmd}` }]);

    const res = await fetch(`/api/labs/${slug}/terminal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ command: cmd }),
    });
    const data = await res.json();
    if (data.output === "__CLEAR__") {
      setTermLines([]);
    } else {
      setTermLines((prev) => [...prev, { type: "out", text: data.output || "" }]);
    }
  }

  async function submitFlag(e: React.FormEvent) {
    e.preventDefault();
    setFlagResult(null);
    const res = await fetch(`/api/labs/${slug}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        flag: flagInput,
        hintsUsed: revealedHints,
        timeTakenSec: elapsedSec,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFlagResult({ ok: false, text: data.error || "Verification failed" });
    } else {
      setFlagResult({ ok: data.isCorrect, text: data.message });
      if (data.isCorrect) {
        await refreshUser();
      }
    }
  }

  if (loading) {
    return (
      <div className="glass-card rounded-2xl p-10">
        <AnimatedLoader label="Provisioning isolated lab environment..." />
      </div>
    );
  }
  if (!lab) return <div className="text-slate-400">Workspace not found.</div>;

  const domainKey = lab.domain || "cybersec";
  const ui = DOMAIN_UI[domainKey] || DOMAIN_UI.cybersec;
  const RunnerIcon =
    domainKey === "fullstack" ? Code2 : domainKey === "software" ? Cpu : domainKey === "devops" ? Cloud : domainKey === "aiml" ? Brain : Terminal;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/tracks/${domainKey}`} className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {ui.label} Space
        </Link>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
            <ShieldOff className="h-3.5 w-3.5" /> {ui.envBadge}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] backdrop-blur-md px-3 py-1 text-slate-300 font-mono">
            <Clock className="h-3.5 w-3.5 text-violet-400" /> {Math.floor(elapsedSec / 60)}m {elapsedSec % 60}s
          </span>
        </div>
      </div>

      {/* Header */}
      <Surface className="p-6 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${ui.badgeCls}`}>
            {ui.label}
          </span>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300">
            {lab.lab_image}
          </span>
          {lab.bestSubmission && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> Best: {lab.bestSubmission.points_awarded} pts
            </span>
          )}
        </div>
        <h1 className="text-2xl font-bold text-white">{lab.title}</h1>
        <p className="text-sm text-slate-300">{lab.scenario}</p>
      </Surface>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Artifact Code & Log Viewer */}
        <div className="glass-card rounded-2xl overflow-hidden flex flex-col">
          <div className="flex items-center gap-1 border-b border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2">
            {lab.files.map((f, idx) => (
              <button
                key={f.name}
                onClick={() => setActiveFile(idx)}
                className={`rounded-md px-3 py-1 font-mono text-xs transition-colors ${
                  activeFile === idx ? "bg-slate-800 text-emerald-300" : "text-slate-400 hover:text-white"
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
          <pre className="flex-1 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200 bg-[#040711]">
            {lab.files[activeFile]?.content || "No artifacts"}
          </pre>
        </div>

        {/* Right: Domain-Native Runner */}
        <div className="glass-card rounded-2xl bg-white/[0.04] backdrop-blur-md overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.05] backdrop-blur-md px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <RunnerIcon className="h-4 w-4 text-emerald-400" /> {ui.runnerTitle}
            </div>
            <div className="flex flex-wrap gap-1">
              {lab.availableCommands.slice(0, 4).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => executeCommand(c)}
                  className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-cyan-300 hover:bg-slate-700"
                >
                  <Play className="h-2.5 w-2.5" /> {c}
                </button>
              ))}
            </div>
          </div>
          <div className="h-64 overflow-y-auto p-4 font-mono text-xs space-y-1.5">
            {termLines.map((line, i) => (
              <div key={i} className={line.type === "cmd" ? "text-emerald-400" : "text-slate-300 whitespace-pre-wrap"}>
                {line.text}
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeCommand(cmdInput);
            }}
            className="flex border-t border-white/10 bg-white/[0.05] backdrop-blur-md p-2"
          >
            <span className="px-2 py-1.5 font-mono text-xs text-emerald-400">$</span>
            <input
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder='Enter command or click a quick action above...'
              className="flex-1 bg-transparent px-1 py-1.5 font-mono text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Run
            </button>
          </form>
        </div>
      </div>

      {/* Bottom: Verification + Hints */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Flag className="h-4 w-4 text-emerald-400" /> {ui.submitTitle}
          </div>
          <form onSubmit={submitFlag} className="flex gap-2">
            <input
              required
              value={flagInput}
              onChange={(e) => setFlagInput(e.target.value)}
              placeholder={ui.submitPlaceholder}
              className="flex-1 rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 font-mono text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
            >
              {ui.submitBtn}
            </button>
          </form>
          {flagResult && (
            <div
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                flagResult.ok
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-300"
              }`}
            >
              {flagResult.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              {flagResult.text}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <Lightbulb className="h-4 w-4" /> Hints (-20 pts each)
            </div>
            {revealedHints < lab.hints.length && (
              <button
                onClick={() => setRevealedHints((h) => h + 1)}
                className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
              >
                Reveal Hint ({revealedHints}/{lab.hints.length})
              </button>
            )}
          </div>
          {revealedHints === 0 ? (
            <p className="text-xs text-slate-400">No hints used yet. Solve without hints for maximum speed bonus!</p>
          ) : (
            <ul className="space-y-2">
              {lab.hints.slice(0, revealedHints).map((hint, idx) => (
                <li key={idx} className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3 text-xs text-amber-100">
                  <strong>Hint {idx + 1}:</strong> {hint}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
