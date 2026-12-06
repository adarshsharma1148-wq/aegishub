import type { DatabaseSync } from "node:sqlite";

export type LearnPathSlug =
  | "cybersecurity"
  | "devops"
  | "ai-ml"
  | "software-development"
  | "fullstack";

export interface LearnModule {
  id: string;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  durationMin: number;
  goal: string;
  concepts: string[];
  practiceExercise: string;
  safePracticeNote: string;
}

export interface LearnCategory {
  slug: string;
  title: string;
  pathSlug: LearnPathSlug;
  level: "beginner" | "intermediate" | "advanced";
  summary: string;
  prerequisites: string[];
  learningGoals: string[];
  modules: LearnModule[];
  handsOnLabs: Array<{ title: string; task: string; safety: string }>;
  projects: Array<{ title: string; outcome: string }>;
  checkpoints: string[];
}

export interface LearnPathSpec {
  slug: LearnPathSlug;
  title: string;
  shortTitle: string;
  description: string;
  accentClass: string;
  categories: string[];
}

export const LEARN_PATHS: LearnPathSpec[] = [
  {
    slug: "cybersecurity",
    title: "Cybersecurity",
    shortTitle: "Cybersecurity",
    description: "Foundations, offensive testing, defensive SOC/SIEM, cloud security, and governance.",
    accentClass: "text-emerald-300 border-emerald-500/35",
    categories: [
      "Computer Fundamentals",
      "Networking",
      "Linux & Windows",
      "Python, C & Bash",
      "Network Security",
      "Web Application Security",
      "OWASP Top 10",
      "Ethical Hacking",
      "Penetration Testing",
      "Cryptography",
      "Digital Forensics",
      "Malware Analysis",
      "SOC Operations",
      "SIEM",
      "Incident Response",
      "Cloud Security",
      "Governance & Compliance",
    ],
  },
  {
    slug: "devops",
    title: "DevOps",
    shortTitle: "DevOps",
    description: "Linux, containers, Kubernetes, CI/CD automation, IaC, cloud platforms, and observability.",
    accentClass: "text-cyan-300 border-cyan-500/35",
    categories: [
      "Linux Administration",
      "Networking",
      "Git & GitHub",
      "Python, Bash & Go",
      "Docker",
      "Kubernetes",
      "CI/CD",
      "Jenkins",
      "GitHub Actions",
      "Terraform",
      "Ansible",
      "AWS / Azure / GCP",
      "Infrastructure as Code",
      "Monitoring & Logging",
      "Cloud Security",
      "Microservices & Distributed Systems",
    ],
  },
  {
    slug: "ai-ml",
    title: "AI & Machine Learning",
    shortTitle: "AI & ML",
    description: "Math, Python data stack, classical ML, deep learning, transformers, RAG, agents, and MLOps.",
    accentClass: "text-purple-300 border-purple-500/35",
    categories: [
      "Python",
      "Mathematics & Statistics",
      "Linear Algebra & Calculus",
      "NumPy, Pandas & Matplotlib",
      "Machine Learning",
      "Deep Learning & Neural Networks",
      "NLP & Computer Vision",
      "Transformers & Generative AI",
      "Large Language Models",
      "Prompt Engineering",
      "RAG & AI Agents",
      "Vector Databases",
      "MLOps",
    ],
  },
  {
    slug: "software-development",
    title: "Software Engineering",
    shortTitle: "Software Eng",
    description: "Core languages, DSA, OOP, databases, testing, design patterns, system design, and secure coding.",
    accentClass: "text-indigo-300 border-indigo-500/35",
    categories: [
      "C & C++",
      "Java",
      "Python",
      "JavaScript",
      "Data Structures & Algorithms",
      "Object-Oriented Programming",
      "Problem Solving",
      "Database Management & SQL",
      "Git & GitHub",
      "SDLC & Software Testing",
      "Design Patterns & SOLID",
      "REST APIs",
      "System Design & Architecture",
      "Secure Coding",
    ],
  },
  {
    slug: "fullstack",
    title: "Full-Stack Development",
    shortTitle: "Full-Stack",
    description: "Modern frontend, backend frameworks, APIs/auth, relational & NoSQL databases, cloud deploy, and AppSec.",
    accentClass: "text-teal-300 border-teal-500/35",
    categories: [
      "Frontend: HTML, CSS, JavaScript, TypeScript",
      "Frontend: React, Next.js, Tailwind, UI/UX, Figma",
      "Backend: Node.js, Express, FastAPI, Django",
      "Backend: REST APIs, GraphQL, Auth & AuthZ",
      "Database: PostgreSQL, MySQL, MongoDB, Redis",
      "Deploy: Git, Testing, Docker, CI/CD, Vercel, Render, AWS",
      "Web Application Security",
    ],
  },
];

