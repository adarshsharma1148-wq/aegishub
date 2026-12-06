"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bug, Lock, Unlock, ShieldCheck, ArrowRight } from "lucide-react";
import { AnimatedLoader, AnimatedSwitchTabs } from "@/components/ui/DesignSystem";

interface Program {
  id: number;
  title: string;
  description: string;
  mode: "bounty" | "pentest" | "soc";
  domain: "cybersec" | "fullstack" | "software" | "devops" | "aiml";
  visibility: "public" | "private";
  min_rank: number;
  org_name: string;
  org_verified: number;
  scope: string[];
  reward_table: Record<string, number>;
  report_count: number;
  access: { allowed: boolean; reasons: string[] };
}

const DOMAIN_FILTERS = [
  { id: "all", label: "All 5 CSE Domains" },
  { id: "cybersec", label: "Cybersecurity" },
  { id: "fullstack", label: "Fullstack Dev" },
  { id: "software", label: "Software Dev" },
  { id: "devops", label: "DevOps & Cloud" },
  { id: "aiml", label: "AI & ML" },
];

const DOMAIN_BADGE: Record<string, { label: string; cls: string }> = {
  cybersec: { label: "Cybersecurity", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  fullstack: { label: "Fullstack Dev", cls: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30" },
  software: { label: "Software Dev", cls: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30" },
  devops: { label: "DevOps & Cloud", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  aiml: { label: "AI & ML", cls: "bg-pink-500/15 text-pink-300 border-pink-500/30" },
};

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const q = domainFilter === "all" ? "" : `?domain=${domainFilter}`;
    fetch(`/api/programs${q}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setPrograms(d.programs || []))
      .finally(() => setLoading(false));
  }, [domainFilter]);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bug className="h-6 w-6 text-emerald-400" />
            Engineering Challenges &amp; Bug Bounties
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Live company bounties &amp; engineering challenges across Cybersecurity, Fullstack, Software Dev, DevOps &amp; Cloud, and AI/ML.
          </p>
        </div>

        <AnimatedSwitchTabs
          layoutId="programs-domain-filter"
          active={domainFilter}
          onChange={(next) => setDomainFilter(next)}
          tabs={DOMAIN_FILTERS.map((d) => ({ id: d.id, label: d.label }))}
        />
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl p-10">
          <AnimatedLoader label="Loading verified programs & challenges..." />
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {programs.map((p) => {
            const maxReward = Math.max(...Object.values(p.reward_table || { low: 100 }));
            const dom = DOMAIN_BADGE[p.domain || "cybersec"] || DOMAIN_BADGE.cybersec;
            return (
              <div
                key={p.id}
                className="glass-card flex flex-col justify-between rounded-2xl p-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-cyan-300">{p.org_name}</span>
                      {p.org_verified === 1 && (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${dom.cls}`}>
                        {dom.label}
                      </span>
                      {p.visibility === "private" ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            p.access.allowed
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {p.access.allowed ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                          Private ({p.min_rank}+)
                        </span>
                      ) : (
                        <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">
                          Public
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="text-lg font-bold text-white">{p.title}</h2>
                  <p className="text-xs text-slate-400 leading-relaxed">{p.description}</p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {p.scope.map((s) => (
                      <code
                        key={s}
                        className="rounded border border-white/15 bg-white/[0.04] backdrop-blur-md px-2 py-0.5 text-[11px] text-emerald-300"
                      >
                        {s}
                      </code>
                    ))}
                  </div>

                  {!p.access.allowed && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-[11px] text-amber-200">
                      Locked: {p.access.reasons.join(" • ")}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="text-xs text-slate-400">
                    Up to <span className="font-bold text-emerald-400">${maxReward.toLocaleString()}</span> •{" "}
                    {p.report_count} submissions
                  </div>
                  <Link
                    href={`/programs/${p.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 hover:text-slate-950 transition-colors"
                  >
                    Open Program <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
