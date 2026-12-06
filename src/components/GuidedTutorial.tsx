"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, ChevronRight, ChevronLeft, Compass, CheckCircle2, ArrowUpRight } from "lucide-react";
import { useAuth } from "./AuthProvider";

interface TourStep {
  title: string;
  subtitle: string;
  body: string;
  tips: string[];
  ctaLabel: string;
  ctaHref: string;
}

const TOURS_BY_ROLE: Record<string, TourStep[]> = {
  student: [
    {
      title: "1. Start in Isolated Practice Labs (5 Domains)",
      subtitle: "Cybersecurity • Fullstack • Software Dev • DevOps & Cloud • AI & ML",
      body: "Practice Labs cover 5 real-world engineering domains inside isolated sandboxes with outbound traffic blocked. Inspect source code, IaC manifests, or Wazuh logs, run commands in the Sandbox Terminal, and submit AEGIS{...} flags.",
      tips: [
        "Formula: Practice Points = base × (1 + speed_bonus) - hint_penalty",
        "Each hint deducts 20 points, so inspect the code/log tabs carefully first.",
      ],
      ctaLabel: "Open Practice Labs",
      ctaHref: "/labs",
    },
    {
      title: "2. Check Scope & Submit Bounty Reports",
      subtitle: "Transition from Sandbox to Live Public Programs",
      body: "Once you're ready, browse Public Programs. Always run the Pre-Engagement Scope Checker before testing any domain — out-of-scope targets are automatically blocked and audit-logged.",
      tips: [
        "Include a clear Proof of Concept (+25 bonus pts) and Suggested Fix (+25 bonus pts).",
        "Report Points = severity_weight × validity + bonus.",
      ],
      ctaLabel: "Browse Programs",
      ctaHref: "/programs",
    },
    {
      title: "3. Unlock Private Programs & Get Hired",
      subtitle: "Trust & Access Levels + Direct Hire Requests",
      body: "Complete KYC Identity Verification and sign the Mutual NDA in your Profile. Combined with your unified Leaderboard rank, this unlocks high-paying Private Pentests and puts you in front of hiring companies.",
      tips: [
        "Check your Trust & NDA status and respond to Company Hire Requests in /profile.",
      ],
      ctaLabel: "Open Trust & Profile",
      ctaHref: "/profile",
    },
  ],
  researcher: [
    {
      title: "1. Hunt on Public & Private Programs",
      subtitle: "Bug Bounty, Managed Pentest & SOC Engagements",
      body: "As a researcher, your unified rank and Trust Level determine which Private Programs you can access. Use the Scope Checker on every program page to verify in-scope assets before testing.",
      tips: [
        "Vetted researchers (Rank 800+, KYC + NDA) unlock enterprise Pentest & SOC engagements.",
        "Reports stay private under Responsible Disclosure until fixed.",
      ],
      ctaLabel: "Explore Programs",
      ctaHref: "/programs",
    },
    {
      title: "2. Triage Live Wazuh/ELK Alerts in SOC Workspace",
      subtitle: "Earn recognition on defensive operations",
      body: "Visit the SOC Workspace to inspect sanitized SIEM logs mapped to MITRE ATT&CK tactics, claim alerts, document IOCs, and escalate or resolve incidents.",
      tips: [
        "Every triage action is recorded in the immutable audit log.",
      ],
      ctaLabel: "Open SOC Workspace",
      ctaHref: "/soc",
    },
    {
      title: "3. Track Unified Rank & Direct Hire Offers",
      subtitle: "One ranking across all pillars",
      body: "Your accepted reports and lab solves combine into one verified ranking on the Leaderboard. Companies can send you direct Hire Requests with compensation packages.",
      tips: [
        "View and accept/decline Hire Requests in your Profile.",
      ],
      ctaLabel: "View Leaderboard",
      ctaHref: "/leaderboard",
    },
  ],
  company: [
    {
      title: "1. Authorization First: Onboard & Verify Assets",
      subtitle: "Prove ownership before any testing begins",
      body: "In the Company Security Hub, onboard your organization and add your domains, apps, or APIs. Each asset receives a DNS TXT / .well-known verification token. Verify ownership to unlock program creation.",
      tips: [
        "Out-of-scope testing is automatically blocked by the platform's Scope Checker.",
      ],
      ctaLabel: "Open Company Security Hub",
      ctaHref: "/company",
    },
    {
      title: "2. Launch 5-Domain Challenges, Bounties & Ops",
      subtitle: "Cybersecurity • Fullstack • Software Dev • DevOps • AI/ML",
      body: "In Company Security Hub, select any of the 5 CSE domains when publishing a program or engineering challenge. Set scope rules, visibility (Public or Private), and reward tables.",
      tips: [
        "Hire Software Devs, Fullstack Devs, Cloud/DevOps Engineers, AI/ML Engineers, or Security Engineers directly from /leaderboard.",
      ],
      ctaLabel: "Launch & Hire",
      ctaHref: "/company",
    },
    {
      title: "3. Triage Reports & Hire Top Cyber Talent",
      subtitle: "Approve fixes, issue rewards, and recruit directly",
      body: "Review incoming encrypted reports with PoCs and suggested fixes. Marking a report 'Accepted' or 'Fixed' automatically calculates researcher points and tracks reward payouts. Then visit the Leaderboard to send direct Hire Requests.",
      tips: [
        "Look for 'Vetted' badges and high accepted-report counts on the Leaderboard.",
      ],
      ctaLabel: "Discover & Hire Talent",
      ctaHref: "/leaderboard",
    },
  ],
  admin: [
    {
      title: "1. Global Governance & User Vetting",
      subtitle: "Manage Trust Levels, KYC & NDA approvals",
      body: "In the Admin Console, monitor platform-wide metrics (users, active programs, reports, rewards, open SOC alerts) and vet researchers/students so they can access sensitive private engagements.",
      tips: [
        "Click 'Vet & Approve' on any user to grant Verified KYC + NDA + Vetted status.",
      ],
      ctaLabel: "Open Admin Console",
      ctaHref: "/admin",
    },
    {
      title: "2. Oversee Triage & Audit Logs",
      subtitle: "100% accountability across every action",
      body: "Every login, scope violation, report submission, triage update, lab solve, and hire request is recorded in the Immutable Security Audit Log inside /admin.",
      tips: [
        "Admins can also triage reports across all organizations in /company.",
      ],
      ctaLabel: "View Audit Logs",
      ctaHref: "/admin",
    },
  ],
  guest: [
    {
      title: "Welcome to AegisHub — One Platform, Three Experiences",
      subtitle: "Choose your role to see a tailored workspace",
      body: "AegisHub adapts its navigation tabs, tools, and workflows to who you are: Students & Researchers (Bounties, Labs, SOC, Rank), Companies (Asset Verification, Programs, Triage, Hiring), or Platform Admins (Governance & Audit Logs).",
      tips: [
        "Use the 1-Click Demo Role Switcher on /login to experience every role instantly.",
      ],
      ctaLabel: "Try 1-Click Demo Login",
      ctaHref: "/login",
    },
    {
      title: "How the Four Pillars Work Together",
      subtitle: "Company Hub • Bug Bounty • Practice Labs • Leaderboard",
      body: "Students practice on sanitized incidents in isolated Docker labs. Proven talent unlocks live Bug Bounty, Pentest, and SOC programs. Every accepted finding and solved lab feeds one unified ranking that leads directly to company jobs.",
      tips: [
        "Built on OWASP, MITRE ATT&CK, and NIST SP 800-115 frameworks.",
      ],
      ctaLabel: "Explore Programs",
      ctaHref: "/programs",
    },
  ],
};

