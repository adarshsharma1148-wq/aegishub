import { NextResponse } from "next/server";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { checkTargetScope, DEFAULT_CVSS, canAccessPrivateProgram } from "@/lib/security";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const url = new URL(req.url);
  const mine = url.searchParams.get("mine") === "1";

  let query = `
    SELECT r.*, p.title AS program_title, p.mode AS program_mode, o.name AS org_name, o.owner_user_id,
      u.name AS reporter_name, u.email AS reporter_email,
      rw.amount AS reward_amount, rw.status AS reward_status
    FROM reports r
    JOIN programs p ON p.id = r.program_id
    JOIN organizations o ON o.id = p.org_id
    JOIN users u ON u.id = r.reporter_id
    LEFT JOIN rewards rw ON rw.report_id = r.id
  `;

  if (user.role === "admin" && !mine) {
    query += ` ORDER BY r.created_at DESC`;
    return NextResponse.json({ reports: db.prepare(query).all() });
  }

  if (user.role === "company" && !mine) {
    query += ` WHERE o.owner_user_id = ? ORDER BY r.created_at DESC`;
    return NextResponse.json({ reports: db.prepare(query).all(user.id) });
  }

  query += ` WHERE r.reporter_id = ? ORDER BY r.created_at DESC`;
  return NextResponse.json({ reports: db.prepare(query).all(user.id) });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to submit a vulnerability report" }, { status: 401 });
  }

  const body = await req.json();
  const { programId, title, assetValue, severity, description, proof, suggestedFix } = body;

  if (!programId || !title || !assetValue || !severity || !description || !proof || !suggestedFix) {
    return NextResponse.json({ error: "All report fields including proof and suggested fix are required" }, { status: 400 });
  }

  const db = getDb();
  const program = db.prepare(`SELECT * FROM programs WHERE id = ?`).get(Number(programId)) as
    | { id: number; visibility: string; min_rank: number; scope: string; out_of_scope: string; status: string }
    | undefined;

  if (!program || program.status !== "active") {
    return NextResponse.json({ error: "Program not found or not active" }, { status: 404 });
  }

  if (program.visibility === "private") {
    const member = db
      .prepare(`SELECT status FROM program_members WHERE program_id = ? AND user_id = ?`)
      .get(program.id, user.id) as { status: string } | undefined;
    if (member?.status !== "active") {
      const access = canAccessPrivateProgram(user, program.min_rank);
      if (!access.allowed) {
        return NextResponse.json(
          { error: `Private program access denied: ${access.reasons.join("; ")}` },
          { status: 403 }
        );
      }
    }
  }

  // Enforce Authorization First & Scope Checker
  const scopeCheck = checkTargetScope(
    String(assetValue),
    JSON.parse(program.scope || "[]"),
    JSON.parse(program.out_of_scope || "[]")
  );
  if (!scopeCheck.inScope) {
    logAudit(
      db,
      user.id,
      "report.blocked_out_of_scope",
      "program",
      program.id,
      `Blocked report on "${assetValue}": ${scopeCheck.reason}`
    );
    return NextResponse.json({ error: scopeCheck.reason, blocked: true }, { status: 400 });
  }

  const sev = ["critical", "high", "medium", "low", "info"].includes(severity) ? severity : "medium";
  const cvss = DEFAULT_CVSS[sev] ?? 5.0;

  const res = db
    .prepare(
      `INSERT INTO reports (program_id, reporter_id, title, asset_value, severity, description, proof, suggested_fix, cvss_score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      program.id,
      user.id,
      String(title).trim(),
      String(assetValue).trim(),
      sev,
      String(description).trim(),
      String(proof).trim(),
      String(suggestedFix).trim(),
      cvss
    );

  const reportId = Number(res.lastInsertRowid);
  logAudit(db, user.id, "report.submitted", "report", reportId, `Submitted ${sev} report on ${assetValue}`);
  recalculateLeaderboard(db);

  return NextResponse.json({ id: reportId, status: "new" }, { status: 201 });
}
