"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Terminal, CheckCircle2, Box, ArrowRight, ShieldOff } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

interface LabItem {
  id: number;
  slug: string;
  title: string;
  module: "appsec" | "pentest" | "soc";
  domain: "cybersec" | "fullstack" | "software" | "devops" | "aiml";
  difficulty: "easy" | "medium" | "hard";
  description: string;
  lab_image: string;
  base_points: number;
  solved: boolean;
}

const DOMAIN_TABS = [
  { id: "all", label: "All 5 Domains" },
  { id: "cybersec", label: "Cybersecurity" },
  { id: "fullstack", label: "Fullstack Dev" },
  { id: "software", label: "Software Dev" },
  { id: "devops", label: "DevOps & Cloud" },
  { id: "aiml", label: "AI & ML" },
];

const DOMAIN_LABELS: Record<string, { label: string; cls: string }> = {
  cybersec: { label: "Cybersecurity", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  fullstack: { label: "Fullstack Dev", cls: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30" },
  software: { label: "Software Dev", cls: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30" },
  devops: { label: "DevOps & Cloud", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  aiml: { label: "AI & ML", cls: "bg-pink-500/15 text-pink-300 border-pink-500/30" },
};

const DOMAIN_MAP: Record<string, string> = {
  "cybersecurity": "cybersec",
  "fullstack": "fullstack",
  "software-development": "software",
  "devops": "devops",
  "ai-ml": "aiml",
};

export default function LabsPage() {
  const { user } = useAuth();
  const [labs, setLabs] = useState<LabItem[]>([]);
  const [domainFilter, setDomainFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_domain && DOMAIN_MAP[user.primary_domain]) {
      setDomainFilter(DOMAIN_MAP[user.primary_domain]);
    }
  }, [user]);

  useEffect(() => {
    fetch("/api/labs", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setLabs(d.labs || []))
      .finally(() => setLoading(false));
  }, []);

  const visible = domainFilter === "all" ? labs : labs.filter((l) => (l.domain || "cybersec") === domainFilter);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Terminal className="h-6 w-6 text-violet-400" />
            Student Practice Labs — 5 Engineering Domains
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Hands-on sandboxed labs across Cybersecurity, Fullstack Dev, Software Engineering, DevOps &amp; Cloud, and AI &amp; ML. Free for students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] backdrop-blur-md p-1.5 w-fit">
          {DOMAIN_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setDomainFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                domainFilter === tab.id
                  ? "bg-violet-500 text-white font-semibold shadow-sm shadow-violet-500/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2.5 text-xs text-violet-200">
        <ShieldOff className="h-4 w-4 shrink-0 text-violet-400" />
        <span>
          <strong>Sandbox Isolation Policy:</strong> Every lab runs in an isolated Docker network with outbound egress
          blocked and 30-minute auto-destroy.
        </span>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-md" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visible.map((lab) => {
            const dom = DOMAIN_LABELS[lab.domain || "cybersec"] || DOMAIN_LABELS.cybersec;
            return (
              <div
                key={lab.id}
                className="glass-card flex flex-col justify-between rounded-2xl p-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${dom.cls}`}>
                        {dom.label}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          lab.difficulty === "easy"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : lab.difficulty === "medium"
                            ? "bg-amber-500/15 text-amber-300"
                            : "bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {lab.difficulty}
                      </span>
                    </div>
                    {lab.solved && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Solved
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-white">{lab.title}</h2>
                  <p className="text-xs text-slate-400 leading-relaxed">{lab.description}</p>
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                    <Box className="h-3.5 w-3.5" /> {lab.lab_image}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <div className="text-xs text-slate-400">
                    Base <span className="font-bold text-violet-300">{lab.base_points} pts</span> + speed bonus
                  </div>
                  <Link
                    href={`/labs/${lab.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-violet-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-violet-400 transition-colors"
                  >
                    Launch Lab <ArrowRight className="h-3.5 w-3.5" />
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