export function GuidedTutorial({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const roleKey = user?.role ?? "guest";
  const steps = TOURS_BY_ROLE[roleKey] || TOURS_BY_ROLE.guest;
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    setStepIdx(0);
  }, [roleKey, open]);

  if (!open) return null;

  const current = steps[stepIdx] || steps[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-md p-4 animate-fade-up">
      <div className="glass-card glass-border-animated w-full max-w-xl rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-widest text-emerald-400">
                Interactive Guide • {roleKey.toUpperCase()} VIEW
              </div>
              <div className="text-xs text-slate-400">
                Step {stepIdx + 1} of {steps.length}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress dots */}
        <div className="flex gap-1.5">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setStepIdx(i)}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i === stepIdx ? "bg-emerald-400" : i < stepIdx ? "bg-emerald-500/40" : "bg-slate-800"
              }`}
            />
          ))}
        </div>

        <div className="space-y-3">
          <h3 className="text-xl font-bold text-white">{current.title}</h3>
          <div className="text-xs font-medium text-cyan-300">{current.subtitle}</div>
          <p className="text-sm text-slate-300 leading-relaxed">{current.body}</p>
          <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-3.5">
            {current.tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <Link
            href={current.ctaHref}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition-all"
          >
            {current.ctaLabel} <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <div className="flex items-center gap-2">
            <button
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-35 transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Back
            </button>
            {stepIdx < steps.length - 1 ? (
              <button
                onClick={() => setStepIdx((s) => Math.min(steps.length - 1, s + 1))}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
              >
                Finish Tour
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
