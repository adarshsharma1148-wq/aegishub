import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  href: string;
  tone: "info" | "success" | "warn";
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ notifications: [] });
  }

  const db = getDb();
  const items: NotificationItem[] = [];

  if (user.role === "student" || user.role === "researcher") {
    const pendingHires = db
      .prepare(
        `SELECT h.id, h.role_title, o.name AS org_name
         FROM hire_requests h JOIN organizations o ON o.id = h.org_id
         WHERE h.user_id = ? AND h.status = 'pending' ORDER BY h.id DESC LIMIT 5`
      )
      .all(user.id) as Array<{ id: number; role_title: string; org_name: string }>;

    for (const h of pendingHires) {
      items.push({
        id: `hire-${h.id}`,
        title: `Hire Request from ${h.org_name}`,
        detail: `Role: ${h.role_title}`,
        href: "/profile",
        tone: "success",
      });
    }

    if (!user.identity_verified || !user.nda_signed) {
      items.push({
        id: "trust-gate",
        title: "Unlock Private Programs",
        detail: "Complete KYC & Mutual NDA in your Profile.",
        href: "/profile",
        tone: "warn",
      });
    }

    const recentReports = db
      .prepare(
        `SELECT id, title, status FROM reports WHERE reporter_id = ? AND status IN ('accepted', 'fixed', 'triaged') ORDER BY updated_at DESC LIMIT 3`
      )
      .all(user.id) as Array<{ id: number; title: string; status: string }>;
    for (const r of recentReports) {
      items.push({
        id: `rep-${r.id}`,
        title: `Report ${r.status.toUpperCase()}`,
        detail: r.title,
        href: "/profile",
        tone: "info",
      });
    }
  } else if (user.role === "company") {
    const newReports = db
      .prepare(
        `SELECT r.id, r.title, r.severity FROM reports r
         JOIN programs p ON p.id = r.program_id
         JOIN organizations o ON o.id = p.org_id
         WHERE o.owner_user_id = ? AND r.status = 'new' ORDER BY r.id DESC LIMIT 5`
      )
      .all(user.id) as Array<{ id: number; title: string; severity: string }>;
    for (const r of newReports) {
      items.push({
        id: `crep-${r.id}`,
        title: `New ${r.severity.toUpperCase()} Report`,
        detail: r.title,
        href: "/company",
        tone: "warn",
      });
    }
  } else if (user.role === "admin") {
    const unverifiedOrgs = db
      .prepare(`SELECT COUNT(*) AS c FROM organizations WHERE verified = 0`)
      .get() as { c: number };
    if (unverifiedOrgs.c > 0) {
      items.push({
        id: "adm-orgs",
        title: `${unverifiedOrgs.c} Organization(s) Pending Verification`,
        detail: "Review in Admin Governance Console.",
        href: "/admin",
        tone: "warn",
      });
    }
    const newReports = db.prepare(`SELECT COUNT(*) AS c FROM reports WHERE status = 'new'`).get() as { c: number };
    if (newReports.c > 0) {
      items.push({
        id: "adm-reps",
        title: `${newReports.c} New Report(s) in Queue`,
        detail: "Pending triage review.",
        href: "/company",
        tone: "info",
      });
    }
  }

  return NextResponse.json({ notifications: items });
}
