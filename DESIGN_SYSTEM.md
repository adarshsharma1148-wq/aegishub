# AegisHub Design System

Minimalist, editorial B2B SaaS Liquid Glass design system — built with React, TypeScript, Tailwind CSS v4, and Framer Motion.

---

## 1. Colour Palettes (`src/lib/designTokens.ts` & `src/app/globals.css`)

### Base Neutrals & Liquid Glass Surfaces
| Token | Dark Mode (`:root`) | Light Mode (`[data-theme="light"]`) |
|---|---|---|
| `--bg-base` | `#050212` (Obsidian) | `#f2f4fb` (Editorial Light) |
| `--bg-surface` | `rgba(18, 16, 36, 0.42)` | `rgba(255, 255, 255, 0.58)` |
| `--bg-elevated` | `rgba(28, 25, 52, 0.52)` | `rgba(255, 255, 255, 0.74)` |
| `--text-primary` | `#f8f8fc` | `#050212` |
| `--text-secondary` | `#b4bed4` | `#475569` |
| `--border-hairline` | `rgba(255, 255, 255, 0.14)` | `rgba(5, 2, 18, 0.12)` |
| `--border-top-bright` | `rgba(255, 255, 255, 0.34)` | `rgba(255, 255, 255, 0.92)` |
| `--border-hover` | `rgba(255, 255, 255, 0.32)` | `rgba(5, 2, 18, 0.26)` |
| `--specular-inset` | `rgba(255, 255, 255, 0.22)` | `rgba(255, 255, 255, 0.85)` |

### Brand & Five Domain Identities
All five domains share identical typography, layout grids, surface opacity, and hairline border geometry; only a restrained accent token differentiates each workspace:

| Domain (`domain_slug`) | Accent Hex | Accent Role |
|---|---|---|
| `cybersecurity` | `#6e56ff` | Indigo-Violet |
| `devops` | `#00a5c9` | Cyan-Teal |
| `ai-ml` | `#a855f7` | Purple |
| `software-development` | `#6366f1` | Electric Indigo |
| `fullstack` | `#14b8a6` | Teal |

---

## 2. Typography (`Plus Jakarta Sans` + `JetBrains Mono`)
- **Display:** `text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06]`
- **H1:** `text-2xl sm:text-3xl font-bold tracking-tight leading-[1.15]`
- **H2:** `text-xl sm:text-2xl font-bold tracking-tight leading-[1.2]`
- **Eyebrow:** `text-[11px] font-semibold uppercase tracking-[0.18em] font-mono`
- **Body / Caption:** `text-sm leading-relaxed` / `text-xs leading-normal`
- **Numeric / Telemetry:** `font-mono tabular-nums`

---

## 3. Spacing, Layout Grids & Breakpoints
- **Container:** `mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`
- **Section Stack:** `space-y-16 sm:space-y-20`
- **Grid 2-Up / 3-Up:** `grid gap-5 md:grid-cols-2` / `grid gap-5 md:grid-cols-2 lg:grid-cols-3`
- **Workspace Sidebar Grid:** `grid gap-6 lg:grid-cols-[260px_1fr] items-start`
- **Breakpoints:** `sm` (`640px`), `md` (`768px`), `lg` (`1024px`), `xl` (`1280px`), `2xl` (`1536px`)

---

## 4. Liquid Glass Surfaces, Borders & Motion
- **Panels (`Surface` / `.glass-card`):** `rounded-xl`, high-blur translucent Liquid Glass (`backdrop-filter: blur(28px) saturate(190%)`), bright top-edge specular highlight (`--border-top-bright`, `--specular-inset`), cursor-following `--mx`/`--my` radial highlight, and moving hover sheen (`glassSheen`). Optional `.glass-border-animated` adds a flowing gradient border.
- **Buttons (`Button`):** `sm` (`h-8 px-3`), `md` (`h-10 px-4`), `lg` (`h-11 px-6`) with translucent glass pills and top-edge highlights.
- **Inputs & Selects (`InputField`, `SelectField`):** `h-10 px-3.5 rounded-xl`, translucent glass fill with `backdrop-blur-xl` and top specular hairline.
- **Interaction States:** `focus-visible:ring-2 focus-visible:ring-[#00a5c9]/70`, `whileTap={{ scale: 0.98 }}`, `disabled:opacity-50`.

---

## 5. Animation Presets (`src/lib/motion.ts`) & Backgrounds (`src/components/ui/AnimatedBackground.tsx`)
- **Easings:** `EASE_EDITORIAL` (`[0.16, 1, 0.3, 1]`), `EASE_CURTAIN` (`[0.76, 0, 0.24, 1]`), `SPRING_TACTILE` (`stiffness: 420, damping: 28`).
- **Backgrounds:** Flowing ambient gradient wash + 4 large drifting colour blobs for glass refraction + lightweight desktop cursor spotlight, automatically adapting palette per route/domain and pausing when the tab is hidden or `prefers-reduced-motion` / Reduced Animation Mode is active.
- **Reusable Components (`src/components/ui/DesignSystem.tsx`):** `Surface`, `SectionHeader`, `Button`, `Badge`, `DomainTag`, `InputField`, `SelectField`, `EditorialGrid`, `SelectableCard`, `AnimatedSwitchTabs`, `AnimatedProgress`, `AnimatedCounter`, `GlitchSwitchText`, `AnimatedLoader`, `EmptyState`.
