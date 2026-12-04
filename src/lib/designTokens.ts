import type { CareerDomainSlug } from "./domainWorkspaces";

/**
 * AegisHub Design System Tokens — inspired by 6Minded.com
 * Minimalist editorial B2B SaaS aesthetic: high-contrast typography,
 * hairline borders, restrained surfaces, and unified 5-domain accents.
 */

export const DESIGN_PALETTE = {
  dark: {
    canvas: "#050212",
    surface: "rgba(15, 13, 28, 0.78)",
    surfaceSolid: "#0f0d1c",
    elevated: "rgba(24, 21, 42, 0.86)",
    textPrimary: "#f8f8fc",
    textSecondary: "#a3adc2",
    textMuted: "#6c7690",
    borderHairline: "rgba(255, 255, 255, 0.10)",
    borderHover: "rgba(255, 255, 255, 0.22)",
  },
  light: {
    canvas: "#f8f8fc",
    surface: "rgba(255, 255, 255, 0.90)",
    surfaceSolid: "#ffffff",
    elevated: "#f1f1f5",
    textPrimary: "#050212",
    textSecondary: "#475569",
    textMuted: "#64748b",
    borderHairline: "rgba(5, 2, 18, 0.12)",
    borderHover: "rgba(5, 2, 18, 0.28)",
  },
  brand: {
    obsidian: "#050212",
    teal: "#00a5c9",
    indigo: "#6e56ff",
    lime: "#92eb00",
    emerald: "#10b981",
  },
} as const;

export const TYPOGRAPHY_SCALE = {
  display: "text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06]",
  h1: "text-2xl sm:text-3xl font-bold tracking-tight leading-[1.15]",
  h2: "text-xl sm:text-2xl font-bold tracking-tight leading-[1.2]",
  h3: "text-base sm:text-lg font-semibold tracking-tight",
  eyebrow: "text-[11px] font-semibold uppercase tracking-[0.18em] font-mono",
  body: "text-sm leading-relaxed",
  caption: "text-xs leading-normal",
  mono: "font-mono tabular-nums",
} as const;

export const SPACING_AND_GRIDS = {
  container: "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
  sectionStack: "space-y-16 sm:space-y-20",
  panelPadding: "p-5 sm:p-6",
  grid2: "grid gap-5 md:grid-cols-2",
  grid3: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
  gridSidebar: "grid gap-6 lg:grid-cols-[260px_1fr] items-start",
} as const;

export const COMPONENT_SIZES = {
  button: {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-10 px-4 text-xs font-semibold rounded-xl gap-2",
    lg: "h-11 px-6 text-sm font-semibold rounded-xl gap-2",
  },
  input: {
    md: "h-10 px-3.5 text-sm rounded-xl",
    sm: "h-9 px-3 text-xs rounded-lg",
  },
  badge: "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
  radius: {
    panel: "rounded-xl",
    control: "rounded-lg",
    pill: "rounded-full",
  },
} as const;

export const BREAKPOINTS = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
} as const;

export const INTERACTION_STATES = {
  focusRing: "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00a5c9]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050212]",
  disabled: "disabled:opacity-50 disabled:pointer-events-none",
  hairlineBorder: "border border-[var(--border-hairline)]",
  hoverBorder: "hover:border-[var(--border-hover)]",
} as const;

export interface DomainIdentityToken {
  slug: CareerDomainSlug;
  label: string;
  hex: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
}

export const DOMAIN_IDENTITIES: Record<CareerDomainSlug, DomainIdentityToken> = {
  cybersecurity: {
    slug: "cybersecurity",
    label: "Cybersecurity",
    hex: "#6e56ff",
    textClass: "text-indigo-300",
    bgClass: "bg-indigo-500/10",
    borderClass: "border-indigo-400/30",
  },
  devops: {
    slug: "devops",
    label: "DevOps & Cloud",
    hex: "#00a5c9",
    textClass: "text-cyan-300",
    bgClass: "bg-cyan-500/10",
    borderClass: "border-cyan-400/30",
  },
  "ai-ml": {
    slug: "ai-ml",
    label: "AI & ML",
    hex: "#a855f7",
    textClass: "text-purple-300",
    bgClass: "bg-purple-500/10",
    borderClass: "border-purple-400/30",
  },
  "software-development": {
    slug: "software-development",
    label: "Software Dev",
    hex: "#6366f1",
    textClass: "text-blue-300",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-400/30",
  },
  fullstack: {
    slug: "fullstack",
    label: "Full-stack Dev",
    hex: "#14b8a6",
    textClass: "text-teal-300",
    bgClass: "bg-teal-500/10",
    borderClass: "border-teal-400/30",
  },
};
