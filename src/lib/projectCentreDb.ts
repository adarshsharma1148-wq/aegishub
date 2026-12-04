import { DatabaseSync } from "node:sqlite";
import { CareerDomainSlug } from "./domainWorkspaces";

export interface DailyChallengeSpec {
  id: string;
  domain: CareerDomainSlug;
  title: string;
  prompt: string;
  hint: string;
  answer: string;
  explanation: string;
  points: number;
  labHref: string;
}

export const DAILY_CHALLENGES: DailyChallengeSpec[] = [
  // --- AI & MACHINE LEARNING (5 Pure AI/ML Challenges) ---
  {
    id: "dc-aiml-1",
    domain: "ai-ml",
    title: "Evaluate Imbalanced Fraud Classifier (F1)",
    prompt: "With TP=8, FP=2, FN=2 on a fraud classifier, what is the F1 score? (Decimal like 0.8)",
    hint: "F1 = 2*TP / (2*TP + FP + FN)",
    answer: "0.8",
    explanation: "2*8 / (16 + 2 + 2) = 16 / 20 = 0.8.",
    points: 25,
    labHref: "/tracks/ai-machine-learning",
  },
  {
    id: "dc-aiml-2",
    domain: "ai-ml",
    title: "Stop Train-Test Scaler Leakage",
    prompt: "Which scikit-learn class chains preprocessing (`StandardScaler`) and model fitting so scaling only fits on `X_train`?",
    hint: "Starts with P...",
    answer: "Pipeline",
    explanation: "sklearn.pipeline.Pipeline fits transformers strictly on training folds during cross-validation.",
    points: 25,
    labHref: "/labs/aiml-eval-drift",
  },
  {
    id: "dc-aiml-3",
    domain: "ai-ml",
    title: "Activation Function Output",
    prompt: "What is the output of ReLU(x) = max(0, x) when x = -3.5?",
    hint: "Negative inputs clamp to...",
    answer: "0",
    explanation: "ReLU clamps all negative values to 0.",
    points: 25,
    labHref: "/tracks/ai-machine-learning",
  },
  {
    id: "dc-aiml-4",
    domain: "ai-ml",
    title: "Vector Similarity Metric for RAG",
    prompt: "Which similarity metric measures the angle between two normalized embedding vectors? (2 words)",
    hint: "Cosine ...",
    answer: "Cosine Similarity",
    explanation: "Cosine Similarity measures directional alignment independent of vector magnitude.",
    points: 25,
    labHref: "/tracks/ai-machine-learning",
  },
  {
    id: "dc-aiml-5",
    domain: "ai-ml",
    title: "Diagnose High Train / Low Test Accuracy",
    prompt: "A neural net scores 99% on training data and 58% on validation data. What is this called?",
    hint: "Starts with O...",
    answer: "Overfitting",
    explanation: "Memorizing training noise instead of generalizing is overfitting.",
    points: 25,
    labHref: "/labs/aiml-eval-drift",
  },

  // --- DEVOPS & CLOUD COMPUTING (5 Pure DevOps Challenges) ---
  {
    id: "dc-devops-1",
    domain: "devops",
    title: "Multi-Stage Docker Artifact Copy",
    prompt: "Which Dockerfile instruction copies compiled artifacts from a `builder` stage into the final runtime stage?",
    hint: "COPY --from=...",
    answer: "COPY --from=builder",
    explanation: "Using `COPY --from=builder` excludes devDependencies and build caches from production images.",
    points: 25,
    labHref: "/labs/devops-cicd-pipeline",
  },
  {
    id: "dc-devops-2",
    domain: "devops",
    title: "Container Liveness Probe Endpoint",
    prompt: "Which HTTP health endpoint is configured for container liveness checks in this platform?",
    hint: "Starts with /health",
    answer: "/healthz",
    explanation: "Orchestrators poll /healthz to verify container and DB readiness.",
    points: 25,
    labHref: "/tracks/cloud-devops",
  },
  {
    id: "dc-devops-3",
    domain: "devops",
    title: "Kubernetes Pod Port Forwarding",
    prompt: "Which `kubectl` subcommand forwards a local port to a running Kubernetes pod?",
    hint: "port-...",
    answer: "port-forward",
    explanation: "`kubectl port-forward pod/<name> 8080:80` tunnels local traffic to a pod.",
    points: 25,
    labHref: "/labs/devops-k8s-iam-drift",
  },
  {
    id: "dc-devops-4",
    domain: "devops",
    title: "Terraform State Preview",
    prompt: "Which Terraform CLI command previews infrastructure changes before applying them?",
    hint: "terraform ...",
    answer: "plan",
    explanation: "`terraform plan` computes the execution diff without mutating cloud resources.",
    points: 25,
    labHref: "/labs/devops-k8s-iam-drift",
  },
  {
    id: "dc-devops-5",
    domain: "devops",
    title: "Production WSGI Server",
    prompt: "Which Python WSGI HTTP server is used in production Procfiles behind Render?",
    hint: "Starts with g...",
    answer: "gunicorn",
    explanation: "Gunicorn manages worker processes/threads for production WSGI apps.",
    points: 25,
    labHref: "/tracks/cloud-devops",
  },

  // --- SOFTWARE DEVELOPMENT (5 Pure SWE Challenges) ---
  {
    id: "dc-swe-1",
    domain: "software-development",
    title: "Optimize Two-Sum Lookup",
    prompt: "What is the time complexity of Two-Sum when using a HashSet / HashMap in a single pass?",
    hint: "Linear time.",
    answer: "O(n)",
    explanation: "Each element is inserted and checked in O(1) average time, yielding O(n) total.",
    points: 25,
    labHref: "/tracks/data-structures-algorithms",
  },
  {
    id: "dc-swe-2",
    domain: "software-development",
    title: "Prevent AB-BA Lock Deadlock",
    prompt: "Thread 1 locks A->B and Thread 2 locks B->A. What rule eliminates this deadlock? (3 words)",
    hint: "Global lock ...",
    answer: "Global lock order",
    explanation: "Acquiring locks in a consistent global order breaks circular wait.",
    points: 25,
    labHref: "/labs/software-lru-concurrency",
  },
  {
    id: "dc-swe-3",
    domain: "software-development",
    title: "Fix EventEmitter Memory Leak",
    prompt: "Which Node.js EventEmitter method registers a listener that auto-removes itself after firing once?",
    hint: "emitter.o...",
    answer: "once",
    explanation: "`emitter.once()` prevents unbounded listener accumulation in long-running workers.",
    points: 25,
    labHref: "/labs/software-memory-leak",
  },
  {
    id: "dc-swe-4",
    domain: "software-development",
    title: "Shortest Unweighted Path Algorithm",
    prompt: "Which graph traversal algorithm guarantees the shortest path in an unweighted graph? (Acronym)",
    hint: "3 letters: B...",
    answer: "BFS",
    explanation: "Breadth-First Search explores nodes level by level from the source.",
    points: 25,
    labHref: "/tracks/data-structures-algorithms",
  },
  {
    id: "dc-swe-5",
    domain: "software-development",
    title: "SQL Group Filtering Clause",
    prompt: "Which SQL clause filters aggregated groups created by GROUP BY?",
    hint: "Starts with H",
    answer: "HAVING",
    explanation: "HAVING filters grouped results after aggregation.",
    points: 25,
    labHref: "/tracks/databases-sql",
  },

  // --- FULL-STACK DEVELOPMENT (5 Pure Fullstack Challenges) ---
  {
    id: "dc-fs-1",
    domain: "fullstack",
    title: "Idempotent REST Creation Status",
    prompt: "What HTTP status code should `POST /api/projects` return when a new resource is created?",
    hint: "200 + 1",
    answer: "201",
    explanation: "201 Created is the standard REST status code for newly created resources.",
    points: 25,
    labHref: "/tracks/web-development",
  },
  {
    id: "dc-fs-2",
    domain: "fullstack",
    title: "Solve GraphQL N+1 Queries",
    prompt: "Which batching utility coalesces per-request database lookups in GraphQL resolvers?",
    hint: "Data...",
    answer: "DataLoader",
    explanation: "DataLoader batches individual key lookups into a single SQL `IN (...)` query.",
    points: 25,
    labHref: "/labs/fullstack-cors-graphql",
  },
  {
    id: "dc-fs-3",
    domain: "fullstack",
    title: "Atomic Wallet Balance Update",
    prompt: "Which SQL clause ensures a wallet deduction only succeeds if `balance >= amount` atomically?",
    hint: "WHERE ...",
    answer: "WHERE",
    explanation: "Adding `WHERE balance >= $1` in the UPDATE statement prevents concurrent double-spend.",
    points: 25,
    labHref: "/labs/fullstack-race-checkout",
  },
  {
    id: "dc-fs-4",
    domain: "fullstack",
    title: "Next.js Dynamic Route Folder",
    prompt: "In Next.js App Router, how do you name a folder for a dynamic `[id]` parameter?",
    hint: "Square brackets around id",
    answer: "[id]",
    explanation: "Square brackets `[id]` define dynamic route segments in App Router.",
    points: 25,
    labHref: "/tracks/web-development",
  },
  {
    id: "dc-fs-5",
    domain: "fullstack",
    title: "Safe Plain-Text DOM Property",
    prompt: "Which DOM element property inserts plain text safely without parsing HTML tags?",
    hint: "text...",
    answer: "textContent",
    explanation: "textContent renders literal text without interpreting HTML markup.",
    points: 25,
    labHref: "/tracks/web-development",
  },

  // --- CYBERSECURITY (5 Pure Cybersecurity Challenges) ---
  {
    id: "dc-cyber-1",
    domain: "cybersecurity",
    title: "Analyze Suspicious DNS Exfiltration Packet",
    prompt: "A Wazuh alert flags 88 outbound DNS TXT queries. Which MITRE ATT&CK technique ID maps to Exfiltration Over Alternative Protocol (DNS)?",
    hint: "Starts with T1048...",
    answer: "T1048.003",
    explanation: "T1048.003 is Exfiltration Over Unencrypted Non-C2 Protocol (including DNS tunneling).",
    points: 25,
    labHref: "/soc",
  },
  {
    id: "dc-cyber-2",
    domain: "cybersecurity",
    title: "Kerberoasting Windows Event ID",
    prompt: "Which Windows Security Event ID records Kerberos TGS ticket requests (used to detect Kerberoasting)?",
    hint: "476...",
    answer: "4769",
    explanation: "Event ID 4769 with RC4 encryption (0x17) is a classic Kerberoasting indicator.",
    points: 25,
    labHref: "/labs/soc-kerberoast-triage",
  },
  {
    id: "dc-cyber-3",
    domain: "cybersecurity",
    title: "OWASP API1 Broken Object Auth",
    prompt: "What 4-letter acronym describes accessing another user's `/invoices/10493` record without an ownership check?",
    hint: "I_O_ or B_L_",
    answer: "IDOR",
    explanation: "Insecure Direct Object Reference (IDOR / BOLA) occurs when object ownership isn't checked.",
    points: 25,
    labHref: "/labs/appsec-idor-vault",
  },
  {
    id: "dc-cyber-4",
    domain: "cybersecurity",
    title: "Cloud Metadata SSRF IP",
    prompt: "Which link-local IPv4 address hosts AWS/cloud instance metadata services (IMDS)?",
    hint: "169.254...",
    answer: "169.254.169.254",
    explanation: "169.254.169.254 is the cloud instance metadata endpoint targeted by SSRF.",
    points: 25,
    labHref: "/labs/pentest-ssrf-metadata",
  },
  {
    id: "dc-cyber-5",
    domain: "cybersecurity",
    title: "JWT Algorithm Pinning",
    prompt: "Which asymmetric JWT signing algorithm should be explicitly pinned instead of trusting `alg: none`?",
    hint: "RS...",
    answer: "RS256",
    explanation: "Pinning `algorithms: ['RS256']` blocks `alg: none` and key-confusion attacks.",
    points: 25,
    labHref: "/labs/appsec-jwt-confusion",
  },
];

export function ensurePhase4Tables(db: DatabaseSync) {
  const projCols = db.prepare(`PRAGMA table_info(projects)`).all() as Array<{ name: string }>;
  if (!projCols.some((c) => c.name === "difficulty")) {
    db.exec(`ALTER TABLE projects ADD COLUMN difficulty TEXT NOT NULL DEFAULT 'Intermediate';`);
  }
  if (!projCols.some((c) => c.name === "tech_stack")) {
    db.exec(`ALTER TABLE projects ADD COLUMN tech_stack TEXT NOT NULL DEFAULT '';`);
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS project_tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      milestone TEXT NOT NULL DEFAULT 'MVP',
      status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS daily_challenge_completions (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      challenge_date TEXT NOT NULL,
      domain TEXT NOT NULL,
      challenge_id TEXT NOT NULL,
      points_awarded INTEGER NOT NULL DEFAULT 25,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, challenge_date, domain, challenge_id)
    );
  `);
}
