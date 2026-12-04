# AegisHub — Unified Multi-Domain Platform Architecture

**Scope:** One unified Next.js App Router application, shared authentication & PostgreSQL/Supabase data backbone, and five strictly isolated technical domain experiences:
1. `cybersecurity` — Cybersecurity
2. `devops` — DevOps & Cloud
3. `ai-ml` — Artificial Intelligence & Machine Learning
4. `software-development` — Software Development
5. `fullstack` — Full-stack Development

This design preserves the working App Router APIs, UI design system, and domain workspace engine while resolving the split-brain DB, slug inconsistency, and security boundaries identified in [PROJECT_AUDIT.md](./PROJECT_AUDIT.md).

---

## 1. High-Level System Architecture

```mermaid
flowchart TD
  Client["React 19 + Next.js App Router UI"]
  MW["Auth & RBAC Guard (getSessionUser + Role/Domain Check)"]
  SharedAPI["Shared Services API (/api/auth, /api/workspace, /api/leaderboard, /api/ai-assistant)"]
  DomainAPI["Domain-Scoped API (/api/domains, /api/roadmap, /api/skills, /api/labs, /api/challenges, /api/projects)"]
  CyberAPI["Cyber-Only API (/api/programs, /api/reports, /api/soc, /api/company)"]
  AdminAPI["Admin Governance API (/api/admin)"]
  DAL["Unified Data Access Layer (PostgreSQL Pool via DATABASE_URL + SQLite Dev Fallback)"]
  PG["Supabase PostgreSQL (Primary Production Store)"]
  Mailer["Email Provider (Resend HTTPS / Nodemailer SMTP)"]
  AI["AI Gateway (OpenAI/Codex or Rule-Based Fallback)"]

  Client --> MW
  MW --> SharedAPI
  MW --> DomainAPI
  MW --> CyberAPI
  MW --> AdminAPI
  SharedAPI --> DAL
  DomainAPI --> DAL
  CyberAPI --> DAL
  AdminAPI --> DAL
  DAL --> PG
  SharedAPI --> Mailer
  SharedAPI --> AI
```

---

## 2. Frontend Architecture (Unified Shell + Isolated Domain Surfaces)

- **Global App Shell (`src/app/layout.tsx`):**
  - `MotionProvider` (reduced-motion & scroll progress), `AnimatedBackground` (domain-aware color palette), `AuthProvider` (session context), `Navbar`, `MobileTabBar`, and `AegisAiWidget`.
- **Reusable UI & Motion Layer (`src/components/ui/`):**
  - `DesignSystem.tsx` (`Surface`, `SectionHeader`, `AnimatedProgress`, `AnimatedSwitchTabs`, `SelectableCard`, `AnimatedLoader`), `DomainCharts.tsx` (Recharts), `BrandCurtainLoader.tsx`.
- **Canonical Domain Registry (`src/lib/domainWorkspaces.ts`):**
  - Single source of truth for the **5 canonical domain slugs** (`cybersecurity`, `devops`, `ai-ml`, `software-development`, `fullstack`), replacing legacy aliases (`cybersec`, `aiml`, `ai-machine-learning`, `cloud-devops`, `web-development`, `data-structures-algorithms`).
- **Route Groups & Strict Domain Isolation:**
  - **Public & Auth:** `/`, `/login`, `/domain-selection`
  - **Domain-Isolated Student Experience:** `/dashboard/[domain]`, `/tracks/[domain]`, `/roadmap?domain=...`, `/skills?domain=...`, `/challenges?domain=...`, `/labs/[slug]`, `/projects?domain=...`, `/workspace`
  - **Cybersecurity-Only Modules:** `/programs`, `/programs/[id]`, `/soc` (hidden from non-cyber dashboards, navbars, and workspaces)
  - **Shared Career & Account:** `/leaderboard`, `/profile`
  - **Organization & Governance:** `/company`, `/admin`

---

## 3. Backend Architecture & API Structure

