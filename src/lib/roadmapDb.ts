import { DatabaseSync } from "node:sqlite";
import { CareerDomainSlug } from "./domainWorkspaces";

export interface RoadmapMilestone {
  id: string;
  title: string;
  tier: "beginner" | "intermediate" | "advanced";
  estimatedHours: number;
  prerequisites: string[];
  description: string;
  skills: string[];
  resourceTitle: string;
  resourceUrl: string;
  practiceHref: string;
}

export interface SkillSpec {
  id: string;
  name: string;
  dependsOn: string[];
  quiz: Array<{
    prompt: string;
    options: string[];
    answer: string;
  }>;
}

export const DOMAIN_ROADMAPS: Record<CareerDomainSlug, RoadmapMilestone[]> = {
  cybersecurity: [
    { id: "sec-1", title: "Networking, TCP/IP & Linux CLI", tier: "beginner", estimatedHours: 10, prerequisites: [], description: "Master OSI layers, DNS, ports, and Linux file/process permissions.", skills: ["Networking", "Linux"], resourceTitle: "Linux & TCP Fundamentals", resourceUrl: "https://linuxjourney.com/", practiceHref: "/tracks/systems-networking" },
    { id: "sec-2", title: "OWASP Top 10 & Web App Security", tier: "beginner", estimatedHours: 12, prerequisites: ["sec-1"], description: "Identify and fix IDOR/BOLA, XSS, CSRF, and SQL injection.", skills: ["Web Security", "OWASP"], resourceTitle: "OWASP Top 10 Guide", resourceUrl: "https://owasp.org/www-project-top-ten/", practiceHref: "/tracks/cybersecurity" },
    { id: "sec-3", title: "Authorized Recon & Scope Enforcement", tier: "intermediate", estimatedHours: 10, prerequisites: ["sec-2"], description: "Verify asset ownership, respect safe harbor, and run Nmap/Burp responsibly.", skills: ["Pentesting", "Scope Check"], resourceTitle: "NIST SP 800-115", resourceUrl: "https://csrc.nist.gov/publications/detail/sp/800-115/final", practiceHref: "/programs" },
    { id: "sec-4", title: "SIEM & Wazuh SOC Alert Triage", tier: "intermediate", estimatedHours: 14, prerequisites: ["sec-1", "sec-2"], description: "Analyze Windows/Linux telemetry and map intrusions to MITRE ATT&CK.", skills: ["SOC Operations", "SIEM"], resourceTitle: "MITRE ATT&CK Matrix", resourceUrl: "https://attack.mitre.org/", practiceHref: "/soc" },
    { id: "sec-5", title: "Cloud SSRF & OAuth2 Exploitation", tier: "advanced", estimatedHours: 16, prerequisites: ["sec-3"], description: "Audit metadata services, token validation, and IAM boundaries.", skills: ["Cloud Security", "AppSec"], resourceTitle: "OWASP API Security", resourceUrl: "https://owasp.org/API-Security/", practiceHref: "/labs/pentest-ssrf-metadata" },
    { id: "sec-6", title: "Incident Response & Responsible Disclosure", tier: "advanced", estimatedHours: 12, prerequisites: ["sec-4", "sec-5"], description: "Write executive PoC reports, remediate findings, and lead incident containment.", skills: ["Incident Response", "Reporting"], resourceTitle: "CISA Incident Guide", resourceUrl: "https://www.cisa.gov/", practiceHref: "/programs/1" },
  ],
  devops: [
    { id: "ops-1", title: "Linux Admin, Bash & Git Workflows", tier: "beginner", estimatedHours: 10, prerequisites: [], description: "Automate system tasks with Bash/Python and manage Git branching.", skills: ["Linux", "Git"], resourceTitle: "Pro Git Book", resourceUrl: "https://git-scm.com/book/en/v2", practiceHref: "/tracks/cloud-devops" },
    { id: "ops-2", title: "Docker Containers & Multi-Stage Builds", tier: "beginner", estimatedHours: 12, prerequisites: ["ops-1"], description: "Package apps into slim, reproducible containers with zero baked secrets.", skills: ["Docker", "Containers"], resourceTitle: "Docker Best Practices", resourceUrl: "https://docs.docker.com/build/building/best-practices/", practiceHref: "/labs/devops-cicd-pipeline" },
    { id: "ops-3", title: "CI/CD Pipelines (GitHub Actions & Jenkins)", tier: "intermediate", estimatedHours: 14, prerequisites: ["ops-2"], description: "Automate linting, smoke tests, and container builds on every commit.", skills: ["CI/CD", "GitHub Actions"], resourceTitle: "GitHub Actions Docs", resourceUrl: "https://docs.github.com/actions", practiceHref: "/tracks/cloud-devops" },
    { id: "ops-4", title: "Kubernetes Orchestration & RBAC", tier: "intermediate", estimatedHours: 18, prerequisites: ["ops-2"], description: "Deploy pods, services, ingress, and least-privilege ClusterRoles.", skills: ["Kubernetes", "RBAC"], resourceTitle: "Kubernetes Basics", resourceUrl: "https://kubernetes.io/docs/tutorials/kubernetes-basics/", practiceHref: "/labs/devops-k8s-iam-drift" },
    { id: "ops-5", title: "Infrastructure as Code (Terraform & Ansible)", tier: "advanced", estimatedHours: 16, prerequisites: ["ops-3", "ops-4"], description: "Provision AWS/GCP/Azure resources declaratively and prevent drift.", skills: ["Terraform", "Cloud IAM"], resourceTitle: "Terraform Tutorials", resourceUrl: "https://developer.hashicorp.com/terraform/tutorials", practiceHref: "/labs/devops-k8s-iam-drift" },
    { id: "ops-6", title: "Observability, Rotating Logs & SRE", tier: "advanced", estimatedHours: 14, prerequisites: ["ops-4", "ops-5"], description: "Monitor SLOs, configure /healthz probes, and ship rotating logs.", skills: ["Monitoring", "SRE"], resourceTitle: "Google SRE Book", resourceUrl: "https://sre.google/sre-book/table-of-contents/", practiceHref: "/admin" },
  ],
  "ai-ml": [
    { id: "ai-1", title: "Python, NumPy, Pandas & Data Cleaning", tier: "beginner", estimatedHours: 12, prerequisites: [], description: "Manipulate dataframes, handle missing values, and vectorize math.", skills: ["Python", "Data Cleaning"], resourceTitle: "Pandas User Guide", resourceUrl: "https://pandas.pydata.org/docs/user_guide/", practiceHref: "/tracks/ai-machine-learning" },
    { id: "ai-2", title: "Supervised Learning & Zero-Leakage Splits", tier: "beginner", estimatedHours: 14, prerequisites: ["ai-1"], description: "Train classifiers/regressors inside sklearn Pipelines without leakage.", skills: ["Scikit-learn", "Evaluation"], resourceTitle: "Scikit-learn Pipelines", resourceUrl: "https://scikit-learn.org/stable/modules/compose.html", practiceHref: "/labs/aiml-eval-drift" },
    { id: "ai-3", title: "Neural Networks & PyTorch Foundations", tier: "intermediate", estimatedHours: 18, prerequisites: ["ai-2"], description: "Build tensors, autograd loops, and deep architectures in PyTorch.", skills: ["PyTorch", "Deep Learning"], resourceTitle: "PyTorch Tutorials", resourceUrl: "https://pytorch.org/tutorials/", practiceHref: "/tracks/ai-machine-learning" },
    { id: "ai-4", title: "NLP, Transformers & Hugging Face", tier: "intermediate", estimatedHours: 16, prerequisites: ["ai-3"], description: "Fine-tune transformer models and evaluate Precision/Recall/F1.", skills: ["NLP", "Transformers"], resourceTitle: "Hugging Face Course", resourceUrl: "https://huggingface.co/learn", practiceHref: "/tracks/ai-machine-learning" },
    { id: "ai-5", title: "RAG Pipelines, Vector DBs & Guardrails", tier: "advanced", estimatedHours: 16, prerequisites: ["ai-4"], description: "Index embeddings and defend LLMs against indirect prompt injection.", skills: ["RAG", "AI Safety"], resourceTitle: "OWASP LLM Top 10", resourceUrl: "https://owasp.org/www-project-top-10-for-large-language-model-applications/", practiceHref: "/labs/aiml-rag-prompt-injection" },
    { id: "ai-6", title: "MLOps, Drift Monitoring & Deployment", tier: "advanced", estimatedHours: 14, prerequisites: ["ai-5"], description: "Track experiments with MLflow and monitor production feature drift.", skills: ["MLOps", "Deployment"], resourceTitle: "MLflow Docs", resourceUrl: "https://mlflow.org/docs/latest/", practiceHref: "/programs" },
  ],
  "software-development": [
    { id: "swe-1", title: "Clean Functions, OOP & Git Mastery", tier: "beginner", estimatedHours: 10, prerequisites: [], description: "Write modular, testable code using SOLID principles and clean Git history.", skills: ["OOP", "Clean Code"], resourceTitle: "Refactoring Guru", resourceUrl: "https://refactoring.guru/design-patterns", practiceHref: "/tracks/programming-fundamentals" },
    { id: "swe-2", title: "Data Structures & Big-O Complexity", tier: "beginner", estimatedHours: 16, prerequisites: ["swe-1"], description: "Master HashMaps, Trees, Graphs, BFS/DFS, and complexity analysis.", skills: ["DSA", "Algorithms"], resourceTitle: "Visualgo", resourceUrl: "https://visualgo.net/", practiceHref: "/tracks/data-structures-algorithms" },
    { id: "swe-3", title: "Relational Databases, SQL & Transactions", tier: "intermediate", estimatedHours: 12, prerequisites: ["swe-1"], description: "Design 3NF schemas, write JOINs, and enforce ACID transactions.", skills: ["SQL", "Databases"], resourceTitle: "Use The Index, Luke", resourceUrl: "https://use-the-index-luke.com/", practiceHref: "/tracks/databases-sql" },
    { id: "swe-4", title: "Concurrency, Locks & Memory Profiling", tier: "intermediate", estimatedHours: 16, prerequisites: ["swe-2"], description: "Eliminate AB-BA deadlocks and EventEmitter heap memory leaks.", skills: ["Concurrency", "Debugging"], resourceTitle: "Systems Debugging Guide", resourceUrl: "https://nodejs.org/en/learn/diagnostics/memory", practiceHref: "/labs/software-lru-concurrency" },
    { id: "swe-5", title: "REST APIs, Automated Testing & CI", tier: "advanced", estimatedHours: 14, prerequisites: ["swe-3"], description: "Build well-tested REST services with unit and integration suites.", skills: ["Testing", "REST APIs"], resourceTitle: "Martin Fowler Testing", resourceUrl: "https://martinfowler.com/testing/", practiceHref: "/labs/software-memory-leak" },
    { id: "swe-6", title: "Scalable System Design & Architecture", tier: "advanced", estimatedHours: 18, prerequisites: ["swe-4", "swe-5"], description: "Design caches, queues, rate limiters, and resilient microservices.", skills: ["System Design", "Architecture"], resourceTitle: "System Design Primer", resourceUrl: "https://github.com/donnemartin/system-design-primer", practiceHref: "/programs" },
  ],
  fullstack: [
    { id: "fs-1", title: "Semantic HTML, Responsive CSS & TypeScript", tier: "beginner", estimatedHours: 12, prerequisites: [], description: "Build accessible, responsive UIs with TypeScript and Tailwind CSS.", skills: ["TypeScript", "Tailwind CSS"], resourceTitle: "MDN Web Docs", resourceUrl: "https://developer.mozilla.org/", practiceHref: "/tracks/web-development" },
    { id: "fs-2", title: "React & Next.js App Router Architecture", tier: "beginner", estimatedHours: 16, prerequisites: ["fs-1"], description: "Master Server/Client components, routing, and state management.", skills: ["React", "Next.js"], resourceTitle: "Next.js Docs", resourceUrl: "https://nextjs.org/docs", practiceHref: "/tracks/web-development" },
    { id: "fs-3", title: "Backend APIs, GraphQL & Atomic SQL", tier: "intermediate", estimatedHours: 16, prerequisites: ["fs-2"], description: "Prevent API race conditions and eliminate GraphQL N+1 queries.", skills: ["APIs", "PostgreSQL"], resourceTitle: "PostgreSQL Tutorial", resourceUrl: "https://www.postgresql.org/docs/", practiceHref: "/labs/fullstack-race-checkout" },
    { id: "fs-4", title: "Authentication, OTP, Cookies & Web Security", tier: "intermediate", estimatedHours: 12, prerequisites: ["fs-3"], description: "Implement HttpOnly sessions, CSRF/CORS protection, and safe DOM rendering.", skills: ["Auth", "Web Security"], resourceTitle: "OWASP Auth Cheat Sheet", resourceUrl: "https://cheatsheetseries.owasp.org/", practiceHref: "/labs/fullstack-cors-graphql" },
    { id: "fs-5", title: "Caching (Redis), Testing & Docker", tier: "advanced", estimatedHours: 14, prerequisites: ["fs-3"], description: "Speed up hot endpoints and containerize fullstack apps.", skills: ["Redis", "Docker"], resourceTitle: "Redis University", resourceUrl: "https://redis.io/docs/", practiceHref: "/tracks/cloud-devops" },
    { id: "fs-6", title: "Production Deployment on Render & Vercel", tier: "advanced", estimatedHours: 10, prerequisites: ["fs-4", "fs-5"], description: "Ship SaaS products with CI/CD, health checks, and observability.", skills: ["Deployment", "SaaS"], resourceTitle: "Render Docs", resourceUrl: "https://render.com/docs", practiceHref: "/projects" },
  ],
};

