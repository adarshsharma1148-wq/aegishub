import { NextResponse } from "next/server";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { calculateReportPoints } from "@/lib/security";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || (user.role !== "company" && user.role !== "admin")) {
    return NextResponse.json({ error: "Company or Admin triage role required" }, { status: 403 });
  }

  const { id } = await context.params;
  const { status, severity, rewardAmount } = await req.json();
  const validStatuses = ["new", "triaged", "accepted", "duplicate", "rejected", "fixed"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const db = getDb();
  const report = db
    .prepare(
      `SELECT r.*, p.reward_table, o.owner_user_id
       FROM reports r
       JOIN programs p ON p.id = r.program_id
       JOIN organizations o ON o.id = p.org_id
       WHERE r.id = ?`
    )
    .get(Number(id)) as
    | {
        id: number;
        reporter_id: number;
        severity: string;
        proof: string;
        suggested_fix: string;
        reward_table: string;
        owner_user_id: number;
      }
    | undefined;

  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }
  if (user.role === "company" && report.owner_user_id !== user.id) {
    return NextResponse.json({ error: "Unauthorized for this organization's report" }, { status: 403 });
  }

  const nextSeverity = severity || report.severity;
  const { bonus } = calculateReportPoints({
    severity: nextSeverity,
    status,
    proof: report.proof,
    suggestedFix: report.suggested_fix,
  });

  db.prepare(
    `UPDATE reports SET status = ?, severity = ?, bonus_points = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(status, nextSeverity, bonus, report.id);

  // Create or update reward when accepted/fixed
  if (status === "accepted" || status === "fixed") {
    const rewardTable = JSON.parse(report.reward_table || "{}") as Record<string, number>;
    const amt = Number(rewardAmount ?? rewardTable[nextSeverity] ?? 250);
    const existingReward = db.prepare(`SELECT id FROM rewards WHERE report_id = ?`).get(report.id) as
      | { id: number }
      | undefined;

    if (!existingReward && amt > 0) {
      db.prepare(`INSERT INTO rewards (report_id, user_id, amount, status) VALUES (?, ?, ?, ?)`).run(
        report.id,
        report.reporter_id,
        amt,
        status === "fixed" ? "paid" : "approved"
      );
      if (status === "fixed") {
        db.prepare(`UPDATE rewards SET paid_at = datetime('now') WHERE report_id = ?`).run(report.id);
      }
    } else if (existingReward && status === "fixed") {
      db.prepare(`UPDATE rewards SET status = 'paid', paid_at = datetime('now') WHERE report_id = ?`).run(report.id);
    }
  }

  recalculateLeaderboard(db);
  logAudit(db, user.id, "report.triaged", "report", report.id, `Updated status to ${status} (${nextSeverity})`);

  return NextResponse.json({ ok: true, status, bonus });
}
