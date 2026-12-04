import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDb();

  if (user.role === "company" || user.role === "admin") {
    const requests = db
      .prepare(
        `SELECT h.*, o.name AS org_name, u.name AS candidate_name, u.email AS candidate_email, u.rank AS candidate_rank
         FROM hire_requests h
         JOIN organizations o ON o.id = h.org_id
         JOIN users u ON u.id = h.user_id
         ${user.role === "company" ? "WHERE o.owner_user_id = ?" : ""}
         ORDER BY h.created_at DESC`
      )
      .all(...(user.role === "company" ? [user.id] : []));
    return NextResponse.json({ hireRequests: requests });
  }

  const requests = db
    .prepare(
      `SELECT h.*, o.name AS org_name, o.domain AS org_domain
       FROM hire_requests h
       JOIN organizations o ON o.id = h.org_id
       WHERE h.user_id = ?
       ORDER BY h.created_at DESC`
    )
    .all(user.id);
  return NextResponse.json({ hireRequests: requests });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "company" && user.role !== "admin")) {
    return NextResponse.json({ error: "Company or Admin role required to send hire requests" }, { status: 403 });
  }

  const { orgId, candidateUserId, roleTitle, message, compensation } = await req.json();
  if (!candidateUserId || !roleTitle || !message) {
    return NextResponse.json({ error: "Candidate, role title, and message are required" }, { status: 400 });
  }

  const db = getDb();
  let targetOrgId = Number(orgId);
  if (!targetOrgId) {
    const firstOrg = db
      .prepare(`SELECT id FROM organizations WHERE owner_user_id = ? LIMIT 1`)
      .get(user.id) as { id: number } | undefined;
    if (!firstOrg) {
      return NextResponse.json({ error: "Onboard an organization before sending hire requests" }, { status: 400 });
    }
    targetOrgId = firstOrg.id;
  }

  const res = db
    .prepare(
      `INSERT INTO hire_requests (org_id, user_id, role_title, message, compensation) VALUES (?, ?, ?, ?, ?)`
    )
    .run(targetOrgId, Number(candidateUserId), String(roleTitle).trim(), String(message).trim(), String(compensation || "").trim());

  const id = Number(res.lastInsertRowid);
  logAudit(db, user.id, "hire.requested", "hire_request", id, `Sent hire request to user #${candidateUserId}`);
  return NextResponse.json({ id }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, status } = await req.json();
  if (!["accepted", "declined"].includes(status)) {
    return NextResponse.json({ error: "Status must be accepted or declined" }, { status: 400 });
  }

  const db = getDb();
  const hr = db.prepare(`SELECT * FROM hire_requests WHERE id = ?`).get(Number(id)) as
    | { id: number; user_id: number }
    | undefined;
  if (!hr || hr.user_id !== user.id) {
    return NextResponse.json({ error: "Hire request not found" }, { status: 404 });
  }

  db.prepare(`UPDATE hire_requests SET status = ? WHERE id = ?`).run(status, hr.id);
  logAudit(db, user.id, `hire.${status}`, "hire_request", hr.id, `Candidate ${status} hire request #${hr.id}`);
  return NextResponse.json({ ok: true });
}