All API routes live under `src/app/api/` and follow one request lifecycle:
1. **Validate Input** (typed request schema validation, rejecting malformed payloads with `400`).
2. **Authenticate & Authorize** (`getSessionUser()` + role/ownership/domain check → `401`/`403`).
3. **Execute Domain-Scoped Query** through the Data Access Layer (parameterized queries only; never mixing cross-domain rows).
4. **Emit Immutable Audit Event** (`logAudit(actorId, action, targetType, targetId, details)`).

### API Surface by Responsibility
| Layer | Endpoints | Access Policy |
|---|---|---|
| **Auth & Session** | `/api/auth/login`, `/register`, `/logout`, `/me`, `/otp/send`, `/otp/verify`, `/forgot-password`, `/domain` | Public auth endpoints + authenticated self-profile |
| **Learning & Domains** | `/api/domains`, `/api/domains/[slug]`, `/api/lessons/[id]/complete`, `/api/questions/[id]/submit`, `/api/coding-labs/[slug]/complete` | Public read (progress requires session); filtered by canonical `domain_slug` |
| **Roadmap & Skills** | `/api/roadmap`, `/api/skills/assess`, `/api/daily-challenges` | Authenticated progress writes; strictly scoped to `?domain=` |
| **Labs & Projects** | `/api/labs`, `/api/labs/[slug]`, `/submit`, `/terminal`, `/api/projects`, `/api/projects/[id]/interact`, `/api/project-tasks` | Scoped by domain; project mutations require author ownership |
| **Cybersecurity-Only** | `/api/programs`, `/api/programs/[id]`, `/scope-check`, `/api/reports`, `/api/reports/[id]`, `/api/soc`, `/api/company` | `company`/`admin` for org/program/triage; vetted/NDA rules for private programs |
| **Shared Services** | `/api/workspace`, `/api/leaderboard`, `/api/hire-requests`, `/api/ai-assistant` | Authenticated per-user workspace; company/admin for hire requests |
| **Admin Governance** | `/api/admin` | `admin` role strictly enforced on every handler |

---

## 4. Database Relationships (Canonical 5-Domain Schema)

Target production database: **Supabase PostgreSQL** (`DATABASE_URL` via IPv4 Session Pooler, `db/schema.postgres.sql`), eliminating ephemeral SQLite data loss on Render.

```mermaid
erDiagram
  users ||--o{ roadmap_configs : configures
  users ||--o{ milestone_progress : tracks
  users ||--o{ skill_assessments : takes
  users ||--o{ daily_challenge_solves : solves
  users ||--o{ workspace_tasks : owns
  users ||--o{ workspace_notes : writes
  users ||--o{ workspace_bookmarks : saves
  users ||--o{ projects : publishes
  users ||--o{ organizations : owns
  users ||--o{ audit_logs : generates

  domains ||--o{ lessons : contains
  domains ||--o{ practice_questions : contains
  domains ||--o{ coding_labs : contains
  domains ||--o{ projects : categorizes

  organizations ||--o{ assets : registers
  organizations ||--o{ programs : launches
  programs ||--o{ reports : receives
  reports ||--o{ rewards : issues
  projects ||--o{ project_tasks : tracks
```

**Normalization Rule:** Add/standardize a canonical `domain_slug` (`cybersecurity | devops | ai-ml | software-development | fullstack`) across `domains`, `challenges`, `programs`, `projects`, `roadmap_configs`, `skill_assessments`, `workspace_tasks`, `workspace_notes`, and `workspace_bookmarks` so every query filters directly on one canonical identifier.

---

## 5. Authentication, Authorisation & Security Boundaries

```mermaid
sequenceDiagram
  participant U as User Browser
  participant API as Auth API (/api/auth/*)
  participant Mail as Mailer (Resend / SMTP)
  participant DB as PostgreSQL / Users

  U->>API: POST /api/auth/otp/send (email, password, mode)
  API->>DB: Verify password (login) or email uniqueness (signup)
  API->>DB: Store SHA-256(OTP) with 5m expiry
  API->>Mail: Send 6-digit OTP
  U->>API: POST /api/auth/otp/verify (email, code)
  API->>DB: Validate hash, expiry & attempts < 5
  API-->>U: Set HttpOnly, SameSite=Lax, Secure (prod) Session Cookie
```

