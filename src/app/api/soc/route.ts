import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const alerts = db
    .prepare(
      `SELECT a.*, o.name AS org_name, u.name AS assigned_name
       FROM soc_alerts a
       JOIN organizations o ON o.id = a.org_id
       LEFT JOIN users u ON u.id = a.assigned_to
       ORDER BY CASE a.severity WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END, a.created_at DESC`
    )
    .all();

  return NextResponse.json({ alerts });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to triage SOC alerts" }, { status: 401 });
  }

  const { alertId, status, resolutionNotes, assignSelf } = await req.json();
  const valid = ["open", "investigating", "escalated", "resolved"];
  if (!alertId || !valid.includes(status)) {
    return NextResponse.json({ error: "Valid alertId and status required" }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare(`SELECT id FROM soc_alerts WHERE id = ?`).get(Number(alertId));
  if (!existing) {
    return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  }

  if (assignSelf) {
    db.prepare(`UPDATE soc_alerts SET status = ?, resolution_notes = ?, assigned_to = ? WHERE id = ?`).run(
      status,
      String(resolutionNotes || ""),
      user.id,
      Number(alertId)
    );
  } else {
    db.prepare(`UPDATE soc_alerts SET status = ?, resolution_notes = ? WHERE id = ?`).run(
      status,
      String(resolutionNotes || ""),
      Number(alertId)
    );
  }

  logAudit(db, user.id, "soc.alert_triaged", "soc_alert", Number(alertId), `Alert #${alertId} -> ${status}`);
  return NextResponse.json({ ok: true });
}
