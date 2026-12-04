export type CareerDomainSlug =
  | "cybersecurity"
  | "devops"
  | "ai-ml"
  | "software-development"
  | "fullstack";

export interface DomainWorkspaceSpec {
  slug: CareerDomainSlug;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  skillsCovered: string[];
  careers: string[];
  technologies: string[];
  categories: string[];
  tools: string[];
  labs: string[];
  projects: string[];
  trackLink: string;
  dailyChallenge: { title: string; prompt: string; ctaHref: string };
}

export const CAREER_DOMAINS: Record<CareerDomainSlug, DomainWorkspaceSpec> = {
  cybersecurity: {
    slug: "cybersecurity",
    title: "Cybersecurity",
    shortTitle: "Cybersecurity",
    tagline: "Offensive, Defensive, SOC & AppSec Operating Environment",
    description:
      "Master networking, Linux/Windows internals, OWASP Top 10, penetration testing, digital forensics, and live SIEM/SOC incident response in authorized sandboxes.",
    accentColor: "text-emerald-400",
    accentBg: "bg-emerald-500/15",
    accentBorder: "border-emerald-500/35",
    skillsCovered: ["OWASP Top 10", "Penetration Testing", "SOC & SIEM", "Cryptography", "Digital Forensics"],
    careers: [
      "SOC Analyst",
      "Penetration Tester",
      "Security Engineer",
      "Cloud Security Engineer",
      "Digital Forensics Analyst",
      "Application Security Engineer",
    ],
    technologies: ["Kali Linux", "Wireshark", "Nmap", "Burp Suite", "Metasploit", "Splunk", "Wazuh", "Autopsy", "Ghidra", "OWASP ZAP"],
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
    tools: ["Kali Linux", "Wireshark", "Nmap", "Burp Suite", "Metasploit", "Splunk", "Wazuh", "Autopsy", "Ghidra", "OWASP ZAP"],
    labs: ["Networking & Packet Labs", "Linux CLI Challenges", "CTF Challenges", "Web Security Testing", "Wazuh Log Analysis", "Vulnerability Assessment", "Digital Forensics"],
    projects: ["Network Vulnerability Scanner", "Password Strength Analyser", "SIEM Dashboard", "Phishing Detection System", "Incident Response Automation", "Security Report Generator"],
    trackLink: "/tracks/cybersecurity",
    dailyChallenge: {
      title: "Analyze Wazuh Kerberoast Alert",
      prompt: "Inspect EventID 4769 (RC4 0x17) and decode the encoded PowerShell payload in our isolated SOC sandbox.",
      ctaHref: "/labs/soc-kerberoast-triage",
    },
  },
  devops: {
    slug: "devops",
    title: "DevOps & Cloud Computing",
    shortTitle: "DevOps & Cloud",
    tagline: "Containers, Kubernetes, CI/CD, IaC & Site Reliability Environment",
    description:
      "Build automated deployment pipelines, containerize microservices with Docker, orchestrate Kubernetes clusters, and codify cloud infrastructure with Terraform.",
    accentColor: "text-amber-400",
    accentBg: "bg-amber-500/15",
    accentBorder: "border-amber-500/35",
    skillsCovered: ["Docker & Kubernetes", "CI/CD Pipelines", "Terraform & Ansible", "AWS / Azure / GCP", "Monitoring & SRE"],
    careers: ["DevOps Engineer", "Cloud Engineer", "Site Reliability Engineer", "Platform Engineer", "Cloud Architect"],
    technologies: ["Docker", "Kubernetes", "GitHub Actions", "Jenkins", "Terraform", "Ansible", "AWS", "Azure", "GCP", "Prometheus"],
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
    tools: ["Docker", "kubectl", "Terraform", "Ansible", "GitHub Actions", "Jenkins", "Prometheus", "Grafana"],
    labs: ["Docker Containerisation", "CI/CD Pipeline Creation", "Cloud Deployment", "Kubernetes Management", "Infrastructure Automation", "Server Monitoring", "Application Scaling"],
    projects: ["Automated Deployment Pipeline", "Cloud-Hosted Web App", "Kubernetes Cluster", "Infrastructure Automation System", "Monitoring Dashboard", "Automated Backup System"],
    trackLink: "/tracks/cloud-devops",
    dailyChallenge: {
      title: "Audit Kubernetes RBAC & S3 ACL Drift",
      prompt: "Eliminate wildcard secret permissions and fix public-read Terraform S3 backup policies.",
      ctaHref: "/labs/devops-k8s-iam-drift",
    },
  },
  "ai-ml": {
    slug: "ai-ml",
    title: "Artificial Intelligence & Machine Learning",
    shortTitle: "AI & ML",
    tagline: "Deep Learning, LLMs, RAG Pipelines, Vector DBs & MLOps Environment",
    description:
      "Train and evaluate ML/DL models, master NLP & Computer Vision, build production RAG pipelines with vector databases, and enforce LLM safety guardrails.",
    accentColor: "text-pink-400",
    accentBg: "bg-pink-500/15",
    accentBorder: "border-pink-500/35",
    skillsCovered: ["Python & Math", "PyTorch & TensorFlow", "LLMs & RAG", "NLP & Vision", "MLOps"],
    careers: ["Machine Learning Engineer", "AI Engineer", "Data Scientist", "NLP Engineer", "Computer Vision Engineer", "Generative AI Engineer", "MLOps Engineer"],
    technologies: ["Python", "PyTorch", "TensorFlow", "Scikit-learn", "Hugging Face", "MLflow", "LangChain", "LlamaIndex", "Jupyter"],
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
    tools: ["Jupyter Notebook", "Google Colab", "PyTorch", "TensorFlow", "Scikit-learn", "Hugging Face", "MLflow", "LangChain", "LlamaIndex"],
    labs: ["Data Cleaning", "Model Training", "Model Evaluation", "Neural Network Implementation", "NLP Experiments", "Computer Vision Exercises", "RAG Implementation", "Model Deployment"],
    projects: ["House Price Prediction", "Spam Classifier", "Image Classification", "AI Chatbot", "RAG Document Assistant", "Recommendation Engine", "AI Automation System"],
    trackLink: "/tracks/ai-machine-learning",
    dailyChallenge: {
      title: "Evaluate Imbalanced Fraud Classifier (F1 & Pipeline)",
      prompt: "Prevent train-test scaler leakage and compute Precision, Recall, and F1 on a scikit-learn classification pipeline.",
      ctaHref: "/challenges?domain=ai-ml",
    },
  },
  "software-development": {
    slug: "software-development",
    title: "Software Development",
    shortTitle: "Software Dev",
    tagline: "Algorithms, System Design, OOP, Concurrency & Clean Architecture",
    description:
      "Build rock-solid software systems in C++, Java, Python, and TypeScript with mastery over DSA, SOLID principles, design patterns, databases, and automated testing.",
    accentColor: "text-indigo-400",
    accentBg: "bg-indigo-500/15",
    accentBorder: "border-indigo-500/35",
    skillsCovered: ["DSA & Problem Solving", "OOP & Design Patterns", "System Design", "SQL & Databases", "Testing & Concurrency"],
    careers: ["Software Engineer", "Backend Developer", "Application Developer", "Systems Programmer", "Software Architect", "QA Automation Engineer"],
    technologies: ["C / C++", "Java", "Python", "JavaScript", "SQL", "Git", "REST APIs", "Unit Testing"],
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
    tools: ["VS Code", "Git", "GDB / Profilers", "JUnit / PyTest", "PostgreSQL", "Postman"],
    labs: ["Coding Exercises", "Algorithm Challenges", "Debugging & Memory Leaks", "Database Exercises", "API Development", "Testing Exercises", "System Design Challenges"],
    projects: ["Library Management System", "Banking Application", "Inventory Management System", "Employee Management Software", "REST API", "Real-Time Chat App", "Scalable Backend"],
    trackLink: "/tracks/data-structures-algorithms",
    dailyChallenge: {
      title: "Resolve Thread-Safe LRU Deadlock",
      prompt: "Trace an AB-BA lock-ordering deadlock and restore O(1) cache performance.",
      ctaHref: "/labs/software-lru-concurrency",
    },
  },
  fullstack: {
    slug: "fullstack",
    title: "Full-stack Development",
    shortTitle: "Full-stack Dev",
    tagline: "Modern Frontend, Scalable Backend, Databases & Cloud Deployment",
    description:
      "Ship end-to-end production web apps using React, Next.js, TypeScript, Tailwind CSS, Node.js/FastAPI, PostgreSQL/MongoDB/Redis, and CI/CD deployment.",
    accentColor: "text-cyan-400",
    accentBg: "bg-cyan-500/15",
    accentBorder: "border-cyan-500/35",
    skillsCovered: ["React & Next.js", "TypeScript & Tailwind", "Node / FastAPI", "Postgres / Mongo / Redis", "Auth & Deployment"],
    careers: ["Frontend Developer", "Backend Developer", "Full-stack Developer", "Web Application Developer", "SaaS Developer"],
    technologies: ["HTML/CSS", "TypeScript", "React", "Next.js", "Tailwind CSS", "Node.js", "FastAPI", "PostgreSQL", "Redis", "Docker"],
    categories: [
      "Frontend: HTML, CSS, JS, TypeScript",
      "Frontend: React, Next.js, Tailwind, UI/UX, Figma",
      "Backend: Node.js, Express, FastAPI, Django",
      "Backend: REST APIs, GraphQL, Auth & AuthZ",
      "Database: PostgreSQL, MySQL, MongoDB, Redis",
      "Deploy: Git, Testing, Docker, CI/CD, Vercel, Render, AWS",
      "Web Application Security",
    ],
    tools: ["Next.js", "React", "Tailwind CSS", "Figma", "Node.js", "FastAPI", "PostgreSQL", "Redis", "Docker", "Render / Vercel"],
    labs: ["API Race Condition Fix", "GraphQL N+1 & CORS Lab", "Browser Web Worker JS Lab", "Auth & Session Lab"],
    projects: ["Portfolio Website", "Authentication System", "E-Commerce Application", "Real-Time Messaging App", "Task Management App", "Social Network", "Complete SaaS App"],
    trackLink: "/tracks/web-development",
    dailyChallenge: {
      title: "Fix Checkout API Race Condition",
      prompt: "Eliminate concurrent double-spend in a Next.js + SQLite/Postgres checkout route.",
      ctaHref: "/labs/fullstack-race-checkout",
    },
  },
};

export const CAREER_DOMAIN_LIST = Object.values(CAREER_DOMAINS);

export function isValidCareerDomain(slug: string | null | undefined): slug is CareerDomainSlug {
  return Boolean(slug && slug in CAREER_DOMAINS);
}
