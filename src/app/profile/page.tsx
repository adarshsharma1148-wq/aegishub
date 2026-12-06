"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, FileSignature, Briefcase, Bug, CheckCircle2, XCircle, Sparkles, KeyRound } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useMotionPreference } from "@/components/ui/MotionProvider";
import { Surface } from "@/components/ui/DesignSystem";

interface HireReq {
  id: number;
  org_name: string;
  org_domain: string;
  role_title: string;
  message: string;
  compensation: string;
  status: string;
}

interface MyReport {
  id: number;
  title: string;
  program_title: string;
  severity: string;
  status: string;
  reward_amount: number | null;
  reward_status: string | null;
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { userReducedPref, setUserReducedPref } = useMotionPreference();
  const [hireRequests, setHireRequests] = useState<HireReq[]>([]);
  const [reports, setReports] = useState<MyReport[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  async function loadProfileData() {
    const [hrRes, repRes] = await Promise.all([
      fetch("/api/hire-requests", { cache: "no-store" }),
      fetch("/api/reports?mine=1", { cache: "no-store" }),
    ]);
    if (hrRes.ok) setHireRequests((await hrRes.json()).hireRequests || []);
    if (repRes.ok) setReports((await repRes.json()).reports || []);
  }

  useEffect(() => {
    if (user) loadProfileData();
  }, [user]);

  async function handleTrustAction(action: "sign_nda" | "verify_identity") {
    await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    await refreshUser();
  }

  async function respondHire(id: number, status: "accepted" | "declined") {
    await fetch("/api/hire-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadProfileData();
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    setPwSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwMsg({ ok: false, text: data.error || "Password update failed" });
      } else {
        setPwMsg({ ok: true, text: data.message || "Password updated!" });
        setCurrentPassword("");
        setNewPassword("");
      }
    } finally {
      setPwSaving(false);
    }
  }

  if (!user) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 text-sm text-slate-300">
        Please <Link href="/login" className="text-emerald-400 underline">sign in</Link> to view your profile.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Identity & Trust */}
      <Surface className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">{user.name}</h1>
            <div className="text-xs text-slate-400">
              {user.email} • Role: <span className="uppercase text-cyan-300 font-semibold">{user.role}</span> • Rank:{" "}
              <span className="text-emerald-400 font-bold">{user.rank} pts</span>
            </div>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold uppercase text-emerald-300">
            Trust Level: {user.trust_level}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
            <div className="flex items-center gap-3">
              <Sparkles className={`h-5 w-5 ${userReducedPref ? "text-amber-400" : "text-emerald-400"}`} />
              <div>
                <div className="text-xs font-semibold text-white">Reduced Animation Mode</div>
                <div className="text-[11px] text-slate-400">Simplify motion &amp; background effects</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUserReducedPref(!userReducedPref)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                userReducedPref
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-white/10 text-slate-200 hover:bg-white/15"
              }`}
            >
              {userReducedPref ? "Reduced" : "Full Motion"}
            </button>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
            <div className="flex items-center gap-3">
              <ShieldCheck className={`h-5 w-5 ${user.identity_verified ? "text-emerald-400" : "text-slate-500"}`} />
              <div>
                <div className="text-xs font-semibold text-white">KYC Identity Check</div>
                <div className="text-[11px] text-slate-400">Required for private programs &amp; payouts</div>
              </div>
            </div>
            {user.identity_verified ? (
              <span className="text-xs font-semibold text-emerald-400">Verified</span>
            ) : (
              <button
                onClick={() => handleTrustAction("verify_identity")}
                className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Complete KYC
              </button>
            )}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4">
            <div className="flex items-center gap-3">
              <FileSignature className={`h-5 w-5 ${user.nda_signed ? "text-emerald-400" : "text-slate-500"}`} />
              <div>
                <div className="text-xs font-semibold text-white">Mutual NDA &amp; Safe Harbor</div>
                <div className="text-[11px] text-slate-400">Required for private pentest &amp; SOC engagements</div>
              </div>
            </div>
            {user.nda_signed ? (
              <span className="text-xs font-semibold text-emerald-400">Signed</span>
            ) : (
              <button
                onClick={() => handleTrustAction("sign_nda")}
                className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Sign NDA
              </button>
            )}
          </div>
        </div>
      </Surface>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Hire Requests */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-cyan-400" /> Direct Hire Requests
          </h2>
          {hireRequests.length === 0 ? (
            <p className="text-xs text-slate-400">No hire requests yet. Climb the leaderboard to get noticed!</p>
          ) : (
            <div className="space-y-3">
              {hireRequests.map((hr) => (
                <div key={hr.id} className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-300">{hr.org_name}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] uppercase text-slate-300">
                      {hr.status}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white">{hr.role_title}</div>
                  {hr.compensation && <div className="text-xs text-emerald-400">{hr.compensation}</div>}
                  <p className="text-xs text-slate-400">{hr.message}</p>
                  {hr.status === "pending" && (user.role === "researcher" || user.role === "student") && (
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => respondHire(hr.id, "accepted")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => respondHire(hr.id, "declined")}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Reports */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Bug className="h-5 w-5 text-emerald-400" /> My Submitted Findings
          </h2>
          {reports.length === 0 ? (
            <p className="text-xs text-slate-400">No vulnerability reports submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r.id} className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 space-y-1">
                  <div className="flex items-center justify-between text-[10px] uppercase">
                    <span className="font-semibold text-amber-300">{r.severity}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-emerald-300">{r.status}</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{r.title}</div>
                  <div className="text-xs text-slate-400">{r.program_title}</div>
                  {r.reward_amount && (
                    <div className="text-xs font-semibold text-emerald-400 pt-1">
                      Reward: ${r.reward_amount} ({r.reward_status})
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Security & Password Settings */}
      <Surface className="p-6 space-y-4 max-w-xl">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-cyan-400" /> Account Security &amp; Password
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-3">
          {pwMsg && (
            <div
              className={`rounded-lg border px-3 py-2 text-xs ${
                pwMsg.ok
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-300"
              }`}
            >
              {pwMsg.text}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={pwSaving}
            className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition-colors"
          >
            {pwSaving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </Surface>
    </div>
  );
}
