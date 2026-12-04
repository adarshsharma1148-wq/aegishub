import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canAccessPrivateProgram } from "@/lib/security";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const db = getDb();
  const user = await getSessionUser();

  const row = db
    .prepare(
      `SELECT p.*, o.name AS org_name, o.domain AS org_domain, o.verified AS org_verified
       FROM programs p JOIN organizations o ON o.id = p.org_id WHERE p.id = ?`
    )
    .get(Number(id)) as Record<string, unknown> | undefined;

  if (!row) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  let access = { allowed: true, reasons: [] as string[] };
  if (row.visibility === "private") {
    if (!user) {
      access = { allowed: false, reasons: ["Sign in required for private programs"] };
    } else {
      const member = db
        .prepare(`SELECT status FROM program_members WHERE program_id = ? AND user_id = ?`)
        .get(Number(row.id), user.id) as { status: string } | undefined;
      if (member?.status !== "active") {
        access = canAccessPrivateProgram(user, Number(row.min_rank));
      }
    }
  }

  const reports = db
    .prepare(
      `SELECT r.id, r.title, r.asset_value, r.severity, r.status, r.cvss_score, r.created_at, u.name AS reporter_name
       FROM reports r JOIN users u ON u.id = r.reporter_id
       WHERE r.program_id = ?
       ORDER BY r.created_at DESC`
    )
    .all(Number(id));

  return NextResponse.json({
    program: {
      ...row,
      scope: JSON.parse(String(row.scope || "[]")),
      out_of_scope: JSON.parse(String(row.out_of_scope || "[]")),
      reward_table: JSON.parse(String(row.reward_table || "{}")),
      access,
    },
    reports,
  });
}
