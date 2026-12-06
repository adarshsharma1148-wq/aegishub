"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trophy, Briefcase, ShieldCheck, X, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedSwitchTabs, Surface } from "@/components/ui/DesignSystem";

interface LeaderboardRow {
  user_id: number;
  points: number;
  rank: number;
  name: string;
  role: string;
  trust_level: string;
  skills: string;
  bio: string;
  identity_verified: number;
  nda_signed: number;
  accepted_reports: number;
  labs_solved: number;
}

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [scope, setScope] = useState<"global" | "bounty" | "labs">("global");
  const [entries, setEntries] = useState<LeaderboardRow[]>([]);
  const [hireTarget, setHireTarget] = useState<LeaderboardRow | null>(null);
  const [roleTitle, setRoleTitle] = useState("Application Security Engineer");
  const [compensation, setCompensation] = useState("$120k - $150k / yr");
  const [message, setMessage] = useState("");
  const [hireStatus, setHireStatus] = useState("");

  useEffect(() => {
    fetch(`/api/leaderboard?scope=${scope}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setEntries(d.entries || []));
  }, [scope]);

  async function sendHireRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!hireTarget) return;
    setHireStatus("");
    const res = await fetch("/api/hire-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        candidateUserId: hireTarget.user_id,
        roleTitle,
        compensation,
        message,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setHireStatus(data.error || "Failed to send hire request");
    } else {
      setHireStatus("Hire request sent! Candidate can accept or decline in their profile.");
      setMessage("");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="h-6 w-6 text-amber-400" />
            Unified Leaderboard &amp; Talent Hiring
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Verified skill rankings combining bug bounty findings, practice labs, and defensive triage.
          </p>
        </div>

        <AnimatedSwitchTabs
          layoutId="leaderboard-scope-tabs"
          active={scope}
          onChange={(next) => setScope(next)}
          tabs={[
            { id: "global", label: "Global Rank" },
            { id: "bounty", label: "Bug Bounty" },
            { id: "labs", label: "Practice Labs" },
          ]}
        />
      </div>

      <Surface className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.04] backdrop-blur-md text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Talent</th>
                <th className="px-4 py-3">Trust &amp; Access</th>
                <th className="px-4 py-3">Findings</th>
                <th className="px-4 py-3">Labs</th>
                <th className="px-4 py-3">Points</th>
                <th className="px-4 py-3 text-right">Hiring</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {entries.map((row, idx) => (
                <tr key={row.user_id} className="hover:bg-white/[0.05] backdrop-blur-md">
                  <td className="px-4 py-4 font-mono font-bold text-amber-400">#{idx + 1}</td>
                  <td className="px-4 py-4">
                    <div className="font-semibold text-white text-sm">{row.name}</div>
                    <div className="text-[11px] text-slate-400">{row.skills}</div>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        row.trust_level === "vetted"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : row.trust_level === "verified"
                          ? "bg-cyan-500/15 text-cyan-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {row.identity_verified === 1 && <ShieldCheck className="h-3 w-3" />}
                      {row.trust_level}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-300">{row.accepted_reports} accepted</td>
                  <td className="px-4 py-4 text-slate-300">{row.labs_solved} solved</td>
                  <td className="px-4 py-4 font-mono font-bold text-emerald-400">{row.points} pts</td>
                  <td className="px-4 py-4 text-right">
                    {user?.role === "company" || user?.role === "admin" ? (
                      <button
                        onClick={() => {
                          setHireTarget(row);
                          setHireStatus("");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-colors"
                      >
                        <Briefcase className="h-3.5 w-3.5" /> Hire
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-500">Company role to hire</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      {/* Hire Modal */}
      <AnimatePresence>
        {hireTarget && (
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
              className="glass-card w-full max-w-md rounded-2xl p-6 space-y-4"
            >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Send Hire Request to {hireTarget.name}</h3>
              <button onClick={() => setHireTarget(null)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={sendHireRequest} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Role Title (CSE Domain)</label>
                <div className="flex flex-wrap gap-1 mb-2">
                  {[
                    "Software Engineer",
                    "Fullstack Developer",
                    "DevOps & Cloud Engineer",
                    "AI / ML Engineer",
                    "Cybersecurity Engineer",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setRoleTitle(preset)}
                      className={`rounded px-2 py-0.5 text-[10px] border transition-colors ${
                        roleTitle === preset
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                          : "border-white/15 bg-white/[0.04] backdrop-blur-md text-slate-400 hover:text-white"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  required
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Compensation / Package</label>
                <input
                  value={compensation}
                  onChange={(e) => setCompensation(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Message</label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="We were impressed by your verified findings and lab score..."
                  className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                />
              </div>
              {hireStatus && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> {hireStatus}
                </div>
              )}
              <button
                type="submit"
                className="w-full rounded-lg bg-cyan-500 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Send Direct Hire Request
              </button>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
