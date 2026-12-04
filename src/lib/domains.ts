import { DatabaseSync } from "node:sqlite";

export interface DomainSeed {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  lessons: Array<{ title: string; summary: string; content: string }>;
  questions: Array<{
    title: string;
    qtype: "mcq" | "short" | "flag";
    prompt: string;
    options: string[];
    answer: string;
    explanation: string;
    hint: string;
    points: number;
  }>;
  ideas: Array<{ title: string; summary: string; difficulty: string; tags: string }>;
  codingLab: {
    slug: string;
    title: string;
    prompt: string;
    starterCode: string;
    testCases: Array<{ input: unknown[]; expected: unknown }>;
    badgeName: string;
  };
}

export const EIGHT_DOMAINS: DomainSeed[] = [
  {
    slug: "programming-fundamentals",
    name: "Programming Fundamentals",
    shortName: "Programming",
    description: "Lexical scope, pure functions, recursion, memory model, and clean modular decomposition.",
    accent: "text-sky-300 border-sky-500/30",
    lessons: [
      {
        title: "Pure Functions, Lexical Scope & Immutability",
        summary: "Write deterministic functions without hidden side effects.",
        content:
          "A pure function depends solely on its input parameters and produces no observable side effects (no global state mutation, no hidden I/O). Lexical scope means inner functions resolve variables from their enclosing definition block rather than the dynamic call site.\n\nPractical pattern:\n1. Prefer returning new arrays/objects (`[...items, next]`) instead of mutating shared inputs.\n2. Keep functions single-purpose with early returns to eliminate deep nesting.\n3. Separate pure business logic from I/O (network/DB) so unit tests run in milliseconds.",
      },
      {
        title: "Recursion, Call Stack Frames & Tail Thinking",
        summary: "Decompose self-similar problems safely without stack overflows.",
        content:
          "Every recursive call pushes a stack frame holding local variables and the return address. Without a reachable base case, frames accumulate until the runtime throws a StackOverflowError / RecursionError.\n\nChecklist for safe recursion:\n- Base case: handle the smallest valid input (e.g. `n <= 1` or empty list) first.\n- Progress: ensure every recursive branch strictly reduces problem size.\n- Memoization: cache overlapping subproblems (like Fibonacci) to turn O(2^n) into O(n).",
      },
    ],
    questions: [
      { title: "Pure Function Property", qtype: "mcq", prompt: "Which statement defines a pure function?", options: ["Mutates global state", "Same inputs always yield same output with no side effects", "Must use recursion", "Requires async/await"], answer: "Same inputs always yield same output with no side effects", explanation: "Pure functions are deterministic and side-effect free.", hint: "Think determinism + no mutations.", points: 10 },
      { title: "Linear Pass Complexity", qtype: "short", prompt: "What is the Big-O time complexity of a single loop over n elements?", options: [], answer: "O(n)", explanation: "Visiting each of n elements once takes linear time O(n).", hint: "Linear time.", points: 10 },
      { title: "Missing Base Case", qtype: "mcq", prompt: "What happens when recursion lacks a reachable base case?", options: ["Faster execution", "Stack overflow / infinite recursion", "Zero memory usage", "Automatic memoization"], answer: "Stack overflow / infinite recursion", explanation: "Call frames grow unboundedly until the call stack is exhausted.", hint: "Call stack limit.", points: 10 },
      { title: "Boolean Precedence", qtype: "short", prompt: "In Python, what does `not (True and False)` evaluate to?", options: [], answer: "True", explanation: "True and False is False; not False is True.", hint: "Evaluate inside parentheses first.", points: 10 },
      { title: "Trace Flag", qtype: "flag", prompt: "Trace `sum([2, 4, 6, 8])` and format as `AEGIS{<result>}`.", options: [], answer: "AEGIS{20}", explanation: "2 + 4 + 6 + 8 = 20.", hint: "Add the four even numbers.", points: 15 },
    ],
    ideas: [
      { title: "CLI Expense Tracker", summary: "Terminal budget tracker with CSV export and category totals.", difficulty: "Beginner", tags: "python,cli,csv" },
      { title: "Markdown Note Indexer", summary: "Index local markdown notes by tags and full-text keywords.", difficulty: "Intermediate", tags: "parsing,search" },
      { title: "Arithmetic Expression Evaluator", summary: "Parse and evaluate infix expressions using the Shunting-Yard algorithm.", difficulty: "Intermediate", tags: "stack,parser" },
    ],
    codingLab: {
      slug: "code-sum-even",
      title: "Sum Only Even Numbers",
      prompt: "Write `solve(arr)` returning the sum of all even integers in `arr`.",
      starterCode: "function solve(arr) {\n  // Return sum of even integers in arr\n  return 0;\n}",
      testCases: [
        { input: [[1, 2, 3, 4, 5, 6]], expected: 12 },
        { input: [[1, 3, 5]], expected: 0 },
        { input: [[-2, 0, 8]], expected: 6 },
      ],
      badgeName: "Logic Builder",
    },
  },
  {
    slug: "data-structures-algorithms",
    name: "Data Structures & Algorithms",
    shortName: "DSA & Algorithms",
    description: "Hash maps, trees, graphs, BFS/DFS, sliding windows, and asymptotic complexity.",
    accent: "text-indigo-300 border-indigo-500/30",
    lessons: [
      {
        title: "Hash Maps, Sets & Amortized O(1) Lookups",
        summary: "Eliminate nested O(n^2) loops using hash-based indexing.",
        content:
          "A hash map computes a hash code for each key and maps it to a bucket index, achieving O(1) average insert and lookup. Whenever you see nested loops searching for a complement or duplicate, a Set or Map usually drops time complexity from O(n^2) to O(n).\n\nClassic pattern (Two-Sum):\nMaintain `seen = new Set()`. For each `x`, check `seen.has(target - x)` before adding `x`.",
      },
      {
        title: "Graph Traversal: BFS vs DFS & Shortest Paths",
        summary: "Choose the right traversal for trees, dependencies, and unweighted graphs.",
        content:
          "Breadth-First Search (BFS) uses a FIFO queue to visit nodes level by level, guaranteeing the shortest path in unweighted graphs. Depth-First Search (DFS) uses a stack or recursion to explore branches deeply—ideal for cycle detection, connected components, and topological sorting.\n\nAlways track a `visited` set so cyclic graphs never loop infinitely.",
      },
    ],
    questions: [
      { title: "Hash Lookup", qtype: "mcq", prompt: "Average lookup time complexity of a hash table?", options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"], answer: "O(1)", explanation: "Direct bucket hashing gives O(1) average lookup.", hint: "Constant time.", points: 10 },
      { title: "Queue Ordering", qtype: "short", prompt: "Which acronym describes a Queue's ordering (FIFO or LIFO)?", options: [], answer: "FIFO", explanation: "Queues are First-In, First-Out.", hint: "First in, first out.", points: 10 },
      { title: "Binary Search Precondition", qtype: "mcq", prompt: "Binary search requires the array to be:", options: ["Unsorted", "Sorted", "Prime-length", "Doubly linked"], answer: "Sorted", explanation: "Binary search relies on sorted order to discard half the array each step.", hint: "Ordering is required.", points: 10 },
      { title: "Binary Tree Branching", qtype: "short", prompt: "Maximum number of children per node in a binary tree?", options: [], answer: "2", explanation: "Each node has at most left and right children.", hint: "Binary = two.", points: 10 },
      { title: "Merge Sort Flag", qtype: "flag", prompt: "Worst-case time of Merge Sort formatted as `AEGIS{O(nlogn)}`.", options: [], answer: "AEGIS{O(nlogn)}", explanation: "Log n split levels × n merge work per level = O(n log n).", hint: "n log n.", points: 15 },
    ],
    ideas: [
      { title: "O(1) LRU Cache Visualizer", summary: "Doubly-linked list + HashMap cache with eviction animation.", difficulty: "Intermediate", tags: "hashmap,linkedlist" },
      { title: "BFS vs A* Pathfinding Grid", summary: "Compare shortest-path algorithms on weighted & unweighted mazes.", difficulty: "Intermediate", tags: "graphs,bfs,astar" },
      { title: "Autocomplete Trie Engine", summary: "Prefix tree supporting instant word suggestions.", difficulty: "Advanced", tags: "trie,strings" },
    ],
    codingLab: {
      slug: "code-two-sum",
      title: "Two-Sum Pair Check",
      prompt: "Write `solve(nums, target)` returning `true` if two distinct elements sum to `target`, else `false`.",
      starterCode: "function solve(nums, target) {\n  // Use a Set for O(n) lookup\n  return false;\n}",
      testCases: [
        { input: [[2, 7, 11, 15], 9], expected: true },
        { input: [[1, 2, 3], 7], expected: false },
        { input: [[3, 3], 6], expected: true },
      ],
      badgeName: "Algorithm Ace",
    },
  },
  {
    slug: "web-development",
    name: "Web Development",
    shortName: "Web & Fullstack",
    description: "HTTP semantics, REST/GraphQL APIs, atomic transactions, CORS, and DOM security.",
    accent: "text-cyan-300 border-cyan-500/30",
    lessons: [
      {
        title: "HTTP Semantics, REST & Atomic API Transactions",
        summary: "Prevent race conditions and N+1 bottlenecks in fullstack APIs.",
        content:
          "Read-then-write patterns without database locking allow concurrent requests to double-spend balances. Use atomic conditional updates (`UPDATE wallets SET balance = balance - $1 WHERE user_id = $2 AND balance >= $1`) or serializable transactions.\n\nFor GraphQL/REST lists, batch related lookups with DataLoader / `WHERE id IN (...)` to avoid N+1 query storms.",
      },
      {
        title: "Browser Security: CORS, HttpOnly Cookies & Safe DOM",
        summary: "Defend web apps against XSS, CSRF, and misconfigured origins.",
        content:
          "Never use `Access-Control-Allow-Origin: *` alongside `Access-Control-Allow-Credentials: true`. Store session tokens in `HttpOnly; SameSite=Lax; Secure` cookies so client-side JavaScript cannot exfiltrate them. Use `textContent` instead of `innerHTML` when rendering untrusted strings.",
      },
    ],
    questions: [
      { title: "Created Status Code", qtype: "short", prompt: "Which HTTP status code indicates a new resource was created?", options: [], answer: "201", explanation: "201 Created confirms resource creation.", hint: "200 + 1.", points: 10 },
      { title: "Safe Read Method", qtype: "mcq", prompt: "Which HTTP method must NOT mutate server state?", options: ["POST", "DELETE", "GET", "PATCH"], answer: "GET", explanation: "GET is safe and idempotent.", hint: "Fetching data.", points: 10 },
      { title: "CORS Expansion", qtype: "short", prompt: "What does CORS stand for? (4 words)", options: [], answer: "Cross-Origin Resource Sharing", explanation: "Cross-Origin Resource Sharing controls cross-origin browser requests.", hint: "Cross-Origin...", points: 10 },
      { title: "Safe DOM Insertion", qtype: "mcq", prompt: "Which DOM property inserts plain text without executing HTML?", options: ["innerHTML", "textContent", "outerHTML", "document.write"], answer: "textContent", explanation: "textContent escapes HTML automatically, preventing DOM XSS.", hint: "Text, not HTML.", points: 10 },
      { title: "Cookie Protection Flag", qtype: "flag", prompt: "Which cookie attribute blocks `document.cookie` access? Format as `AEGIS{HttpOnly}`.", options: [], answer: "AEGIS{HttpOnly}", explanation: "HttpOnly hides cookies from client-side JS.", hint: "Http...", points: 15 },
    ],
    ideas: [
      { title: "Real-Time Kanban Board", summary: "Accessible task board with optimistic UI updates and API persistence.", difficulty: "Beginner", tags: "nextjs,api,ui" },
      { title: "GraphQL DataLoader Gateway", summary: "Eliminate N+1 queries with request-scoped batching.", difficulty: "Intermediate", tags: "graphql,sql,perf" },
      { title: "Multi-Tenant SaaS Starter", summary: "Role-based auth, audit logs, and rate-limited REST endpoints.", difficulty: "Advanced", tags: "fullstack,auth" },
    ],
    codingLab: {
      slug: "code-slugify",
      title: "URL Slug Generator",
      prompt: "Write `solve(text)` that trims `text`, lowercases it, and replaces spaces with `-`.",
      starterCode: "function solve(text) {\n  // Convert title into a clean URL slug\n  return '';\n}",
      testCases: [
        { input: ["  Hello World  "], expected: "hello-world" },
        { input: ["NextJS API Route"], expected: "nextjs-api-route" },
      ],
      badgeName: "Web Crafter",
    },
  },
  {
    slug: "databases-sql",
    name: "Databases & SQL",
    shortName: "Databases & SQL",
    description: "Relational modeling, JOINs, B-Tree indexes, ACID transactions, and SQL injection defense.",
    accent: "text-teal-300 border-teal-500/30",
    lessons: [
      {
        title: "Normalization, Foreign Keys & JOIN Strategies",
        summary: "Model clean relational schemas and query across tables efficiently.",
        content:
          "Third Normal Form (3NF) eliminates redundant data by separating entities into tables linked by foreign keys. Use `INNER JOIN` when both sides must match, and `LEFT JOIN` when retaining parent rows without children.\n\nCreate B-Tree indexes on high-cardinality foreign keys and `WHERE` filter columns to avoid full table scans.",
      },
      {
        title: "ACID Transactions & Parameterized SQL",
        summary: "Guarantee data integrity and eliminate SQL injection permanently.",
        content:
          "ACID stands for Atomicity (all-or-nothing), Consistency (constraints preserved), Isolation (concurrent transactions don't corrupt each other), and Durability (committed writes survive crashes).\n\nAlways pass user values via parameterized `?` / `$1` placeholders—never string-format user input into SQL.",
      },
    ],
    questions: [
      { title: "Row Grouping", qtype: "short", prompt: "Which SQL clause groups rows sharing a value before COUNT() or SUM()?", options: [], answer: "GROUP BY", explanation: "GROUP BY aggregates rows into summary groups.", hint: "Two words: GROUP ...", points: 10 },
      { title: "SQLi Defense", qtype: "mcq", prompt: "Primary defense against SQL injection?", options: ["String concatenation", "Parameterized queries", "Base64 encoding", "Hiding table names"], answer: "Parameterized queries", explanation: "Bound parameters separate code from data.", hint: "Use ? placeholders.", points: 10 },
      { title: "Primary Key Rule", qtype: "mcq", prompt: "A primary key column must be:", options: ["Nullable", "Unique and non-null", "Text only", "Auto-sorted"], answer: "Unique and non-null", explanation: "Every row is uniquely identified by its primary key.", hint: "Unique + NOT NULL.", points: 10 },
      { title: "Group Filter", qtype: "short", prompt: "Which SQL clause filters aggregated groups after GROUP BY?", options: [], answer: "HAVING", explanation: "HAVING filters groups; WHERE filters raw rows.", hint: "Starts with H.", points: 10 },
      { title: "ACID Flag", qtype: "flag", prompt: "What does 'A' in ACID stand for? Format as `AEGIS{Atomicity}`.", options: [], answer: "AEGIS{Atomicity}", explanation: "Atomicity means a transaction succeeds completely or rolls back completely.", hint: "All-or-nothing.", points: 15 },
    ],
    ideas: [
      { title: "University Course Enrollment DB", summary: "Normalized schema with capacity checks and waitlist transactions.", difficulty: "Beginner", tags: "sql,transactions" },
      { title: "SQLite FTS5 Search Engine", summary: "Full-text search with BM25 ranking over technical docs.", difficulty: "Intermediate", tags: "fts5,indexing" },
      { title: "Immutable Audit Ledger", summary: "Append-only event log with hash-chained integrity verification.", difficulty: "Advanced", tags: "audit,sql" },
    ],
    codingLab: {
      slug: "code-group-count",
      title: "SQL GROUP BY Simulator",
      prompt: "Write `solve(items)` taking an array of strings and returning `{ item: count }`.",
      starterCode: "function solve(items) {\n  // Return frequency map { key: count }\n  return {};\n}",
      testCases: [
        { input: [["sql", "py", "sql"]], expected: { sql: 2, py: 1 } },
        { input: [[]], expected: {} },
      ],
      badgeName: "Query Master",
    },
  },
  {
    slug: "ai-machine-learning",
    name: "AI & Machine Learning",
    shortName: "AI & ML",
    description: "Supervised pipelines, data leakage prevention, F1 evaluation, and RAG prompt guardrails.",
    accent: "text-pink-300 border-pink-500/30",
    lessons: [
      {
        title: "Preventing Train-Test Data Leakage & Overfitting",
        summary: "Build trustworthy ML evaluation pipelines that generalize to production.",
        content:
          "Fitting `StandardScaler` or target encoders on the entire dataset before `train_test_split()` leaks test distribution statistics into training—producing artificially high validation scores that collapse in production.\n\nAlways wrap preprocessing inside an `sklearn.pipeline.Pipeline` so `.fit()` runs strictly on `X_train`.",
      },
      {
        title: "Evaluation Metrics & RAG Prompt Injection Defense",
        summary: "Measure Precision/Recall/F1 and isolate untrusted LLM context.",
        content:
          "On imbalanced datasets (e.g. 1% fraud), 99% accuracy is useless—measure Precision, Recall, and F1.\n\nIn Retrieval-Augmented Generation (RAG), untrusted retrieved documents can contain Indirect Prompt Injection. Wrap retrieved context in strict XML/JSON data delimiters and scan model outputs for PII/canary leaks.",
      },
    ],
    questions: [
      { title: "Scaler Placement", qtype: "mcq", prompt: "When should StandardScaler.fit() be called?", options: ["Before train_test_split", "Only on X_train after splitting", "Only on y_test", "Never"], answer: "Only on X_train after splitting", explanation: "Fitting strictly on X_train prevents test leakage.", hint: "After splitting.", points: 10 },
      { title: "F1 Harmonic Mean", qtype: "short", prompt: "F1 score is the harmonic mean of Precision and what other metric?", options: [], answer: "Recall", explanation: "F1 = 2 * (Precision * Recall) / (Precision + Recall).", hint: "Starts with R.", points: 10 },
      { title: "Generalization Gap", qtype: "mcq", prompt: "99% train accuracy with 58% test accuracy indicates:", options: ["Underfitting", "Overfitting", "Well-generalized", "Converged"], answer: "Overfitting", explanation: "Memorizing training noise hurts unseen test performance.", hint: "Memorization.", points: 10 },
      { title: "RAG Threat", qtype: "short", prompt: "What attack hides malicious instructions inside retrieved RAG documents?", options: [], answer: "Indirect Prompt Injection", explanation: "Retrieved documents hijacking system instructions is Indirect Prompt Injection.", hint: "Indirect ... Injection.", points: 10 },
      { title: "Activation Flag", qtype: "flag", prompt: "Name `max(0, x)` activation formatted as `AEGIS{ReLU}`.", options: [], answer: "AEGIS{ReLU}", explanation: "Rectified Linear Unit (ReLU) = max(0, x).", hint: "Rectified Linear Unit.", points: 15 },
    ],
    ideas: [
      { title: "Zero-Leakage Churn Pipeline", summary: "sklearn Pipeline + StratifiedKFold + Precision-Recall curve.", difficulty: "Beginner", tags: "sklearn,ml,eval" },
      { title: "RAG Guardrail & Citation Verifier", summary: "Detect prompt injection and verify every claim against source chunks.", difficulty: "Intermediate", tags: "llm,rag,security" },
      { title: "Feature Drift Monitor", summary: "Alert when live inference distributions diverge from training baselines.", difficulty: "Advanced", tags: "mlops,monitoring" },
    ],
    codingLab: {
      slug: "code-f1-score",
      title: "Compute F1 Score",
      prompt: "Write `solve(tp, fp, fn)` returning F1 rounded to 2 decimal places (0 if denominator is 0).",
      starterCode: "function solve(tp, fp, fn) {\n  // F1 = (2 * tp) / (2 * tp + fp + fn)\n  return 0;\n}",
      testCases: [
        { input: [8, 2, 2], expected: 0.8 },
        { input: [0, 0, 0], expected: 0 },
      ],
      badgeName: "ML Evaluator",
    },
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    shortName: "Cybersecurity",
    description: "OWASP Top 10, Bug Bounty, Pentesting (NIST 800-115), Wazuh/ELK SOC triage & Responsible Disclosure.",
    accent: "text-emerald-300 border-emerald-500/30",
    lessons: [
      {
        title: "OWASP API1 (BOLA/IDOR) & Authorization First",
        summary: "Enforce server-side ownership checks and strict engagement scope.",
        content:
          "Broken Object Level Authorization (IDOR) occurs when an endpoint fetches `/api/invoices/:id` without verifying `invoice.owner_id === currentUser.id`. Always enforce authorization at the data-access layer.\n\nIn bug bounties and pentests, verify domain ownership (DNS TXT / `.well-known`) and run the Scope Checker before any active testing.",
      },
      {
        title: "SOC Alert Triage & MITRE ATT&CK Mapping",
        summary: "Correlate Wazuh/ELK telemetry to catch lateral movement early.",
        content:
          "SOC analysts triage sanitized SIEM events (e.g. Windows Event 4769 RC4 Kerberoasting `T1558.003` or encoded PowerShell `T1059.001`). Document IOCs, isolate affected hosts, and escalate confirmed intrusions with clear remediation steps.",
      },
    ],
    questions: [
      { title: "Preventing IDOR", qtype: "mcq", prompt: "How do you prevent Broken Object Level Authorization (IDOR)?", options: ["Base64 encode IDs", "Enforce server-side ownership checks", "Hide API docs", "Disable HTTPS"], answer: "Enforce server-side ownership checks", explanation: "Always verify the caller owns or is authorized for the requested object.", hint: "Server-side check.", points: 10 },
      { title: "Rainbow Table Defense", qtype: "short", prompt: "What random value is combined with a password before hashing?", options: [], answer: "Salt", explanation: "Per-password cryptographic salts defeat precomputed rainbow tables.", hint: "S_lt.", points: 10 },
      { title: "Script Restriction Header", qtype: "mcq", prompt: "Which HTTP header restricts where scripts can load and execute?", options: ["Content-Security-Policy", "Cache-Control", "Accept-Encoding", "ETag"], answer: "Content-Security-Policy", explanation: "CSP mitigates XSS by restricting script sources.", hint: "CSP.", points: 10 },
      { title: "CSRF Protection", qtype: "short", prompt: "Which HTTP method class always needs CSRF protection in cookie-auth apps?", options: [], answer: "POST", explanation: "State-changing requests (POST/PUT/DELETE) require CSRF validation.", hint: "4 letters: P...", points: 10 },
      { title: "SOC Decode Flag", qtype: "flag", prompt: "Decode Base64 `QUVHSVN7c2VjdXJlX2J5X2Rlc2lnbn0=` to get the flag.", options: [], answer: "AEGIS{secure_by_design}", explanation: "The Base64 string decodes to AEGIS{secure_by_design}.", hint: "Base64 decode.", points: 15 },
    ],
    ideas: [
      { title: "HTTP Security Header Auditor", summary: "Scan endpoints for missing CSP, HSTS, and X-Frame-Options.", difficulty: "Beginner", tags: "appsec,http" },
      { title: "Wazuh Brute-Force Correlator", summary: "Detect credential stuffing bursts and map to MITRE T1110.", difficulty: "Intermediate", tags: "soc,siem,mitre" },
      { title: "Scope Boundary Guard", summary: "Automated wildcard & exclusion checker for pentest tools.", difficulty: "Intermediate", tags: "pentest,scope" },
    ],
    codingLab: {
      slug: "code-sanitize-html",
      title: "HTML Escape Sanitizer",
      prompt: "Write `solve(str)` escaping `&`, `<`, and `>` into `&amp;`, `&lt;`, and `&gt;`.",
      starterCode: "function solve(str) {\n  // Escape &, <, > to prevent XSS\n  return str;\n}",
      testCases: [
        { input: ["<script>alert(1)</script>"], expected: "&lt;script&gt;alert(1)&lt;/script&gt;" },
        { input: ["a & b"], expected: "a &amp; b" },
      ],
      badgeName: "Security Guardian",
    },
  },
  {
    slug: "systems-networking",
    name: "Systems & Networking",
    shortName: "Systems & Net",
    description: "TCP/IP, DNS, concurrency deadlocks, heap memory leaks, and OS internals.",
    accent: "text-violet-300 border-violet-500/30",
    lessons: [
      {
        title: "TCP 3-Way Handshake, DNS & TLS",
        summary: "Trace packet flow from hostname resolution to encrypted streams.",
        content:
          "Before an HTTP request leaves your machine, DNS (port 53) resolves the hostname to an IP. TCP then establishes a reliable connection via `SYN -> SYN-ACK -> ACK`, followed by the TLS handshake (port 443) for encryption and server authentication.",
      },
      {
        title: "Concurrency Deadlocks & Event-Loop Memory Leaks",
        summary: "Prevent AB-BA lock deadlocks and retained closure leaks.",
        content:
          "An AB-BA deadlock occurs when Thread 1 locks A then waits for B while Thread 2 locks B then waits for A. Fix by enforcing a consistent global lock acquisition order.\n\nIn long-running workers, registering `eventBus.on(...)` per job without removing listeners leaks memory until OOM.",
      },
    ],
    questions: [
      { title: "TCP Handshake", qtype: "short", prompt: "Three flags in a TCP 3-way handshake (comma-separated)?", options: [], answer: "SYN, SYN-ACK, ACK", explanation: "TCP connects with SYN, SYN-ACK, ACK.", hint: "Starts with SYN.", points: 10 },
      { title: "DNS Port", qtype: "short", prompt: "Standard UDP/TCP port number for DNS?", options: [], answer: "53", explanation: "DNS uses port 53.", hint: "Between 50 and 55.", points: 10 },
      { title: "Deadlock Prevention", qtype: "mcq", prompt: "Which technique prevents lock-ordering deadlocks?", options: ["Random sleep", "Consistent global lock order", "More threads", "Removing mutexes"], answer: "Consistent global lock order", explanation: "Consistent ordering breaks the circular-wait condition.", hint: "Break circular wait.", points: 10 },
      { title: "HTTPS Port", qtype: "short", prompt: "Default TCP port for HTTPS?", options: [], answer: "443", explanation: "HTTPS listens on port 443.", hint: "4-4-3.", points: 10 },
      { title: "Loopback Flag", qtype: "flag", prompt: "IPv4 loopback address formatted as `AEGIS{127.0.0.1}`.", options: [], answer: "AEGIS{127.0.0.1}", explanation: "127.0.0.1 is the IPv4 localhost loopback.", hint: "localhost IP.", points: 15 },
    ],
    ideas: [
      { title: "Concurrent TCP Port Checker", summary: "Async socket scanner with timeout and banner grabbing.", difficulty: "Beginner", tags: "tcp,sockets" },
      { title: "Thread-Safe Worker Pool", summary: "Bounded producer-consumer queue with graceful shutdown.", difficulty: "Intermediate", tags: "concurrency,threads" },
      { title: "DNS Latency & TXT Verifier", summary: "Query A/AAAA/TXT records and measure resolver RTT.", difficulty: "Intermediate", tags: "dns,networking" },
    ],
    codingLab: {
      slug: "code-cidr-hosts",
      title: "IPv4 Subnet Host Counter",
      prompt: "Write `solve(prefix)` (e.g. 24 for /24) returning usable hosts `2^(32 - prefix) - 2` (0 if prefix >= 31).",
      starterCode: "function solve(prefix) {\n  // Compute usable IPv4 hosts for CIDR prefix\n  return 0;\n}",
      testCases: [
        { input: [24], expected: 254 },
        { input: [30], expected: 2 },
        { input: [32], expected: 0 },
      ],
      badgeName: "Packet Navigator",
    },
  },
  {
    slug: "cloud-devops",
    name: "Cloud & DevOps",
    shortName: "Cloud & DevOps",
    description: "Docker multi-stage builds, Kubernetes RBAC, Terraform IAM, CI/CD, and observability.",
    accent: "text-amber-300 border-amber-500/30",
    lessons: [
      {
        title: "Containers, Multi-Stage Docker & 12-Factor Config",
        summary: "Ship minimal, reproducible images with zero baked-in secrets.",
        content:
          "Use multi-stage Docker builds (`builder` -> `node:22-alpine` or `python:3.12-slim`) to drop build caches and devDependencies, shrinking images by up to 85%. Never commit `SECRET_KEY` or DB passwords—inject them via environment variables and expose `/healthz` for orchestrators.",
      },
      {
        title: "Kubernetes RBAC, Terraform Least-Privilege & Rotating Logs",
        summary: "Eliminate wildcard permissions and unbounded disk growth.",
        content:
          "Avoid `ClusterRole` rules with `resources: ['*']` or `secrets` read across all namespaces, and block `acl = 'public-read'` on S3 backup buckets. Always configure `RotatingFileHandler` or log shipping so server logs never exhaust disk space.",
      },
    ],
    questions: [
      { title: "Health Endpoint", qtype: "short", prompt: "Which HTTP path checks container liveness in this platform?", options: [], answer: "/healthz", explanation: "/healthz verifies server & DB liveness.", hint: "Starts with /health.", points: 10 },
      { title: "Secret Storage", qtype: "mcq", prompt: "Where should production SECRET_KEY and ADMIN_PASSWORD live?", options: ["Committed in Git", "Environment variables", "HTML comments", "README.md"], answer: "Environment variables", explanation: "Env vars keep secrets out of source control.", hint: "Env vars.", points: 10 },
      { title: "Container Command", qtype: "flag", prompt: "Dockerfile instruction setting default startup command: `AEGIS{CMD}`.", options: [], answer: "AEGIS{CMD}", explanation: "CMD sets the container's default command.", hint: "3 letters.", points: 15 },
      { title: "Log Rotation", qtype: "mcq", prompt: "Why use rotating log files in production?", options: ["Faster SQL", "Prevent logs from filling disk", "Encrypt CSS", "Replace backups"], answer: "Prevent logs from filling disk", explanation: "Log rotation caps disk usage.", hint: "Disk space.", points: 10 },
      { title: "S3 ACL Risk", qtype: "short", prompt: "Which Terraform S3 ACL value exposes backups to the entire internet?", options: [], answer: "public-read", explanation: "public-read allows unauthenticated downloads.", hint: "public-...", points: 10 },
    ],
    ideas: [
      { title: "Zero-Downtime Health Monitor", summary: "Poll /healthz endpoints and alert on latency spikes.", difficulty: "Beginner", tags: "devops,monitoring" },
      { title: "Terraform IAM Policy Linter", summary: "Flag wildcard actions and public S3 buckets in CI.", difficulty: "Intermediate", tags: "terraform,iam" },
      { title: "GitHub Actions CI/CD Matrix", summary: "Run lint, unit tests, and container scans on every PR.", difficulty: "Beginner", tags: "ci,cd,docker" },
    ],
    codingLab: {
      slug: "code-env-parser",
      title: "Dotenv Config Parser",
      prompt: "Write `solve(lines)` parsing `['PORT=8000', '# comment', 'ENV=prod']` into `{ PORT: '8000', ENV: 'prod' }`.",
      starterCode: "function solve(lines) {\n  // Ignore empty lines and # comments\n  return {};\n}",
      testCases: [
        { input: [["PORT=8000", "# comment", "", "ENV=prod"]], expected: { PORT: "8000", ENV: "prod" } },
      ],
      badgeName: "Cloud Operator",
    },
  },
];

export function seedEightDomains(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS domains (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      short_name TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      accent TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain_id INTEGER NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      points INTEGER NOT NULL DEFAULT 5,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS lesson_completions (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, lesson_id)
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain_id INTEGER NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      qtype TEXT NOT NULL CHECK (qtype IN ('mcq', 'short', 'flag')),
      prompt TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '[]',
      answer_text TEXT NOT NULL,
      explanation TEXT NOT NULL,
      hint TEXT NOT NULL DEFAULT '',
      points INTEGER NOT NULL DEFAULT 10,
      approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS question_solves (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      points_awarded INTEGER NOT NULL DEFAULT 0,
      solved_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS coding_labs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain_id INTEGER NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      prompt TEXT NOT NULL,
      starter_code TEXT NOT NULL,
      test_cases_json TEXT NOT NULL,
      badge_name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS lab_completions (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lab_id INTEGER NOT NULL REFERENCES coding_labs(id) ON DELETE CASCADE,
      badge_name TEXT NOT NULL,
      completed_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, lab_id)
    );

    CREATE TABLE IF NOT EXISTS project_ideas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain_id INTEGER NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'Intermediate',
      tags TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      domain_id INTEGER NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      repo_url TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS project_likes (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, project_id)
    );

    CREATE TABLE IF NOT EXISTS project_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const count = (db.prepare(`SELECT COUNT(*) AS c FROM domains`).get() as { c: number }).c;
  if (count > 0) return;

  EIGHT_DOMAINS.forEach((d, idx) => {
    const domRes = db
      .prepare(`INSERT INTO domains (slug, short_name, name, description, accent, sort_order) VALUES (?, ?, ?, ?, ?, ?)`)
      .run(d.slug, d.shortName, d.name, d.description, d.accent, idx + 1);
    const domainId = Number(domRes.lastInsertRowid);

    d.lessons.forEach((l, lIdx) => {
      db.prepare(`INSERT INTO lessons (domain_id, title, summary, content, points, sort_order) VALUES (?, ?, ?, ?, 5, ?)`).run(
        domainId,
        l.title,
        l.summary,
        l.content,
        lIdx + 1
      );
    });

    d.questions.forEach((q) => {
      db.prepare(
        `INSERT INTO questions (domain_id, title, qtype, prompt, options_json, answer_text, explanation, hint, points, approved)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
      ).run(domainId, q.title, q.qtype, q.prompt, JSON.stringify(q.options), q.answer, q.explanation, q.hint, q.points);
    });

    d.ideas.forEach((idea) => {
      db.prepare(`INSERT INTO project_ideas (domain_id, title, summary, difficulty, tags) VALUES (?, ?, ?, ?, ?)`).run(
        domainId,
        idea.title,
        idea.summary,
        idea.difficulty,
        idea.tags
      );
    });

    const lab = d.codingLab;
    db.prepare(
      `INSERT INTO coding_labs (domain_id, slug, title, prompt, starter_code, test_cases_json, badge_name, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(domainId, lab.slug, lab.title, lab.prompt, lab.starterCode, JSON.stringify(lab.testCases), lab.badgeName, idx + 1);
  });

  // Seed one community project if learner exists
  const learner = db.prepare(`SELECT id FROM users WHERE role IN ('student', 'researcher') LIMIT 1`).get() as { id: number } | undefined;
  const firstDom = db.prepare(`SELECT id FROM domains LIMIT 1`).get() as { id: number } | undefined;
  if (learner && firstDom) {
    db.prepare(
      `INSERT INTO projects (user_id, domain_id, title, summary, repo_url, tags)
       VALUES (?, ?, 'Aegis CLI Budget & Audit Tool', 'Clean Python + SQLite CLI tracker with CSV export and input validation.', 'https://github.com/example/aegis-cli', 'python,sqlite,cli')`
    ).run(learner.id, firstDom.id);
  }
}
