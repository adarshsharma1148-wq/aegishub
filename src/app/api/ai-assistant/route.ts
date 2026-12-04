import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

interface AiReply {
  answer: string;
  links?: Array<{ label: string; href: string }>;
}

export async function POST(req: Request) {
  const { question } = await req.json();
  const q = String(question || "").trim().toLowerCase();
  const user = await getSessionUser();
  const db = getDb();

  if (!q) {
    return NextResponse.json({
      answer: "Ask me anything about AegisHub — programs, scope checks, practice labs, scoring, trust/NDA, SOC alerts, or hiring.",
      links: [{ label: "Explore Programs", href: "/programs" }],
    });
  }

  const reply = buildTrainedResponse(q, user, db);
  return NextResponse.json(reply);
}

function buildTrainedResponse(
  q: string,
  user: Awaited<ReturnType<typeof getSessionUser>>,
  db: ReturnType<typeof getDb>
): AiReply {
  // 1. User status / personal rank / trust
  if (/(my rank|my status|my score|unlock private|private program|nda|kyc|trust)/.test(q)) {
    if (!user) {
      return {
        answer:
          "You are not signed in yet. Private programs require **KYC Identity Verification**, a signed **Mutual NDA**, and meeting the program's **minimum rank** (e.g., 300 or 500 pts). Sign in via the 1-Click Demo Role Switcher to test immediately.",
        links: [{ label: "Sign In / Demo Roles", href: "/login" }],
      };
    }
    const missing: string[] = [];
    if (!user.identity_verified) missing.push("KYC Identity Check");
    if (!user.nda_signed) missing.push("Mutual NDA signature");
    const statusText =
      missing.length === 0
        ? `Your account (**${user.name}**, ${user.role}) has **KYC ✓** and **NDA ✓** with **${user.rank} pts** (${user.trust_level} trust). You can access private programs up to your rank!`
        : `Your account (**${user.name}**) currently has **${user.rank} pts** (${user.trust_level}). To unlock private programs, complete: **${missing.join(" + ")}** on your Profile page.`;
    return {
      answer: statusText,
      links: [
        { label: "Open Profile & Trust", href: "/profile" },
        { label: "View Programs", href: "/programs" },
      ],
    };
  }

  // 2. Scoring formula
  if (/(score|scoring|point|formula|bonus|penalty|leaderboard)/.test(q)) {
    return {
      answer:
        "AegisHub uses one unified ranking across all pillars:\n• **Report Points** = `severity_weight × validity + bonus` (Critical=500, High=300, Medium=150, Low=50, Info=15; +25 pts for detailed PoC, +25 pts for actionable fix advice).\n• **Practice Lab Points** = `base × (1 + speed_bonus) - hint_penalty` (each hint deducts 20 pts; fast solves earn up to +50% speed bonus).",
      links: [
        { label: "View Leaderboard", href: "/leaderboard" },
        { label: "Try Practice Labs", href: "/labs" },
      ],
    };
  }

  // 3. Scope checker / out of scope / safety
  if (/(scope|out of scope|safe harbor|legal|blocked|authorized)/.test(q)) {
    return {
      answer:
        "**Authorization First:** Every program defines explicit `in-scope` and `out-of-scope` rules. Before testing any target, use the **Pre-Engagement Scope Checker** on the program's page. Out-of-scope targets are automatically blocked on report submission and recorded in the immutable audit log.",
      links: [{ label: "Open Programs & Scope Checker", href: "/programs" }],
    };
  }

  // 4. Company onboarding / DNS verification / creating programs / triaging
  if (/(company|verify|dns|well-known|onboard|asset|create program|triage|reward)/.test(q)) {
    return {
      answer:
        "For **Companies**:\n1. Go to **Company Security Hub** (`/company`) and onboard your organization.\n2. Add a domain, app, or API asset — AegisHub generates a `dns_txt` or `.well-known` verification token.\n3. Click **Verify DNS** to prove ownership.\n4. Launch a **Bug Bounty**, **Managed Pentest**, or **SOC** program, and triage incoming reports (`triaged` -> `accepted` -> `fixed`) to automatically issue rewards and researcher points.",
      links: [{ label: "Open Company Hub", href: "/company" }],
    };
  }

  // 5. Practice Labs / Terminal / Flags / 5 Domains
  if (/(lab|sandbox|docker|terminal|flag|hint|appsec|pentest|domain|fullstack|software|devops|cloud|ai|ml)/.test(q)) {
    const labCount = (db.prepare(`SELECT COUNT(*) AS c FROM challenges`).get() as { c: number }).c;
    return {
      answer: `There are **${labCount} isolated Practice Labs** across **5 student domains**:\n1. **Cybersecurity** (AppSec, Pentest, SOC)\n2. **Fullstack Dev** (Next.js/API race conditions)\n3. **Software Dev** (Concurrency & deadlock hunts)\n4. **DevOps & Cloud** (Kubernetes RBAC & Terraform S3)\n5. **AI & ML** (RAG prompt injection & guardrails)\n\nInspect the code/logs, run commands in the Sandbox Terminal, and submit the \`AEGIS{...}\` flag to earn rank points.`,
      links: [{ label: "Launch Practice Labs", href: "/labs" }],
    };
  }

  // 6. SOC Workspace / Wazuh / ELK / MITRE
  if (/(soc|wazuh|elk|siem|alert|mitre|incident)/.test(q)) {
    const openAlerts = (db.prepare(`SELECT COUNT(*) AS c FROM soc_alerts WHERE status != 'resolved'`).get() as { c: number }).c;
    return {
      answer: `The **SOC Workspace** streams sanitized Wazuh & ELK alerts mapped to **MITRE ATT&CK** tactics and techniques (currently **${openAlerts}** active alerts). Click any alert to inspect its raw JSON event, claim it, add analyst notes, and update its status (\`investigating\`, \`escalated\`, or \`resolved\`).`,
      links: [{ label: "Open SOC Workspace", href: "/soc" }],
    };
  }

  // 7. Hiring / Jobs
  if (/(hire|job|recruit|offer|talent|candidate)/.test(q)) {
    return {
      answer:
        "Companies can hire for **any CSE role** (**Software Engineer**, **Fullstack Developer**, **DevOps & Cloud Engineer**, **AI / ML Engineer**, or **Cybersecurity Engineer**) directly from the **Leaderboard** (`/leaderboard`) by clicking **Hire** on any candidate. Candidates can **Accept** or **Decline** offers from `/profile`.",
      links: [
        { label: "View Leaderboard", href: "/leaderboard" },
        { label: "My Profile & Offers", href: "/profile" },
      ],
    };
  }

  // 8. Admin / Audit logs / Vetting
  if (/(admin|audit|vet|governance)/.test(q)) {
    return {
      answer:
        "The **Admin Governance Console** (`/admin`) provides platform-wide metrics, one-click user vetting (granting KYC + NDA + Vetted status), and the **Immutable Security Audit Log** tracking every login, scope block, report triage, lab solve, and hire request.",
      links: [{ label: "Open Admin Console", href: "/admin" }],
    };
  }

  // Default role-tailored helpful overview
  const roleHint = user
    ? `You are currently signed in as **${user.name}** (${user.role}).`
    : "Sign in on `/login` using the 1-Click Demo Role Switcher to test Student, Researcher, Company, or Admin views.";

  return {
    answer: `${roleHint}\n\nI'm **AegisAI**, trained on this platform. Ask me about:\n• **Unlocking private programs** (KYC, NDA & rank)\n• **Scoring formulas** (Bug Bounty & Practice Labs)\n• **DNS asset verification & report triage**\n• **Using the Sandbox Terminal & SOC Workspace**`,
    links: [
      { label: "Programs", href: "/programs" },
      { label: "Practice Labs", href: "/labs" },
      { label: "Leaderboard", href: "/leaderboard" },
    ],
  };
}