export function slugifyCategory(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveLearnPath(domainParam: string): LearnPathSlug {
  const map: Record<string, LearnPathSlug> = {
    cybersecurity: "cybersecurity",
    cybersec: "cybersecurity",
    "systems-networking": "cybersecurity",
    devops: "devops",
    "cloud-devops": "devops",
    "ai-ml": "ai-ml",
    aiml: "ai-ml",
    "ai-machine-learning": "ai-ml",
    "software-development": "software-development",
    software: "software-development",
    "programming-fundamentals": "software-development",
    "data-structures-algorithms": "software-development",
    fullstack: "fullstack",
    "web-development": "fullstack",
    "databases-sql": "fullstack",
  };
  return map[domainParam] || "cybersecurity";
}

function buildLinuxModules(isSecurityFocus: boolean): LearnModule[] {
  return [
    {
      id: "linux-setup",
      title: "1. Safe Practice Setup, Shell & Navigation",
      level: "beginner",
      durationMin: 25,
      goal: "Set up an isolated local Linux VM/container and master pwd, ls, cd, find, and man pages.",
      concepts: [
        "Always practice inside a disposable VM (VirtualBox/UTM) or isolated Docker container (`docker run --rm -it ubuntu:24.04 bash`) rather than your host OS.",
        "Filesystem hierarchy: `/etc` (configs), `/var/log` (logs), `/home`, `/tmp`, `/usr/bin`.",
        "Navigation & inspection: `pwd`, `ls -la`, `cd`, `find /var/log -name '*.log'`, `grep -rn`, `less`.",
      ],
      practiceExercise: "Create a sandbox folder `~/lab-linux`, create nested dirs `logs/archive`, and locate files modified in the last 24h using `find`.",
      safePracticeNote: "Practice only inside a disposable VM or non-privileged user directory; never run destructive `rm -rf` commands as root.",
    },
    {
      id: "linux-perms",
      title: "2. Files, Permissions, Users & Groups",
      level: "beginner",
      durationMin: 30,
      goal: "Control access using chmod, chown, umask, /etc/passwd, /etc/group, and sudoers.",
      concepts: [
        "Permission bits: read (4), write (2), execute (1) for owner, group, others (`chmod 750 script.sh`).",
        "Ownership & privilege: `chown user:group file`, `id`, `groups`, `useradd -m`, `usermod -aG sudo`.",
        "Least privilege: avoid `chmod 777`; inspect SUID binaries with `find / -perm -4000 2>/dev/null`.",
      ],
      practiceExercise: "Create a shared directory where `devgroup` members can read/execute scripts, but others have zero access (`chmod 750`).",
      safePracticeNote: "Test `useradd` and `sudo` changes inside your practice VM so host user accounts remain untouched.",
    },
    {
      id: "linux-proc-pkg",
      title: "3. Processes, Packages, Services (systemd) & Storage",
      level: "intermediate",
      durationMin: 35,
      goal: "Manage running processes, apt/dnf packages, systemd daemons, and disk mounts.",
      concepts: [
        "Processes: `ps aux`, `top`/`htop`, `pgrep`, `kill -15 <pid>` (graceful) vs `kill -9`.",
        "Packages: `apt update && apt upgrade`, `apt-cache policy`, verifying checksums.",
        "Services & storage: `systemctl status|start|enable nginx`, `journalctl -u nginx -n 50`, `df -h`, `du -sh *`, `lsblk`.",
      ],
      practiceExercise: "Inspect a failing service with `systemctl status` and read its last 30 log lines using `journalctl -xeu`.",
      safePracticeNote: "Use local non-production VMs when restarting services or testing disk commands.",
    },
    {
      id: "linux-net-bash",
      title: "4. Networking, Logs, Bash Scripting & Troubleshooting",
      level: "intermediate",
      durationMin: 35,
      goal: "Diagnose sockets/DNS, parse `/var/log`, and write safe Bash automation scripts.",
      concepts: [
        "Networking: `ip addr`, `ss -tulnp` (listening ports), `dig`, `curl -I`, `tcpdump` (authorized local interface only).",
        "Logs: `/var/log/auth.log` (SSH attempts), `/var/log/syslog`, `tail -f`, `awk` & `grep`.",
        "Bash scripting: `#!/usr/bin/env bash`, `set -euo pipefail`, variables, loops, exit codes.",
      ],
      practiceExercise: "Write a Bash script using `set -euo pipefail` that counts failed SSH logins in a sample `auth.log` file.",
      safePracticeNote: "Run packet captures and log parsers only on local lab traffic and sanitized sample logs.",
    },
    {
      id: "linux-ssh-hardening",
      title: isSecurityFocus
        ? "5. SSH Hardening, Firewall (UFW) & Security Auditing"
        : "5. SSH Key Auth, Firewall Hardening & Production Troubleshooting",
      level: "advanced",
      durationMin: 35,
      goal: "Harden SSH, configure UFW/nftables, audit open ports, and troubleshoot boot/service failures.",
      concepts: [
        "SSH hardening: `ssh-keygen -t ed25519`, disable root login (`PermitRootLogin no`) and password auth (`PasswordAuthentication no`).",
        "Firewall & fail2ban: `ufw default deny incoming`, `ufw allow 22/tcp`, `ufw enable`.",
        "Troubleshooting checklist: check disk (`df -h`), memory (`free -m`), ports (`ss -tulnp`), and logs (`journalctl -p err`).",
      ],
      practiceExercise: "Generate an Ed25519 SSH keypair, configure `~/.ssh/authorized_keys` (`chmod 600`), and verify UFW status in your lab VM.",
      safePracticeNote: "Keep an active console session open when testing firewall/SSH rules in a VM so you do not lock yourself out.",
    },
  ];
}

const SPECIALIZED_CURRICULA: Record<
  string,
  {
    level: "beginner" | "intermediate" | "advanced";
    summary: string;
    prerequisites: string[];
    learningGoals: string[];
    modules?: LearnModule[];
    handsOnLabs: Array<{ title: string; task: string; safety: string }>;
    projects: Array<{ title: string; outcome: string }>;
    checkpoints: string[];
  }
> = {
  "linux-and-windows": {
    level: "beginner",
    summary: "Master Linux & Windows administration, permissions, services, logs, PowerShell/Bash, and endpoint hardening.",
    prerequisites: ["Computer Fundamentals"],
    learningGoals: [
      "Navigate Linux and Windows filesystems, processes, and services confidently",
      "Enforce least-privilege permissions, SSH/RDP hardening, and firewall rules",
      "Triage auth and system logs using Bash and PowerShell",
    ],
    modules: buildLinuxModules(true),
    handsOnLabs: [
      { title: "Linux Permission & SUID Audit", task: "Inspect directory permissions and locate SUID binaries in an isolated container.", safety: "Run inside a local Docker container or VM only." },
      { title: "Auth Log Failed-Login Analyzer", task: "Parse sample `auth.log` / Windows Event 4625 entries to spot brute-force bursts.", safety: "Use sanitized sample logs only." },
    ],
    projects: [
      { title: "Automated Linux Hardening Script", outcome: "Idempotent Bash script configuring UFW, SSH key-only auth, and auditd rules." },
      { title: "Windows & Linux Health Triage CLI", outcome: "Collect CPU, disk, open ports, and top failing services into a JSON report." },
    ],
    checkpoints: [
      "Explain why `chmod 777` is dangerous and how `750` / `640` work.",
      "Demonstrate checking open listening ports with `ss -tulnp`.",
      "Configure SSH key-based authentication and disable root password login in a lab VM.",
    ],
  },
  "linux-administration": {
    level: "beginner",
    summary: "Complete production Linux operations: shell, permissions, systemd, storage, networking, Bash, SSH, and hardening.",
    prerequisites: ["None — start here for DevOps"],
    learningGoals: [
      "Administer Linux servers, packages, systemd services, and storage",
      "Write reliable Bash automation scripts with strict error handling",
      "Harden SSH/UFW and troubleshoot production incidents via logs",
    ],
    modules: buildLinuxModules(false),
    handsOnLabs: [
      { title: "Systemd Service & Journalctl Lab", task: "Create a custom systemd unit file, enable it, and inspect stdout/stderr via `journalctl`.", safety: "Test inside a local Linux VM or container." },
      { title: "Disk & Port Troubleshooting Drill", task: "Diagnose a full `/tmp` mount and a port conflict using `df -h`, `du`, and `ss -tulnp`.", safety: "Practice on local sandboxed files." },
    ],
    projects: [
      { title: "Zero-Downtime Backup & Log Rotator", outcome: "Bash + cron/systemd timer automating compressed backups with retention." },
      { title: "Server Bootstrapper", outcome: "Provision user accounts, UFW rules, Docker, and SSH keys on a fresh Ubuntu VM." },
    ],
    checkpoints: [
      "Write a Bash script with `set -euo pipefail`.",
      "Trace a service failure using `systemctl status` and `journalctl`.",
      "Verify SSH Ed25519 key login and firewall defaults.",
    ],
  },
  "owasp-top-10": {
    level: "intermediate",
    summary: "Understand, exploit safely in sandboxes, and remediate Broken Access Control, Injection, XSS, SSRF, and Auth flaws.",
    prerequisites: ["Networking", "Web Application Security"],
    learningGoals: [
      "Spot Broken Object Level Authorization (IDOR/BOLA) and enforce ownership checks",
      "Prevent SQLi, XSS, CSRF, and SSRF at the framework and database layer",
    ],
    handsOnLabs: [
      { title: "PayVault BOLA / IDOR Lab", task: "Audit `/api/v1/receipts/:id` and enforce `WHERE id = ? AND owner_id = ?`.", safety: "Authorized sandbox only (/labs/appsec-idor-vault)." },
      { title: "Cloud SSRF Metadata Lab", task: "Block link-local `169.254.169.254` and enforce IMDSv2.", safety: "Isolated no-egress lab (/labs/pentest-ssrf-metadata)." },
    ],
    projects: [
      { title: "OWASP Header & Cookie Auditor", outcome: "CLI verifying CSP, HSTS, X-Frame-Options, and HttpOnly/SameSite flags." },
    ],
    checkpoints: [
      "Explain how parameterized queries stop SQL injection.",
      "Demonstrate output encoding vs `innerHTML` for XSS defense.",
    ],
  },
  docker: {
    level: "beginner",
    summary: "Containerize apps cleanly using Dockerfiles, multi-stage builds, networks, volumes, and non-root users.",
    prerequisites: ["Linux Administration"],
    learningGoals: [
      "Write slim multi-stage Dockerfiles with `.dockerignore`",
      "Run containers as non-root users with zero baked-in secrets",
    ],
    handsOnLabs: [
      { title: "Multi-Stage Image Shrink Lab", task: "Reduce a 1.2GB Node/Python image to <150MB using multi-stage builds.", safety: "Local Docker daemon only (/labs/devops-cicd-pipeline)." },
    ],
    projects: [
      { title: "Compose Stack with Healthchecks", outcome: "Docker Compose setup for App + Postgres + Redis with `/healthz` probes." },
    ],
    checkpoints: [
      "Explain image layers and build cache invalidation.",
      "Verify a container runs as a non-root UID.",
    ],
  },
  kubernetes: {
    level: "intermediate",
    summary: "Orchestrate workloads with Pods, Deployments, Services, Ingress, ConfigMaps, Secrets, and RBAC.",
    prerequisites: ["Docker", "Networking"],
    learningGoals: [
      "Deploy resilient workloads with liveness/readiness probes and resource limits",
      "Audit ClusterRoleBindings to prevent secret over-exposure",
    ],
    handsOnLabs: [
      { title: "K8s RBAC & Drift Audit", task: "Replace wildcard `*` secret permissions with namespace-scoped least privilege.", safety: "Use local `kind` or `minikube` (/labs/devops-k8s-iam-drift)." },
    ],
    projects: [
      { title: "Zero-Downtime Rolling Deployment", outcome: "Manifests with PodDisruptionBudget, HPA, and NetworkPolicy." },
    ],
    checkpoints: [
      "Debug a `CrashLoopBackOff` pod using `kubectl describe` and `kubectl logs`.",
      "Enforce least-privilege RBAC on ServiceAccounts.",
    ],
  },
  "rag-and-ai-agents": {
    level: "advanced",
    summary: "Build Retrieval-Augmented Generation pipelines, tool-calling agents, and prompt-injection guardrails.",
    prerequisites: ["Python", "Large Language Models", "Vector Databases"],
    learningGoals: [
      "Chunk, embed, and retrieve grounded context with source citations",
      "Isolate untrusted retrieved text to defend against indirect prompt injection",
    ],
    handsOnLabs: [
      { title: "RAG Indirect Injection Defense", task: "Wrap retrieved chunks in explicit data delimiters and filter PII outputs.", safety: "Synthetic prompts only (/labs/aiml-rag-prompt-injection)." },
    ],
    projects: [
      { title: "Cited Technical Docs Assistant", outcome: "RAG app returning grounded answers with exact file/line citations." },
    ],
    checkpoints: [
      "Evaluate retrieval recall@k and faithfulness.",
      "Demonstrate delimiter isolation against untrusted documents.",
    ],
  },
};

function buildGeneratedCategory(pathSlug: LearnPathSlug, title: string, index: number): LearnCategory {
  const slug = slugifyCategory(title);
  const spec = SPECIALIZED_CURRICULA[slug];
  const inferredLevel: "beginner" | "intermediate" | "advanced" =
    spec?.level || (index < 4 ? "beginner" : index < 10 ? "intermediate" : "advanced");

  const defaultPrereqs =
    index === 0
      ? ["None — ideal starting point"]
      : [LEARN_PATHS.find((p) => p.slug === pathSlug)?.categories[Math.max(0, index - 1)] || "Core Fundamentals"];

  const defaultModules: LearnModule[] = spec?.modules || [
    {
      id: `${slug}-m1`,
      title: `1. ${title}: Setup, Core Mental Model & Safe Practice`,
      level: "beginner",
      durationMin: 25,
      goal: `Set up a clean local environment and master the core vocabulary and principles of ${title}.`,
      concepts: [
        `Why ${title} matters in production ${pathSlug.replace("-", " ")} systems.`,
        `Setting up a repeatable local sandbox (isolated folder, venv/container, version control).`,
        `Key primitives, workflows, and common pitfalls beginners hit in ${title}.`,
      ],
      practiceExercise: `Set up a minimal working example for ${title} locally, run it, and verify expected output with a smoke check.`,
      safePracticeNote: `Always test ${title} configurations in a local sandbox or staging branch before touching production.`,
    },
    {
      id: `${slug}-m2`,
      title: `2. ${title}: Hands-On Implementation & Patterns`,
      level: "intermediate",
      durationMin: 35,
      goal: `Apply standard industry patterns, tooling, and debugging techniques in ${title}.`,
      concepts: [
        `Structured workflows and reusable patterns for ${title}.`,
        `Observability, logging, and error handling when things fail.`,
        `Integrating ${title} cleanly with adjacent tools in the ${pathSlug} stack.`,
      ],
      practiceExercise: `Build a small multi-step workflow or module using ${title}, intentionally break one assumption, and diagnose it.`,
      safePracticeNote: `Use synthetic test data and never commit credentials or API keys to Git.`,
    },
    {
      id: `${slug}-m3`,
      title: `3. ${title}: Hardening, Performance & Production Readiness`,
      level: "advanced",
      durationMin: 35,
      goal: `Optimize reliability, security boundaries, and maintainability for ${title} in production.`,
      concepts: [
        `Security & least-privilege boundaries for ${title}.`,
        `Performance profiling, bottleneck identification, and automated verification.`,
        `Review checklist before shipping ${title} changes.`,
      ],
      practiceExercise: `Audit your ${title} implementation against a production checklist (validation, error paths, tests, and docs).`,
      safePracticeNote: `Perform load or security checks only against your own local/authorized test environment.`,
    },
  ];

  return {
    slug,
    title,
    pathSlug,
    level: inferredLevel,
    summary:
      spec?.summary ||
      `Structured Beginner-to-Advanced roadmap for ${title} in ${LEARN_PATHS.find((p) => p.slug === pathSlug)?.title}.`,
    prerequisites: spec?.prerequisites || defaultPrereqs,
    learningGoals: spec?.learningGoals || [
      `Understand the core fundamentals and architecture of ${title}`,
      `Complete hands-on exercises and build a portfolio-ready ${title} project`,
      `Apply safety, testing, and production best practices`,
    ],
    modules: defaultModules,
    handsOnLabs: spec?.handsOnLabs || [
      {
        title: `${title} Guided Sandbox Drill`,
        task: `Reproduce a realistic ${title} scenario, diagnose the issue, and verify the fix.`,
        safety: "Run locally in an isolated sandbox with synthetic data.",
      },
    ],
    projects: spec?.projects || [
      {
        title: `${title} Mini Capstone`,
        outcome: `A documented GitHub repository demonstrating ${title} best practices with automated checks.`,
      },
    ],
    checkpoints: spec?.checkpoints || [
      `Explain the core trade-offs and common failure modes in ${title}.`,
      `Complete all ${defaultModules.length} modules and verify your hands-on exercise.`,
    ],
  };
}

export const ALL_LEARN_CATEGORIES: LearnCategory[] = LEARN_PATHS.flatMap((path) =>
  path.categories.map((catTitle, idx) => buildGeneratedCategory(path.slug, catTitle, idx))
);

export function getCategoriesForPath(pathSlug: LearnPathSlug): LearnCategory[] {
  return ALL_LEARN_CATEGORIES.filter((c) => c.pathSlug === pathSlug);
}

export function getCategoryBySlug(pathSlug: LearnPathSlug, categorySlug: string): LearnCategory | undefined {
  return ALL_LEARN_CATEGORIES.find((c) => c.pathSlug === pathSlug && c.slug === categorySlug);
}

export function ensureLearnTables(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS learn_category_visits (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      path_slug TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      first_visited_at TEXT NOT NULL DEFAULT (datetime('now')),
      last_visited_at TEXT NOT NULL DEFAULT (datetime('now')),
      visit_count INTEGER NOT NULL DEFAULT 1,
      last_module_id TEXT NOT NULL DEFAULT '',
      PRIMARY KEY (user_id, path_slug, category_slug)
    );

    CREATE TABLE IF NOT EXISTS learn_module_completions (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      path_slug TEXT NOT NULL,
      category_slug TEXT NOT NULL,
      module_id TEXT NOT NULL,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, path_slug, category_slug, module_id)
    );
  `);
}
