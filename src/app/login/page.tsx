"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Shield, KeyRound, UserPlus, Sparkles, MailCheck, ArrowLeft } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedSwitchTabs, GlitchSwitchText } from "@/components/ui/DesignSystem";
import { PhoneEmailSignIn } from "@/components/PhoneEmailSignIn";

const DEMO_ACCOUNTS = [
  { label: "Student (Adarsh)", email: "adarsh@shoolini.edu", role: "student", desc: "Choose or switch any of the 5 Domain Workspaces" },
  { label: "Vetted Researcher (Elena)", email: "elena@secops.io", role: "researcher", desc: "Cybersecurity Workspace • Private Bounties" },
  { label: "Company (NovaPay)", email: "security@novapay.io", role: "company", desc: "Onboard Assets • Triage • Hire All Domains" },
  { label: "Platform Admin", email: "admin@aegishub.io", role: "admin", desc: "Server Telemetry • Audit Logs • Vet Users" },
];

function resolvePostAuthRoute(user: { role: string; primary_domain?: string | null }): string {
  if (user.role === "company") return "/company";
  if (user.role === "admin") return "/admin";
  if (!user.primary_domain) return "/domain-selection";
  return `/dashboard/${user.primary_domain}`;
}

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [step, setStep] = useState<"credentials" | "otp">("credentials");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"student" | "researcher" | "company">("student");
  const [skills, setSkills] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [deliveredVia, setDeliveredVia] = useState<string>("");

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleDemoLogin(demoEmail: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: "Demo@1234" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      await refreshUser();
      router.push(resolvePostAuthRoute(data.user));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "send", email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to send reset OTP");
        setDeliveredVia(data.deliveredVia);
        setDevOtp(data.devPreviewOtp || null);
        setStep("otp");
        return;
      }

      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: mode === "register" ? "signup" : "login",
          email,
          password,
          name,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");
      setDeliveredVia(data.deliveredVia);
      setDevOtp(data.devPreviewOtp || null);
      setStep("otp");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "reset", email, code: otpCode, newPassword }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Reset failed");
        setMode("login");
        setStep("credentials");
        setOtpCode("");
        setInfo(data.message);
        return;
      }

      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: mode === "register" ? "signup" : "login",
          email,
          code: otpCode,
          password,
          name,
          role,
          skills,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");
      await refreshUser();
      router.push(resolvePostAuthRoute(data.user));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "OTP verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-4xl grid gap-8 md:grid-cols-2 items-start"
    >
      {/* Left: Liquid Glass OTP Auth */}
      <div className="glass-card rounded-3xl p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                <GlitchSwitchText
                  triggerKey={`${step}-${mode}`}
                  text={
                    step === "otp"
                      ? "Verify 6-Digit OTP"
                      : mode === "login"
                      ? "Sign In"
                      : mode === "register"
                      ? "Create Account"
                      : "Reset Password"
                  }
                />
              </h1>
              <div className="text-[11px] text-slate-400">Unified Auth • Domain-Adaptive Redirect</div>
            </div>
          </div>
          {step === "credentials" && (
            <AnimatedSwitchTabs
              layoutId="auth-mode-switch"
              active={mode}
              onChange={(next) => {
                setMode(next);
                setError("");
                setInfo("");
              }}
              tabs={[
                { id: "login", label: "Sign In" },
                { id: "register", label: "Register" },
              ]}
            />
          )}
        </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="auth-error"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300"
            >
              {error}
            </motion.div>
          )}
          {info && (
            <motion.div
              key="auth-info"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300"
            >
              {info}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {step === "credentials" ? (
            <motion.form
              key={`form-${mode}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleSendOtp}
              className="space-y-4"
            >
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Full Name / Team Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as "student" | "researcher" | "company")}
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="student">Learner / Student (Personalised Domain Workspace)</option>
                    <option value="researcher">Security Researcher / Engineer</option>
                    <option value="company">Company (Launch Challenges &amp; Hire Talent)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Existing Skills (optional)</label>
                  <input
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Python, React, Docker, SQL"
                    className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-300">Password</label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => setMode("forgot")}
                      className="text-[11px] text-cyan-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={mode === "register" ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors shadow-lg shadow-emerald-500/20"
            >
              {mode === "register" ? <UserPlus className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
              {loading ? "Sending OTP..." : "Send 6-Digit Email OTP"}
            </motion.button>
          </motion.form>
        ) : (
          <motion.form
            key="form-otp"
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleVerifyOtp}
            className="space-y-4"
          >
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 text-xs text-cyan-200 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold">
                <MailCheck className="h-4 w-4 text-cyan-400" />
                {deliveredVia === "smtp" || deliveredVia === "resend"
                  ? `OTP sent to ${email}`
                  : `OTP generated for ${email} (Email provider not configured)`}
              </div>
              {devOtp && (
                <div className="font-mono text-sm text-emerald-300 pt-1">
                  Local Preview OTP: <strong>{devOtp}</strong>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Enter 6-Digit OTP</label>
              <input
                required
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-emerald-300 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {mode === "forgot" && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">New Password (min 8 chars)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-all"
            >
              {loading ? "Verifying..." : mode === "forgot" ? "Reset Password" : "Verify & Continue"}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep("credentials");
                  setOtpCode("");
                }}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
              <button type="button" onClick={handleSendOtp} className="text-cyan-400 hover:underline">
                Resend OTP
              </button>
            </div>
          </motion.form>
        )}
        </AnimatePresence>

        <PhoneEmailSignIn
          onSuccess={async (authedUser) => {
            await refreshUser();
            router.push(resolvePostAuthRoute(authedUser));
          }}
        />
      </div>

      {/* Right: Liquid Glass Demo Role Switcher */}
      <div className="glass-card rounded-3xl border border-cyan-500/25 p-7 space-y-4">
        <div className="flex items-center gap-2 text-cyan-300">
          <Sparkles className="h-5 w-5" />
          <h2 className="text-lg font-bold">Instant Demo Role Switcher</h2>
        </div>
        <p className="text-xs text-slate-400">
          Preview any role immediately (password <code className="text-cyan-300">Demo@1234</code>). Users without a saved domain go straight to{" "}
          <code>/domain-selection</code>; users with a saved domain go to <code>/dashboard/&lt;domain&gt;</code>.
        </p>
        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acc, idx) => (
            <motion.button
              key={acc.email}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ x: 4, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              onClick={() => handleDemoLogin(acc.email)}
              className="glass-pill w-full rounded-2xl p-3.5 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-white">{acc.label}</span>
                <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">
                  {acc.role}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-400">{acc.desc}</div>
              <div className="mt-1 font-mono text-[11px] text-slate-500">{acc.email}</div>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
