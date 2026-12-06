"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Shield, Cloud, Brain, Cpu, Code2, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { CAREER_DOMAIN_LIST, CareerDomainSlug } from "@/lib/domainWorkspaces";
import { useAuth } from "@/components/AuthProvider";
import { GlitchSwitchText } from "@/components/ui/DesignSystem";

const ICON_MAP: Record<CareerDomainSlug, React.ComponentType<{ className?: string }>> = {
  cybersecurity: Shield,
  devops: Cloud,
  "ai-ml": Brain,
  "software-development": Cpu,
  fullstack: Code2,
};

export default function DomainSelectionPage() {
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();
  const [primary, setPrimary] = useState<CareerDomainSlug>("cybersecurity");
  const [secondary, setSecondary] = useState<CareerDomainSlug[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    } else if (user?.primary_domain) {
      setPrimary(user.primary_domain as CareerDomainSlug);
      try {
        const sec = JSON.parse(user.secondary_domains || "[]");
        if (Array.isArray(sec)) setSecondary(sec);
      } catch {
        setSecondary([]);
      }
    }
  }, [user, loading, router]);

  function toggleSecondary(slug: CareerDomainSlug) {
    if (slug === primary) return;
    setSecondary((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }

  async function handleConfirm() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/auth/domain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          primaryDomain: primary,
          secondaryDomains: secondary.filter((s) => s !== primary),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save domain preference");
      await refreshUser();
      router.push(data.redirectTo);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to save preference");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 py-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-center space-y-3"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-emerald-300 backdrop-blur-xl">
          <Sparkles className="h-3.5 w-3.5" /> Personalised Technical Operating System
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          What do you want to learn or specialise in?
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto">
          Select one <strong className="text-white">Primary Domain</strong> to launch your dedicated workspace, and optionally pick{" "}
          <strong className="text-cyan-300">Secondary Interests</strong>. You can switch domains anytime without creating another account.
        </p>
      </motion.div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300 text-center">
          {error}
        </div>
      )}

      {/* 5 Large Interactive Liquid Glass Domain Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {CAREER_DOMAIN_LIST.map((dom, idx) => {
          const Icon = ICON_MAP[dom.slug];
          const isPrimary = primary === dom.slug;
          const isSecondary = secondary.includes(dom.slug);

          return (
            <motion.div
              key={dom.slug}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -5, scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: "spring", stiffness: 360, damping: 26, delay: idx * 0.04 }}
              onClick={() => {
                setPrimary(dom.slug);
                setSecondary((prev) => prev.filter((s) => s !== dom.slug));
              }}
              className={`relative glass-card cursor-pointer rounded-3xl p-6 flex flex-col justify-between space-y-4 overflow-hidden ${
                isPrimary ? "border-emerald-400/60 bg-emerald-500/[0.06]" : "hover:border-white/25"
              }`}
            >
              {isPrimary && (
                <motion.div
                  layoutId="primary-domain-ring"
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className="pointer-events-none absolute inset-0 rounded-3xl ring-2 ring-emerald-400/75 shadow-[0_0_32px_rgba(16,185,129,0.2)]"
                />
              )}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${dom.accentBg} ${dom.accentBorder} ${dom.accentColor}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isPrimary ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-950">
                        <CheckCircle2 className="h-3 w-3" /> Primary
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSecondary(dom.slug);
                        }}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase border transition-colors ${
                          isSecondary
                            ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                            : "border-white/15 bg-white/5 text-slate-400 hover:text-white"
                        }`}
                      >
                        {isSecondary ? "Secondary ✓" : "+ Secondary"}
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-white">{dom.title}</h2>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{dom.description}</p>
                </div>

                <div className="space-y-2 pt-1">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Skills Covered</div>
                    <div className="flex flex-wrap gap-1">
                      {dom.skillsCovered.map((s) => (
                        <span key={s} className="rounded-md bg-white/[0.04] backdrop-blur-md border border-white/10 px-2 py-0.5 text-[10px] text-slate-200">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Careers</div>
                    <div className="text-[11px] text-slate-300">{dom.careers.slice(0, 3).join(" • ")}</div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Technologies</div>
                    <div className="text-[11px] text-cyan-300/90 font-mono">{dom.technologies.slice(0, 5).join(", ")}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Launch Bar */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="text-xs text-slate-300 flex flex-wrap items-center gap-2">
          <span>Primary Workspace:</span>
          <strong className="text-emerald-400 uppercase font-mono">
            <GlitchSwitchText text={primary} triggerKey={primary} />
          </strong>
          <AnimatePresence>
            {secondary.length > 0 && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                className="ml-2 text-slate-400"
              >
                Secondary: <strong className="text-cyan-300">{secondary.join(", ")}</strong>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          disabled={saving}
          onClick={handleConfirm}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors shadow-lg shadow-emerald-500/25"
        >
          {saving ? (
            <>
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                className="h-4 w-4 rounded-full border-2 border-slate-950/30 border-t-slate-950"
              />
              Launching Workspace...
            </>
          ) : (
            <>
              Enter My Personalised Workspace
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}
