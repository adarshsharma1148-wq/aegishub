"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Compass, Terminal, Trophy, Briefcase, Plus, Sparkles } from "lucide-react";
import { Surface } from "./ui/DesignSystem";

const FLOW_STEPS = [
  {
    id: "choose",
    num: "01",
    title: "Select Your Domain",
    subtitle: "Personalised Workspace",
    desc: "Pick Cybersecurity, DevOps, AI & ML, Software Dev, or Fullstack. Your dashboard, roadmap, and challenges adapt immediately.",
    href: "/domain-selection",
    cta: "Choose Domain",
    icon: Compass,
    accent: "text-cyan-300",
    metric: "5 Specialised Tracks",
  },
  {
    id: "practice",
    num: "02",
    title: "Enter Flowstate Labs",
    subtitle: "Browser-Isolated Execution",
    desc: "Solve coding challenges inside isolated browser Web Workers or run authorised security & SOC triage with zero setup.",
    href: "/labs",
    cta: "Launch Labs",
    icon: Terminal,
    accent: "text-emerald-300",
    metric: "2s Safe Timeout",
  },
  {
    id: "build",
    num: "03",
    title: "Ship & Earn Rank",
    subtitle: "Verifiable Proof of Skill",
    desc: "Manage milestones on your Kanban workspace, publish GitHub projects, and climb the unified skills leaderboard.",
    href: "/workspace",
    cta: "Open Workspace",
    icon: Trophy,
    accent: "text-indigo-300",
    metric: "Unified Leaderboard",
  },
  {
    id: "hire",
    num: "04",
    title: "Get Discovered",
    subtitle: "Consent-First Hiring",
    desc: "Verified companies browse top-ranked engineers and send direct hiring interest. Your contact details stay private until you accept.",
    href: "/leaderboard",
    cta: "View Career Hub",
    icon: Briefcase,
    accent: "text-violet-300",
    metric: "Direct Offers",
  },
];

const FAQS = [
  {
    q: "Is AegisHub free for computer science students?",
    a: "Yes. All 5 domain workspaces, learning roadmaps, skill assessments, browser coding labs, and project showcase tools are completely free for students and learners.",
  },
  {
    q: "How do coding labs run safely without risking my device or the server?",
    a: "JavaScript coding labs execute inside an isolated browser Web Worker with a strict 2-second timeout—never on the server. Cybersecurity sandboxes enforce strict scope checks and simulated no-egress isolation.",
  },
  {
    q: "How does company hiring protect learner privacy?",
    a: "Companies can only browse learners who opt in to 'Open to Work'. When a company sends hire interest, your email stays hidden until you explicitly click Accept.",
  },
  {
    q: "Can I switch domains or learn multiple tracks?",
    a: "Yes. You can set a primary domain and switch or explore any of the 5 workspaces (Cybersecurity, DevOps & Cloud, AI & ML, Software Dev, Fullstack) at any time.",
  },
];

export function FlowstateLandingSections({ primaryHref }: { primaryHref: string }) {
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const current = FLOW_STEPS[activeStep];
  const StepIcon = current.icon;

  return (
    <>
      {/* Interactive 4-Step Flowstate Pipeline */}
      <section className="space-y-8">
        <div className="space-y-2 max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-300 font-mono">
            Flowstate Workflow
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            From domain onboarding to verified career outcomes in 4 steps.
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] items-stretch">
          <div className="space-y-2.5">
            {FLOW_STEPS.map((step, idx) => {
              const isSelected = idx === activeStep;
              const Icon = step.icon;
              return (
                <motion.button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  className={`relative w-full text-left rounded-2xl p-4 transition-colors border ${
                    isSelected
                      ? "glass-card border-white/25"
                      : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]"
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="flowstate-active-step"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      className="pointer-events-none absolute inset-y-2 left-0 w-1 rounded-full bg-cyan-400"
                    />
                  )}
                  <div className="flex items-center justify-between gap-3 pl-2">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-slate-400">{step.num}</span>
                      <Icon className={`h-4 w-4 ${step.accent}`} />
                      <div>
                        <div className="text-sm font-semibold text-white">{step.title}</div>
                        <div className="text-[11px] text-slate-400">{step.subtitle}</div>
                      </div>
                    </div>
                    <span className="glass-pill rounded-full px-2.5 py-0.5 text-[10px] font-mono text-slate-300">
                      {step.metric}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <Surface animatedBorder className="p-7 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-xs uppercase tracking-widest ${current.accent}`}>
                    Step {current.num} • {current.subtitle}
                  </span>
                  <div className="glass-pill flex h-10 w-10 items-center justify-center rounded-xl">
                    <StepIcon className={`h-5 w-5 ${current.accent}`} />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white">{current.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{current.desc}</p>
              </motion.div>
            </AnimatePresence>

            <div className="pt-6 border-t border-white/10 mt-6 flex items-center justify-between">
              <div className="flex gap-1.5">
                {FLOW_STEPS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Step ${i + 1}`}
                    onClick={() => setActiveStep(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === activeStep ? "w-7 bg-cyan-400" : "w-2 bg-white/20"
                    }`}
                  />
                ))}
              </div>
              <Link
                href={current.href}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-white to-slate-200 px-4 py-2 text-xs font-semibold text-slate-950 hover:to-white transition-all"
              >
                {current.cta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Surface>
        </div>
      </section>

      {/* Smooth Accordion FAQ */}
      <section className="space-y-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-400 font-mono">
            Common Questions
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Built for trust, safety, and real skill growth.
          </h2>
        </div>

        <div className="grid gap-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Surface key={item.q} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="text-sm font-semibold text-white">{item.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    className="glass-pill flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-300"
                  >
                    <Plus className="h-4 w-4" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-white/10 px-5 py-4 text-xs text-slate-300 leading-relaxed">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Surface>
            );
          })}
        </div>
      </section>

      {/* Final Flowstate CTA */}
      <Surface animatedBorder className="p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-4 w-4" /> Ready when you are
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Start building verifiable proof of your craft today.
          </h2>
          <p className="text-sm text-slate-300">
            Sign in with email, Phone.email OTP, or instant demo roles to enter your personalised domain workspace.
          </p>
        </div>
        <Link
          href={primaryHref}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-b from-white to-slate-200 px-6 py-3 text-sm font-semibold text-slate-950 hover:to-white transition-all shadow-lg"
        >
          Launch Workspace <ArrowRight className="h-4 w-4" />
        </Link>
      </Surface>
    </>
  );
}
