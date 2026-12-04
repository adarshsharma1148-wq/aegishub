# AegisHub — Global Navigation & Information Architecture

## 1. Navigation Hierarchy & Shell Placement

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Sticky Top Header (64px) — Brand Logo | Primary Pillars (4–5) | Actions │
├─────────────────────────────────────────────────────────────────────────┤
│ Breadcrumbs Bar (Inner pages only: Home / Domain / Current Section)     │
├──────────────────┬──────────────────────────────────────────────────────┤
│ Domain Sidebar   │ Main Content Container (max-w-7xl)                   │
│ (260px, only on  │  ├── Page Title + Subtitle + Primary Action CTA      │
│ /dashboard/[dom])│  ├── Contextual Filter / Tab Bar (AnimatedSwitchTabs)│
│                  │  └── Structured Grid / Workspace Canvas              │
└──────────────────┴──────────────────────────────────────────────────────┘
│ Mobile Bottom Tab Bar (< 768px, 5 fixed destinations)                   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Placement Rules (Zero Duplicate Navigation)
1. **Top Header (`Navbar.tsx`, Desktop `>= 1024px`):** Reserved strictly for top-level **Pillar Destinations** (`Dashboard`, `Learn`, `Projects`, `Workspace`, `Career`, plus `Bounties` for Cybersecurity) and global utilities (`Theme Toggle`, `Guide`, `Profile`, `Sign Out`).
2. **Domain Sidebar (`/dashboard/[domain]` only):** Houses the **Active Course Switcher** dropdown and intra-domain deep modules (`Overview`, `Roadmap`, `Skills`, `Learning Centre`, `Practical Labs`, `Daily Challenges`, `Personal Workspace`, `Projects & Kanban`).
3. **Breadcrumbs (`Breadcrumbs.tsx`):** Automatically rendered above `<main>` content on all inner routes (`/dashboard/*`, `/tracks/*`, `/roadmap`, `/skills`, `/labs/*`, `/projects`, `/challenges`, `/workspace`, `/leaderboard`, `/profile`, `/programs/*`, `/company`, `/admin`). Omitted on `/`, `/login`, and `/domain-selection`.
4. **Contextual Tabs (`AnimatedSwitchTabs`):** Used inside pages for in-place view switching (e.g. `Tasks / Notes / Bookmarks` in `/workspace`, `Deep Lessons / Practice / Code Editor / Ideas` in `/tracks/[domain]`, `Global / Bounty / Labs` in `/leaderboard`).
5. **Mobile Bottom Tab Bar (`MobileTabBar.tsx`, `< 768px`):** Fixed 5-item bar (`Dashboard`, `Roadmap`, `Labs/Code`, `Workspace`, `Profile/Sign In`) replacing desktop top nav links on small screens.

---

## 2. Page Hierarchy & Predictable Layout Matrix

| Area | Route | Purpose | Layout Structure | Primary Action |
|---|---|---|---|---|
| **Public Website** | `/` | Product intro, 5 domains, methodology, CTA | Full-width editorial stack (no sidebar, no breadcrumbs) | `Start Free` / `Enter Dashboard` |
| **Authentication** | `/login` | Sign In, Register, 6-Digit Email OTP, Password Reset, Demo Switcher | Centered 2-column split card (Auth Form + Demo Switcher) | `Send 6-Digit Email OTP` |
| **Domain Selection** | `/domain-selection` | Choose Primary Domain + Secondary Interests | 3-column domain card grid + bottom Launch Bar | `Enter My Personalised Workspace` |
| **Domain Dashboards** | `/dashboard/[domain]` | Domain command center & telemetry | 260px Domain Sidebar + Hero + Recharts Analytics + Labs/Projects | `Open Lessons & Code Lab` |
| **Learning Centre** | `/tracks/[domain]`, `/roadmap`, `/skills` | Lessons, adaptive roadmap, skill assessments | Breadcrumbs + Header + Domain/Section Tabs + Content Grid | `Complete Lesson` / `Assess Skill` |
| **Labs** | `/labs`, `/labs/[slug]` | Hands-on interactive scenario & code/terminal labs | Breadcrumbs + Lab Header + 2-column Artifact/Runner Split | `Run` / `Verify Solution` |
| **Projects** | `/projects`, `/workspace` | Community showcase + Kanban + Personal Planner/Notes/Bookmarks | Breadcrumbs + Domain Filter + Publish/Create Form + Cards | `Publish Project` / `+ Add Task` |
| **Challenges** | `/challenges`, `/programs` | Daily domain challenges (+25 pts) & Cyber-only bug bounties | Breadcrumbs + Domain Tabs + 2-column Challenge Grid | `Submit Answer` / `Submit Report` |
| **Career Centre** | `/leaderboard`, `/company` | Unified talent rankings, direct hire requests, company onboarding | Breadcrumbs + Scope Tabs + Data Table / Org Panels | `Hire` / `Launch Program` |
| **Profile & Settings** | `/profile` | Identity, KYC/NDA status, hire requests, Reduced Animation toggle | Breadcrumbs + Identity/Preferences Grid + 2-col Activity | `Complete KYC` / `Toggle Motion` |
| **Admin Panel** | `/admin` | Governance, user vetting, runtime telemetry, audit logs | Breadcrumbs + Stats/Chart + Telemetry + Filterable Logs Table | `Vet User` / `Export JSON` |