- **Session Signing:** Unify on `AUTH_SECRET` (remove hardcoded fallback in production; fail fast if unset when `NODE_ENV=production`) and enforce token TTL (`MAX_SESSION_AGE_MS = 7d`) inside `verifyToken()`.
- **RBAC Matrix:**
  - `student` / `researcher`: Access learning, labs, projects, workspace, and public/qualified bounty programs.
  - `company`: Manage **only their own** organizations, assets, programs, report triage, and hire requests (`org.owner_user_id === user.id` enforced on every mutation, including `verify_asset`).
  - `admin`: Platform-wide governance, user vetting (`vet_user`), audit logs, and CMS management.
- **Data Access Boundary:** No API endpoint accepts arbitrary `userId` from request bodies; actor identity always comes from `getSessionUser()`.

---

## 6. Domain-Specific Modules vs Shared Services

| Domain (`domain_slug`) | Exclusive Modules & Content |
|---|---|
| `cybersecurity` | Security Labs, Bug Bounty Programs (`/programs`), Scope Checker, SOC Triage (`/soc`), CTF Challenges, Security Tools |
| `devops` | Cloud & Kubernetes Labs, CI/CD Pipelines, Terraform/Ansible Scenarios, SLO Monitoring Challenges |
| `ai-ml` | ML/DL Evaluation, NLP & CV Labs, LLM/RAG Guardrails, MLOps Challenges |
| `software-development` | DSA, OOP, Concurrency/Heap Profiling, DBMS & System Design Labs |
| `fullstack` | Frontend/Backend APIs, Auth & Idempotency, Database Transactions, Deployment Labs |

**Shared Platform Services (Domain-Agnostic Core):**
- **Auth & Identity Service** (`src/lib/auth.ts`, `src/lib/mailer.ts`)
- **Unified Scoring & Leaderboard Engine** (`recalculateLeaderboard`)
- **Personal Workspace Service** (`workspaceDb.ts`, filtered by active `domain_slug`)
- **Audit Logging Service** (`logAudit`)

---

## 7. AI Architecture (`AegisAI`)

- **Context-Aware AI Gateway (`src/app/api/ai-assistant/route.ts`):**
  - Accepts `{ question, activeDomain }` from `AegisAiWidget.tsx`.
  - Injects **only** the user's current `activeDomain`, role, rank, and roadmap progress into the prompt context (preventing cross-domain leakage).
  - **Provider Strategy:** Primary LLM provider via server-side `OPENAI_API_KEY` (optional) with automatic fallback to the deterministic `buildTrainedResponse` knowledge engine when no API key is configured.

---

## 8. Admin Architecture

- Strictly isolated under `/admin` and `/api/admin` (`user.role === "admin"`).
- **Capabilities:**
  1. **Governance & Vetting:** Promote/vet users (`trust_level`, `identity_verified`, `nda_signed`).
  2. **Observability:** Live runtime telemetry, database health, and filterable/exportable `audit_logs`.
  3. **Content Management (Planned Phase):** CRUD endpoints for domains, lessons, labs, quizzes, and datasets without touching normal user routes.

---

## 9. Phased Implementation Plan (Preserving Working Features)

1. **Phase A — Security & Config Hardening (Non-Breaking):**
   - Align `AUTH_SECRET` across `auth.ts` & `render.yaml`, enforce token expiration + `Secure` cookie in production, fix `verify_asset` ownership IDOR in `company/route.ts`, and include `primary_domain` in `PATCH /api/auth/me`.
2. **Phase B — Canonical Domain Slug Unification:**
   - Standardize all tables and routes onto the 5 canonical slugs (`cybersecurity`, `devops`, `ai-ml`, `software-development`, `fullstack`) with backward-compatible URL redirects for legacy track slugs.
3. **Phase C — PostgreSQL / Supabase Runtime Migration:**
   - Introduce an async query adapter (`src/lib/dal.ts`) backed by `pg` Pool (`DATABASE_URL`) for production on Render while keeping SQLite available for zero-config local dev.
4. **Phase D — Automated Tests & Admin CMS:**
   - Add integration tests for auth, RBAC, scope-checking, scoring, and domain isolation, plus Admin CMS CRUD endpoints.
