"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Shield, KeyRound, UserCheck } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const LOCAL_ACCOUNTS = [
  { name: "adarsh", email: "adarsh@aegishub.local", domain: "Cybersecurity" },
  { name: "arpit", email: "arpit@aegishub.local", domain: "Fullstack Dev" },
  { name: "aniket", email: "aniket@aegishub.local", domain: "Software Dev" },
  { name: "priya", email: "priya@aegishub.local", domain: "AI & ML" },
  { name: "zeeshan", email: "zeeshan@aegishub.local", domain: "Cloud & DevOps" },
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
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitLogin(idValue: string, pwValue: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: idValue, password: pwValue }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid username or password");
      await refreshUser();
      router.push(resolvePostAuthRoute(data.user));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitLogin(identifier, password);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-4xl grid gap-8 md:grid-cols-2 items-start pt-4"
    >
      {/* Left: Simple Local Login Form */}
      <div className="glass-card glass-border-animated rounded-3xl p-7 space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Local Sign In</h1>
            <p className="text-[11px] text-slate-400">Simple local authentication</p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Username or Email</label>
            <input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="adarsh"
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] backdrop-blur-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] backdrop-blur-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            disabled={loading}
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-white to-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:to-white disabled:opacity-50 transition-all"
          >
            <KeyRound className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>

      {/* Right: 5 Local Accounts */}
      <div className="glass-card rounded-3xl p-7 space-y-4">
        <div className="flex items-center gap-2 text-cyan-300">
          <UserCheck className="h-5 w-5" />
          <h2 className="text-lg font-bold">5 Local Accounts</h2>
        </div>
        <p className="text-xs text-slate-400">
          Click any user below to sign in, or enter their name with password{" "}
          <code className="text-cyan-300">_aegieshub@123</code>.
        </p>
        <div className="space-y-2.5">
          {LOCAL_ACCOUNTS.map((acc, idx) => (
            <motion.button
              key={acc.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ x: 4, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              onClick={() => submitLogin(acc.name, "_aegieshub@123")}
              className="glass-pill w-full rounded-2xl p-3.5 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold capitalize text-white">{acc.name}</span>
                <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                  {acc.domain}
                </span>
              </div>
              <div className="mt-1 font-mono text-[11px] text-slate-400">{acc.email}</div>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