export const DOMAIN_SKILLS: Record<CareerDomainSlug, SkillSpec[]> = {
  cybersecurity: [
    {
      id: "owasp-appsec",
      name: "OWASP & AppSec",
      dependsOn: [],
      quiz: [
        { prompt: "Best defense against BOLA/IDOR?", options: ["Base64 IDs", "Server-side ownership check", "Hide routes"], answer: "Server-side ownership check" },
        { prompt: "Header that stops inline XSS scripts?", options: ["Content-Security-Policy", "ETag", "Accept"], answer: "Content-Security-Policy" },
        { prompt: "Safest way to write SQL?", options: ["String interpolation", "Parameterized queries", "URL encoding"], answer: "Parameterized queries" },
      ],
    },
    {
      id: "soc-siem",
      name: "SOC & SIEM Triage",
      dependsOn: ["owasp-appsec"],
      quiz: [
        { prompt: "MITRE technique for Kerberoasting?", options: ["T1558.003", "T1048", "T1078"], answer: "T1558.003" },
        { prompt: "Windows Event ID for Kerberos TGS request?", options: ["4624", "4769", "1102"], answer: "4769" },
        { prompt: "First step in authorized pentesting?", options: ["Port scan all IPs", "Verify asset ownership & scope", "Exploit prod"], answer: "Verify asset ownership & scope" },
      ],
    },
    {
      id: "network-sec",
      name: "Network Security",
      dependsOn: [],
      quiz: [
        { prompt: "Standard DNS port?", options: ["22", "53", "443"], answer: "53" },
        { prompt: "TCP 3-way handshake order?", options: ["ACK, SYN, FIN", "SYN, SYN-ACK, ACK", "RST, SYN, ACK"], answer: "SYN, SYN-ACK, ACK" },
        { prompt: "Default HTTPS port?", options: ["80", "443", "8080"], answer: "443" },
      ],
    },
  ],
  devops: [
    {
      id: "docker-ci",
      name: "Docker & CI/CD",
      dependsOn: [],
      quiz: [
        { prompt: "Why use multi-stage Docker builds?", options: ["Larger images", "Drop build tools & shrink image size", "Skip tests"], answer: "Drop build tools & shrink image size" },
        { prompt: "Where should production secrets live?", options: ["Dockerfile ENV", "Environment variables / secret manager", "Git repo"], answer: "Environment variables / secret manager" },
        { prompt: "Standard liveness probe path in this app?", options: ["/healthz", "/debug", "/env"], answer: "/healthz" },
      ],
    },
    {
      id: "k8s-iac",
      name: "Kubernetes & Terraform",
      dependsOn: ["docker-ci"],
      quiz: [
        { prompt: "Dangerous S3 ACL exposing backups publicly?", options: ["private", "public-read", "authenticated-read"], answer: "public-read" },
        { prompt: "Risk of ClusterRole with resources: ['*']?", options: ["Over-privileged access to secrets", "Faster pods", "Lower cost"], answer: "Over-privileged access to secrets" },
        { prompt: "Why rotate server logs?", options: ["Prevent disk exhaustion", "Faster DNS", "Encrypt CSS"], answer: "Prevent disk exhaustion" },
      ],
    },
  ],
  "ai-ml": [
    {
      id: "ml-eval",
      name: "ML Pipelines & Eval",
      dependsOn: [],
      quiz: [
        { prompt: "When should StandardScaler.fit() run?", options: ["Before split", "Only on X_train after split", "On y_test"], answer: "Only on X_train after split" },
        { prompt: "F1 combines Precision and:", options: ["Accuracy", "Recall", "Loss"], answer: "Recall" },
        { prompt: "99% train vs 58% test accuracy means:", options: ["Overfitting", "Underfitting", "Optimal"], answer: "Overfitting" },
      ],
    },
    {
      id: "rag-safety",
      name: "LLMs, RAG & Guardrails",
      dependsOn: ["ml-eval"],
      quiz: [
        { prompt: "Hidden instructions in retrieved docs are called:", options: ["Indirect Prompt Injection", "Quantization", "Pruning"], answer: "Indirect Prompt Injection" },
        { prompt: "How to isolate untrusted RAG context?", options: ["Concatenate directly", "Wrap in strict data delimiters + output DLP", "Disable auth"], answer: "Wrap in strict data delimiters + output DLP" },
        { prompt: "Activation max(0, x)?", options: ["Sigmoid", "ReLU", "Tanh"], answer: "ReLU" },
      ],
    },
  ],
  "software-development": [
    {
      id: "dsa-algos",
      name: "DSA & Complexity",
      dependsOn: [],
      quiz: [
        { prompt: "Average hash map lookup complexity?", options: ["O(1)", "O(n)", "O(n^2)"], answer: "O(1)" },
        { prompt: "Queue ordering?", options: ["LIFO", "FIFO", "Random"], answer: "FIFO" },
        { prompt: "Worst-case Merge Sort time?", options: ["O(n)", "O(n log n)", "O(n^2)"], answer: "O(n log n)" },
      ],
    },
    {
      id: "concurrency-sys",
      name: "Concurrency & Debugging",
      dependsOn: ["dsa-algos"],
      quiz: [
        { prompt: "How to prevent AB-BA lock deadlocks?", options: ["Consistent global lock order", "More threads", "Sleep(1)"], answer: "Consistent global lock order" },
        { prompt: "Cause of EventEmitter memory leak?", options: ["Registering .on() without .off()/.once()", "Using const", "Too few classes"], answer: "Registering .on() without .off()/.once()" },
        { prompt: "SQL clause that filters grouped rows?", options: ["WHERE", "HAVING", "ORDER BY"], answer: "HAVING" },
      ],
    },
  ],
  fullstack: [
    {
      id: "nextjs-apis",
      name: "Next.js & Atomic APIs",
      dependsOn: [],
      quiz: [
        { prompt: "How to stop wallet checkout race conditions?", options: ["Client debounce", "Atomic SQL WHERE balance >= amount", "setTimeout"], answer: "Atomic SQL WHERE balance >= amount" },
        { prompt: "How to fix GraphQL N+1 queries?", options: ["DataLoader / batched IN queries", "More loops", "Disable indexes"], answer: "DataLoader / batched IN queries" },
        { prompt: "HTTP status for created resource?", options: ["200", "201", "204"], answer: "201" },
      ],
    },
    {
      id: "web-auth-sec",
      name: "Fullstack Auth & Security",
      dependsOn: ["nextjs-apis"],
      quiz: [
        { prompt: "Cookie flag blocking JS document.cookie?", options: ["HttpOnly", "Max-Age", "Path"], answer: "HttpOnly" },
        { prompt: "Safest DOM property for untrusted text?", options: ["innerHTML", "textContent", "outerHTML"], answer: "textContent" },
        { prompt: "CORS stands for:", options: ["Cross-Origin Resource Sharing", "Core Origin Routing Service", "Cached Object Request System"], answer: "Cross-Origin Resource Sharing" },
      ],
    },
  ],
};

