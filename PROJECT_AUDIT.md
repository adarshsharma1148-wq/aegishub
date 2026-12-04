# AegisHub — Full-Stack Architecture & Codebase Audit

**Workspace:** `D:\vs code\CyberSecurityPlatform`  
**Stack:** Next.js `^15.3.3` (running `15.5.29`), React `^19.1.0`, TypeScript `^5.8.3`, Tailwind CSS `^4.1.8`, Framer Motion `^15.0.0`, GSAP, Recharts, Nodemailer, bcryptjs, `node:sqlite` (`DatabaseSync`), `@supabase/supabase-js` & `pg` (installed, unused at runtime).

---

## 1. Implemented Features (Working End-to-End Against SQLite)

- **Multi-Role Authentication & Email OTP Flow:**
  - Password login (`src/app/api/auth/login/route.ts`), registration (`src/app/api/auth/register/route.ts`), logout (`src/app/api/auth/logout/route.ts`), forgot-password OTP (`src/app/api/auth/forgot-password/route.ts`), and 6-digit Email OTP send/verify (`src/app/api/auth/otp/send/route.ts`, `src/app/api/auth/otp/verify/route.ts`).
  - Email delivery supports Resend HTTPS API (`RESEND_API_KEY`) and Nodemailer SMTP (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`) with local `dev_preview` fallback (`src/lib/mailer.ts`).
- **5-Domain Personalised Operating System:**
  - Domain selection & persistence (`src/app/domain-selection/page.tsx`, `src/app/api/auth/domain/route.ts`, `src/lib/domainWorkspaces.ts`) for `cybersecurity`, `devops`, `ai-ml`, `software-development`, and `fullstack`.
  - Domain-specific dashboards (`src/app/dashboard/[domain]/page.tsx`) with Recharts track analytics (`src/components/ui/DomainCharts.tsx`).
- **Learning, Roadmaps, Skills & Daily Challenges:**
  - Adaptive learning roadmaps with prerequisite locking & milestone completion (`src/app/roadmap/page.tsx`, `src/app/api/roadmap/route.ts`, `src/lib/roadmapDb.ts`).
  - Skill matrix assessments & knowledge-gap detection (`src/app/skills/page.tsx`, `src/app/api/skills/assess/route.ts`).
  - Domain-filtered daily challenges (`src/app/challenges/page.tsx`, `src/app/api/daily-challenges/route.ts`).
  - Domain track hubs with lessons, quiz questions, and browser JS coding labs (`src/app/tracks/[domain]/page.tsx`, `public/lab_worker.js`).
- **Projects, Personal Workspace, Career & Governance:**
  - Community project showcase + Kanban task board (`src/app/projects/page.tsx`, `src/app/api/projects/route.ts`, `src/app/api/project-tasks/route.ts`, `src/lib/projectCentreDb.ts`).
  - Scoped personal tasks, technical notes & bookmarks (`src/app/workspace/page.tsx`, `src/app/api/workspace/route.ts`, `src/lib/workspaceDb.ts`).
  - Bug bounty programs, scope checker, report submission & scoring (`src/app/programs/page.tsx`, `src/app/programs/[id]/page.tsx`, `src/lib/security.ts`).
  - Unified leaderboard & direct hire requests (`src/app/leaderboard/page.tsx`, `src/app/api/hire-requests/route.ts`, `src/app/profile/page.tsx`).
  - Admin console with audit logs, user vetting, runtime telemetry & analytics (`src/app/admin/page.tsx`, `src/app/api/admin/route.ts`).
- **Frontend Motion & Theme System:**
  - Editorial dark/light themes (`src/app/globals.css`, `src/components/Navbar.tsx`), big-scale typographic curtain loader (`src/components/ui/BrandCurtainLoader.tsx`), route/domain-aware background (`src/components/ui/AnimatedBackground.tsx`), reusable UI primitives (`src/components/ui/DesignSystem.tsx`), and Reduced Animation Mode preference (`src/components/ui/MotionProvider.tsx`, `src/app/profile/page.tsx`).

---

## 2. Partially Implemented / Simulated Features

| Feature | Actual Behaviour | Evidence |
|---|---|---|
| **Supabase / PostgreSQL Persistence** | `@supabase/supabase-js`, `pg`, `db/schema.postgres.sql`, and `src/lib/supabase.ts` exist, **but neither `supabase.ts` nor `pg` is imported anywhere in `src/`**. All runtime queries read/write to local SQLite (`data/platform.db`). | `src/lib/supabase.ts`, `src/lib/db.ts`, `db/schema.postgres.sql` |
| **Isolated Lab Sandbox Terminal** | Commands are matched against a static `artifacts_json.terminalCommands` map in SQLite; there is no real container/Docker execution. | `src/app/api/labs/[slug]/terminal/route.ts` (lines 29–46) |
| **Browser Code Runner** | Executes JavaScript only via `new Function(code)` inside a Web Worker; Python/C++/Docker labs do not execute natively in the worker. | `public/lab_worker.js` (lines 1–20) |
| **AegisAI Assistant** | Uses regex keyword matching (`buildTrainedResponse`) against local SQLite queries rather than a real LLM API. | `src/app/api/ai-assistant/route.ts` (lines 27–139) |
| **Company DNS / Asset Ownership Check** | `verify_asset` immediately sets `ownership_verified = 1` without performing a real DNS TXT or `.well-known` HTTP lookup. | `src/app/api/company/route.ts` (lines 78–90) |
| **KYC & NDA Verification** | `PATCH /api/auth/me` immediately sets `identity_verified = 1` or `nda_signed = 1` upon button click without external KYC verification or signature capture. | `src/app/api/auth/me/route.ts` (lines 22–28) |
| **SOC Triage Stream** | Seeded alert stream in SQLite rather than live SIEM/Wazuh ingestion. | `src/app/soc/page.tsx`, `src/app/api/soc/route.ts` |

---

## 3. Broken / Mismatched Configurations

1. **Auth Secret Env Var Mismatch (`AUTH_SECRET` vs `JWT_SECRET`):**
   - `src/lib/auth.ts` (line 6) reads `process.env.AUTH_SECRET`, while `render.yaml` (line 13) and `.env.example` (line 2) define `JWT_SECRET`. Deployed on Render as-is, `AUTH_SECRET` falls back to the hardcoded dev string `"aegishub-proposal-v2-dev-secret-key"`.
2. **Ephemeral SQLite on Render Free Tier:**
   - `render.yaml` uses `plan: free` without a Persistent Disk (`DATA_DIR`), while the entire app persists state in `data/platform.db` (`src/lib/db.ts` lines 8–9). User registrations, progress, reports, and logs will be lost on every Render redeploy or sleep/wake cycle until runtime queries migrate to Supabase PostgreSQL (`DATABASE_URL`).
3. **Missing Domain Fields in `PATCH /api/auth/me`:**
   - `src/app/api/auth/me/route.ts` (line 38) returns `SELECT id, email, name, role, rank, trust_level, nda_signed, identity_verified, skills, bio` without `primary_domain` or `secondary_domains`, which causes `refreshUser()` after KYC/NDA updates to omit domain state until the next `GET /api/auth/me`.

---

## 4. Planned / Expected but Missing Features

- **Automated Test Suite:** Zero unit, integration, or E2E tests exist (`package.json` has no `test` script; no `*.test.*` / `*.spec.*` files exist).
- **Google OAuth / Social Login:** Requested in UI/UX plans (`B. Authentication`), not implemented (`login/page.tsx` supports Email+Password+OTP and Demo Switcher only).
- **Real-Time Email/Push Notifications & Password Change UI:** No in-app notification center or profile password-change form.
- **Admin CMS CRUD:** `/admin` provides user vetting, telemetry, and audit logs (`src/app/admin/page.tsx`), but lacks CRUD UIs for managing domains, lessons, labs, quizzes, or datasets.

---

## 5. Security & Reliability Risks

| Severity | Finding | Evidence |
|---|---|---|
| **Critical** | **Hardcoded Auth Secret Fallback & Non-Expiring Session Tokens:** `SECRET` defaults to `"aegishub-proposal-v2-dev-secret-key"`, and `verifyToken()` never checks `ts` age/expiration. | `src/lib/auth.ts` (lines 6, 29–44) |
| **High** | **IDOR in Company Asset Verification:** `POST /api/company` (`action: "verify_asset"`) verifies any `assetId` without checking that `asset.org_id` is owned by `user.id` when `user.role === "company"`. | `src/app/api/company/route.ts` (lines 78–90) |
| **High** | **Session Cookie Missing `secure` Flag in Production:** `cookies.set(SESSION_COOKIE, ...)` omits `secure: process.env.NODE_ENV === "production"`. | `src/app/api/auth/login/route.ts` (lines 53–58), `register/route.ts` (lines 57–62), `otp/verify/route.ts` |
| **High** | **Self-Attested KYC Bypass & Unverified Registration:** `PATCH /api/auth/me` lets any user self-verify KYC (`identity_verified = 1`), and `/api/auth/register` creates active accounts without OTP verification. | `src/app/api/auth/me/route.ts` (lines 25–27), `src/app/api/auth/register/route.ts` |
| **Medium** | **No Rate Limiting on Login / OTP Send:** `otp/verify` caps wrong attempts at 5 (`attempts >= 5`), but `/api/auth/login` and `/api/auth/otp/send` lack brute-force / email-spam throttling. | `src/app/api/auth/login/route.ts`, `src/app/api/auth/otp/send/route.ts` |
| **Medium** | **Experimental `node:sqlite` + Synchronous Single-Process DB:** `DatabaseSync` emits `ExperimentalWarning` on Node 22 and blocks the event loop under heavy concurrent writes. | `src/lib/db.ts` (line 1) |

---

## 6. Technical Debt & User Experience Problems

1. **Three Conflicting Domain Slug Conventions Across the Codebase:**
   - `domainWorkspaces.ts`: `cybersecurity`, `devops`, `ai-ml`, `software-development`, `fullstack`
   - `domains.ts` (8-domain seed): `programming-fundamentals`, `data-structures-algorithms`, `web-development`, `cloud-devops`, `ai-machine-learning`, `cybersecurity`, etc.
   - `programs` & `labs` tables: `cybersec`, `fullstack`, `software`, `devops`, `aiml`
   - This forces brittle translation maps across `Navbar.tsx`, `MobileTabBar.tsx`, and `dashboard/[domain]/page.tsx`.
2. **Stale "8 CS Domains" Copy:**
   - `src/app/projects/page.tsx` (lines 138, 148) still references `"across all 8 CS domains"` while the product navigation and dashboards use 5 domains.
3. **Unused / Redundant Dependencies in `package.json`:**
   - `lenis` is installed in `package.json` but unused after removing the global scroll hijack.
   - `@supabase/supabase-js` and `pg` are installed in `package.json` but unused by any runtime route.
   - Both `gsap` and `framer-motion` are bundled simultaneously (`gsap` used only in `src/lib/useGsapScroll.ts`).
4. **No Form Validation Schema Library:**
   - Forms across `/login`, `/company`, `/projects`, and `/workspace` rely on ad-hoc `useState` + manual checks instead of unified schema validation.

---

*Audit generated from direct inspection of the repository without modifying any existing source files or installing packages.*
