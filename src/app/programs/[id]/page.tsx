"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ShieldCheck, ShieldAlert, Send, ArrowLeft, Lock, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

interface ProgramDetail {
  id: number;
  title: string;
  description: string;
  mode: string;
  visibility: string;
  min_rank: number;
  org_name: string;
  org_domain: string;
  scope: string[];
  out_of_scope: string[];
  rules: string;
  reward_table: Record<string, number>;
  access: { allowed: boolean; reasons: string[] };
}

interface ReportSummary {
  id: number;
  title: string;
  asset_value: string;
  severity: string;
  status: string;
  cvss_score: number;
  reporter_name: string;
  created_at: string;
}

export default function ProgramDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [program, setProgram] = useState<ProgramDetail | null>(null);
  const [reports, setReports] = useState<ReportSummary[]>([]);
  const [loading, setLoading] = useState(true);

  // Scope Checker
  const [checkTarget, setCheckTarget] = useState("");
  const [scopeResult, setScopeResult] = useState<{ inScope: boolean; reason: string } | null>(null);

  // Report Form
  const [title, setTitle] = useState("");
  const [assetValue, setAssetValue] = useState("");
  const [severity, setSeverity] = useState("high");
  const [description, setDescription] = useState("");
  const [proof, setProof] = useState("");
  const [suggestedFix, setSuggestedFix] = useState("");
  const [submitMsg, setSubmitMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadProgram() {
    setLoading(true);
    try {
      const res = await fetch(`/api/programs/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setProgram(data.program);
        setReports(data.reports || []);
        if (data.program?.scope?.[0] && !assetValue) {
          setAssetValue(data.program.scope[0].replace("*.", "app."));
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProgram();
  }, [id]);

  async function handleScopeCheck(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/programs/${id}/scope-check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: checkTarget }),
    });
    const data = await res.json();
    setScopeResult(data);
  }

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    setSubmitMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId: Number(id),
          title,
          assetValue,
          severity,
          description,
          proof,
          suggestedFix,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitMsg({ ok: false, text: data.error || "Submission failed" });
      } else {
        setSubmitMsg({ ok: true, text: `Report #${data.id} submitted securely (Status: NEW).` });
        setTitle("");
        setDescription("");
        setProof("");
        setSuggestedFix("");
        await loadProgram();
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-md" />;
  }
  if (!program) {
    return <div className="text-slate-400">Program not found.</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Link href="/programs" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Programs
        </Link>
        <span className="rounded bg-slate-800 px-2.5 py-1 text-xs font-semibold uppercase text-cyan-300">
          {program.mode} • {program.visibility}
        </span>
      </div>

      {/* Header */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-4">
        <div className="text-xs font-semibold text-emerald-400">{program.org_name}</div>
        <h1 className="text-2xl font-bold text-white">{program.title}</h1>
        <p className="text-sm text-slate-300">{program.description}</p>

        <div className="grid gap-4 pt-2 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
            <div className="text-xs font-semibold text-emerald-400 mb-2">In-Scope Assets</div>
            <div className="flex flex-wrap gap-1.5">
              {program.scope.map((s) => (
                <code key={s} className="rounded bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-300">
                  {s}
                </code>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
            <div className="text-xs font-semibold text-rose-400 mb-2">Out-of-Scope (Blocked)</div>
            <div className="flex flex-wrap gap-1.5">
              {program.out_of_scope.map((s) => (
                <code key={s} className="rounded bg-rose-500/10 px-2 py-0.5 text-xs text-rose-300">
                  {s}
                </code>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
            <div className="text-xs font-semibold text-amber-400 mb-2">Reward Table</div>
            <div className="grid grid-cols-2 gap-1 text-xs">
              {Object.entries(program.reward_table).map(([sev, amt]) => (
                <div key={sev} className="flex justify-between pr-2">
                  <span className="uppercase text-slate-400">{sev}:</span>
                  <span className="font-semibold text-white">${amt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3 text-xs text-slate-300">
          <strong className="text-white">Rules of Engagement &amp; Safe Harbor:</strong> {program.rules}
        </div>
      </div>

      {/* Interactive Scope Checker */}
      <div className="rounded-xl border border-cyan-500/30 bg-white/[0.04] backdrop-blur-md p-5 space-y-3">
        <div className="text-sm font-bold text-cyan-300">Pre-Engagement Scope Checker</div>
        <p className="text-xs text-slate-400">
          Verify any domain or endpoint before testing. Out-of-scope targets are automatically blocked and audit-logged.
        </p>
        <form onSubmit={handleScopeCheck} className="flex flex-col gap-2 sm:flex-row">
          <input
            value={checkTarget}
            onChange={(e) => setCheckTarget(e.target.value)}
            placeholder="e.g. api.novapay.io or blog.novapay.io"
            className="flex-1 rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            Check Scope
          </button>
        </form>
        {scopeResult && (
          <div
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
              scopeResult.inScope
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/40 bg-rose-500/10 text-rose-300"
            }`}
          >
            {scopeResult.inScope ? <ShieldCheck className="h-4 w-4 shrink-0" /> : <ShieldAlert className="h-4 w-4 shrink-0" />}
            {scopeResult.reason}
          </div>
        )}
      </div>

      {/* Report Submission + Recent Findings */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Submit Vulnerability Report</h2>
          {!user ? (
            <div className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md p-4 text-xs text-slate-300">
              Please <Link href="/login" className="text-emerald-400 underline">sign in</Link> to submit a finding.
            </div>
          ) : !program.access.allowed ? (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
              <Lock className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <strong>Private Program Locked:</strong> {program.access.reasons.join(" • ")}.{" "}
                <Link href="/profile" className="underline text-amber-300">Update Trust &amp; NDA</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitReport} className="space-y-4">
              {submitMsg && (
                <div
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                    submitMsg.ok
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {submitMsg.ok && <CheckCircle2 className="h-4 w-4" />}
                  {submitMsg.text}
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Vulnerability Title</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. IDOR in /v2/orders/{id}"
                    className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Target Asset (In-Scope)</label>
                  <input
                    required
                    value={assetValue}
                    onChange={(e) => setAssetValue(e.target.value)}
                    placeholder="api.novapay.io"
                    className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Severity</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                >
                  <option value="critical">Critical (CVSS 9.0 - 10.0)</option>
                  <option value="high">High (CVSS 7.0 - 8.9)</option>
                  <option value="medium">Medium (CVSS 4.0 - 6.9)</option>
                  <option value="low">Low (CVSS 0.1 - 3.9)</option>
                  <option value="info">Informational</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Description &amp; Impact</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain the root cause and security impact..."
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Proof of Concept (HTTP / Steps to Reproduce) — +25 bonus pts for detailed PoC
                </label>
                <textarea
                  required
                  rows={3}
                  value={proof}
                  onChange={(e) => setProof(e.target.value)}
                  placeholder="curl -H 'Authorization: Bearer ...' https://..."
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 font-mono text-xs text-emerald-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Suggested Fix / Remediation — +25 bonus pts for actionable fix advice
                </label>
                <textarea
                  required
                  rows={2}
                  value={suggestedFix}
                  onChange={(e) => setSuggestedFix(e.target.value)}
                  placeholder="Enforce ownership check on server-side query..."
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                />
              </div>
              <button
                disabled={submitting}
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Submitting..." : "Submit Encrypted Report"}
              </button>
            </form>
          )}
        </div>

        {/* Program Activity */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Program Triage Activity</h3>
          <p className="text-[11px] text-slate-400">
            Responsible disclosure: PoC details remain private until fixed.
          </p>
          <div className="space-y-2.5">
            {reports.length === 0 ? (
              <div className="text-xs text-slate-500">No reports submitted yet.</div>
            ) : (
              reports.map((r) => (
                <div key={r.id} className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3 space-y-1">
                  <div className="flex items-center justify-between text-[10px] uppercase">
                    <span className="font-semibold text-amber-300">{r.severity}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-emerald-300">{r.status}</span>
                  </div>
                  <div className="text-xs font-medium text-slate-200">{r.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {r.reporter_name} • {r.asset_value}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
