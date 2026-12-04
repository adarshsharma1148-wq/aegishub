import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const db = getDb();
  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") || "global";
  const safeScope = ["global", "bounty", "labs"].includes(scope) ? scope : "global";

  const entries = db
    .prepare(
      `SELECT l.user_id, l.scope, l.points, l.rank,
        u.name, u.role, u.trust_level, u.skills, u.bio, u.identity_verified, u.nda_signed,
        (SELECT COUNT(*) FROM reports r WHERE r.reporter_id = u.id AND r.status IN ('accepted', 'fixed')) AS accepted_reports,
        (SELECT COUNT(DISTINCT s.challenge_id) FROM submissions s WHERE s.user_id = u.id AND s.is_correct = 1) AS labs_solved
       FROM leaderboard_entries l
       JOIN users u ON u.id = l.user_id
       WHERE l.scope = ?
       ORDER BY l.points DESC, u.id ASC`
    )
    .all(safeScope);

  return NextResponse.json({ scope: safeScope, entries });
}
