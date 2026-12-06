"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { Check } from "lucide-react";
import {
  COMPONENT_SIZES,
  DOMAIN_IDENTITIES,
  INTERACTION_STATES,
  SPACING_AND_GRIDS,
  TYPOGRAPHY_SCALE,
} from "@/lib/designTokens";
import { useMotionPreference } from "./MotionProvider";
import type { CareerDomainSlug } from "@/lib/domainWorkspaces";

export function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (value === 0) {
      setDisplay(0);
      return;
    }
    const duration = 700;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export function Surface({
  children,
  className = "",
  delay = 0,
  interactive = false,
  animatedBorder = false,
  domain,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  interactive?: boolean;
  animatedBorder?: boolean;
  domain?: CareerDomainSlug;
}) {
  const { reducedMotion } = useMotionPreference();
  const domainBorder = domain ? DOMAIN_IDENTITIES[domain].borderClass : "";

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={interactive && !reducedMotion ? { y: -3, scale: 1.005 } : undefined}
      transition={{ duration: 0.38, delay, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      className={`glass-card ${COMPONENT_SIZES.radius.panel} ${domainBorder} ${
        animatedBorder ? "glass-border-animated" : ""
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5"
    >
      <div className="space-y-1.5 max-w-2xl">
        {eyebrow && (
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
            {eyebrow}
          </div>
        )}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{title}</h2>
        {subtitle && <p className="text-sm text-slate-400 leading-relaxed">{subtitle}</p>}
      </div>
      {action}
    </motion.div>
  );
}

export function AnimatedProgress({ value, colorClass = "bg-emerald-400" }: { value: number; colorClass?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden relative">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`h-full rounded-full relative overflow-hidden ${colorClass}`}
      >
        <motion.div
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />
      </motion.div>
    </div>
  );
}

export function SelectableCard({
  selected,
  onClick,
  children,
  layoutGroup = "selectable-ring",
  accentClass = "border-emerald-400/50 bg-emerald-500/[0.07]",
  className = "",
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  layoutGroup?: string;
  accentClass?: string;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -3, scale: 1.012 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 400, damping: 26 }}
      className={`relative text-left w-full rounded-2xl border p-5 transition-colors overflow-hidden ${
        selected ? accentClass : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]"
      } ${className}`}
    >
      {selected && (
        <motion.div
          layoutId={layoutGroup}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-emerald-400/45 shadow-[0_0_28px_rgba(16,185,129,0.14)]"
        />
      )}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ scale: 0, rotate: -45, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
            className="absolute top-3.5 right-3.5 h-5 w-5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center shadow-sm"
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </motion.button>
  );
}

export function AnimatedSwitchTabs<T extends string>({
  tabs,
  active,
  onChange,
  layoutId = "switch-tab-pill",
}: {
  tabs: { id: T; label: string; icon?: React.ReactNode }[];
  active: T;
  onChange: (id: T) => void;
  layoutId?: string;
}) {
  return (
    <div className="glass-pill inline-flex flex-wrap items-center gap-1 rounded-xl p-1">
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              isActive ? "text-slate-950" : "text-slate-300 hover:text-white"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className="absolute inset-0 rounded-lg bg-gradient-to-b from-white to-slate-200 shadow-[0_0_22px_rgba(255,255,255,0.28)]"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {tab.icon}
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function GlitchSwitchText({ text, triggerKey }: { text: string; triggerKey?: string | number }) {
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={triggerKey ?? text}
        initial={{ opacity: 0, x: -6, skewX: -8, filter: "blur(3px)" }}
        animate={{ opacity: 1, x: 0, skewX: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, x: 6, skewX: 8, filter: "blur(3px)" }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="inline-block"
      >
        {text}
      </motion.span>
    </AnimatePresence>
  );
}

export function AnimatedLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-8 text-xs font-mono text-emerald-400">
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
        className="h-4 w-4 rounded-full border-2 border-emerald-400/25 border-t-emerald-400"
      />
      <motion.span animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.4, repeat: Infinity }}>
        {label}
      </motion.span>
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-xl border border-dashed border-white/15 p-10 text-center space-y-2.5"
    >
      <div className="text-sm font-semibold text-white">{title}</div>
      <p className="text-xs text-slate-400 max-w-md mx-auto">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </motion.div>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "accent";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}) {
  const variantCls =
    variant === "primary"
      ? "bg-gradient-to-b from-white to-slate-200 text-[#050212] border border-white/60 shadow-[0_8px_24px_-8px_rgba(255,255,255,0.35)] hover:to-white"
      : variant === "accent"
      ? "bg-gradient-to-b from-[#22d3ee]/90 to-[#00a5c9]/90 text-[#050212] border border-cyan-200/50 backdrop-blur-md shadow-[0_8px_24px_-8px_rgba(0,165,201,0.45)] hover:from-[#38bdf8] hover:to-[#00a5c9]"
      : variant === "secondary"
      ? "glass-pill text-white"
      : "text-slate-300 hover:text-white hover:bg-white/[0.07]";

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center justify-center font-semibold transition-colors ${COMPONENT_SIZES.button[size]} ${variantCls} ${INTERACTION_STATES.focusRing} ${INTERACTION_STATES.disabled} ${className}`}
      disabled={loading || props.disabled}
      {...(props as Record<string, unknown>)}
    >
      {loading && (
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
          className="h-3.5 w-3.5 rounded-full border-2 border-current/25 border-t-current"
        />
      )}
      {children}
    </motion.button>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
  className?: string;
}) {
  const toneCls =
    tone === "success"
      ? "border-emerald-400/35 border-t-emerald-300/60 bg-emerald-500/12 text-emerald-200 backdrop-blur-md"
      : tone === "warning"
      ? "border-amber-400/35 border-t-amber-300/60 bg-amber-500/12 text-amber-200 backdrop-blur-md"
      : tone === "danger"
      ? "border-rose-400/35 border-t-rose-300/60 bg-rose-500/12 text-rose-200 backdrop-blur-md"
      : tone === "accent"
      ? "border-cyan-400/35 border-t-cyan-300/60 bg-cyan-500/12 text-cyan-200 backdrop-blur-md"
      : "border-[var(--border-hairline)] border-t-white/25 bg-white/[0.06] text-slate-200 backdrop-blur-md";

  return <span className={`${COMPONENT_SIZES.badge} border ${toneCls} ${className}`}>{children}</span>;
}