export interface JobRoleSpec {
  role: string;
  summary: string;
  milestoneIds: string[];
}

export const DOMAIN_JOB_ROLES: Record<CareerDomainSlug, JobRoleSpec[]> = {
  cybersecurity: [
    { role: "SOC Analyst", summary: "Monitor SIEM/Wazuh telemetry, triage alerts, and map intrusions to MITRE ATT&CK.", milestoneIds: ["sec-1", "sec-4", "sec-2", "sec-6"] },
    { role: "Penetration Tester", summary: "Run authorized recon, scope checks, web/API exploitation, and PoC reporting.", milestoneIds: ["sec-1", "sec-2", "sec-3", "sec-5", "sec-6"] },
    { role: "Application Security (AppSec) Engineer", summary: "Eliminate OWASP Top 10 flaws, OAuth2/API bugs, and secure SDLC codebases.", milestoneIds: ["sec-2", "sec-3", "sec-5", "sec-6"] },
    { role: "Cloud Security Architect", summary: "Harden cloud IAM, metadata boundaries, SIEM visibility, and incident response.", milestoneIds: ["sec-1", "sec-3", "sec-4", "sec-5", "sec-6"] },
  ],
  devops: [
    { role: "DevOps Engineer", summary: "Automate Linux, Docker multi-stage builds, CI/CD pipelines, and Kubernetes.", milestoneIds: ["ops-1", "ops-2", "ops-3", "ops-4", "ops-5"] },
    { role: "Cloud Architect", summary: "Design declarative Terraform IaC, Kubernetes RBAC, and resilient cloud topologies.", milestoneIds: ["ops-1", "ops-4", "ops-5", "ops-6"] },
    { role: "Site Reliability Engineer (SRE)", summary: "Own SLOs, /healthz probes, rotating logs, Kubernetes reliability, and incident response.", milestoneIds: ["ops-1", "ops-2", "ops-4", "ops-6"] },
    { role: "Platform & CI/CD Engineer", summary: "Build zero-secret GitHub Actions pipelines, slim containers, and IaC modules.", milestoneIds: ["ops-1", "ops-2", "ops-3", "ops-5"] },
  ],
  "ai-ml": [
    { role: "Machine Learning Engineer", summary: "Build zero-leakage sklearn/PyTorch pipelines and ship monitored ML models.", milestoneIds: ["ai-1", "ai-2", "ai-3", "ai-6"] },
    { role: "LLM / RAG Systems Engineer", summary: "Architect vector retrieval pipelines, transformer apps, and prompt-injection guardrails.", milestoneIds: ["ai-1", "ai-4", "ai-5", "ai-6"] },
    { role: "Data Scientist", summary: "Clean datasets, prevent train/test leakage, and evaluate NLP/tabular models.", milestoneIds: ["ai-1", "ai-2", "ai-4"] },
    { role: "MLOps Engineer", summary: "Track MLflow experiments, enforce LLM safety, and detect production feature drift.", milestoneIds: ["ai-1", "ai-2", "ai-5", "ai-6"] },
  ],
  "software-development": [
    { role: "Software Development Engineer (SDE)", summary: "Master OOP, DSA, SQL, automated testing, and scalable system design.", milestoneIds: ["swe-1", "swe-2", "swe-3", "swe-5", "swe-6"] },
    { role: "Backend Systems Engineer", summary: "Build ACID-safe APIs, concurrency-safe services, and resilient microservices.", milestoneIds: ["swe-1", "swe-3", "swe-4", "swe-6"] },
    { role: "Performance & Concurrency Engineer", summary: "Eliminate deadlocks, memory leaks, and O(n^2) bottlenecks in high-load systems.", milestoneIds: ["swe-2", "swe-4", "swe-6"] },
    { role: "QA & Test Automation Engineer", summary: "Design clean test suites, SQL data checks, and CI quality gates.", milestoneIds: ["swe-1", "swe-3", "swe-5"] },
  ],
  fullstack: [
    { role: "Full-stack Web Developer", summary: "Ship end-to-end Next.js, TypeScript, PostgreSQL, and Render/Vercel apps.", milestoneIds: ["fs-1", "fs-2", "fs-3", "fs-4", "fs-6"] },
    { role: "Frontend React / Next.js Engineer", summary: "Craft accessible UIs, App Router flows, and secure client auth.", milestoneIds: ["fs-1", "fs-2", "fs-4", "fs-6"] },
    { role: "Full-stack API & SaaS Architect", summary: "Scale atomic APIs, Redis caching, Dockerized backends, and SaaS deployments.", milestoneIds: ["fs-2", "fs-3", "fs-4", "fs-5", "fs-6"] },
    { role: "Web Security & Performance Engineer", summary: "Fix API race conditions, GraphQL N+1 queries, CORS/CSRF, and caching.", milestoneIds: ["fs-1", "fs-3", "fs-4", "fs-5"] },
  ],
};

export function ensurePhase3Tables(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roadmap_configs (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      domain TEXT NOT NULL,
      experience_level TEXT NOT NULL DEFAULT 'beginner' CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
      career_goal TEXT NOT NULL DEFAULT '',
      hours_per_week INTEGER NOT NULL DEFAULT 8,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, domain)
    );

    CREATE TABLE IF NOT EXISTS roadmap_milestone_completions (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      domain TEXT NOT NULL,
      milestone_id TEXT NOT NULL,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, domain, milestone_id)
    );

    CREATE TABLE IF NOT EXISTS skill_assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      domain TEXT NOT NULL,
      skill_id TEXT NOT NULL,
      skill_name TEXT NOT NULL,
      score_pct INTEGER NOT NULL,
      level_achieved TEXT NOT NULL CHECK (level_achieved IN ('beginner', 'intermediate', 'advanced')),
      taken_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