export function DomainTag({ domain }: { domain: CareerDomainSlug }) {
  const spec = DOMAIN_IDENTITIES[domain];
  return (
    <span className={`${COMPONENT_SIZES.badge} border ${spec.borderClass} ${spec.bgClass} ${spec.textClass}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: spec.hex }} />
      {spec.label}
    </span>
  );
}

export function InputField({
  label,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div className="space-y-1.5">
      {label && <label className={`${TYPOGRAPHY_SCALE.eyebrow} block text-slate-400`}>{label}</label>}
      <input
        className={`w-full border border-[var(--border-hairline)] border-t-white/25 bg-white/[0.04] backdrop-blur-xl text-white placeholder:text-slate-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${COMPONENT_SIZES.input.md} ${INTERACTION_STATES.focusRing} ${className}`}
        {...props}
      />
    </div>
  );
}

export function SelectField({
  label,
  children,
  className = "",
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div className="space-y-1.5">
      {label && <label className={`${TYPOGRAPHY_SCALE.eyebrow} block text-slate-400`}>{label}</label>}
      <select
        className={`w-full border border-[var(--border-hairline)] border-t-white/25 bg-[#0c0a1d]/75 backdrop-blur-xl text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${COMPONENT_SIZES.input.md} ${INTERACTION_STATES.focusRing} ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

export function EditorialGrid({
  columns = 2,
  children,
  className = "",
}: {
  columns?: 2 | 3;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${columns === 3 ? SPACING_AND_GRIDS.grid3 : SPACING_AND_GRIDS.grid2} ${className}`}>
      {children}
    </div>
  );
}
