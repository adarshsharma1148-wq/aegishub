import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const user = await getSessionUser();

  const challenges = db
    .prepare(
      `SELECT id, slug, title, module, domain, difficulty, description, lab_image, base_points, created_at
       FROM challenges ORDER BY id ASC`
    )
    .all() as Array<Record<string, unknown>>;

  const solvedIds = new Set<number>();
  if (user) {
    const subs = db
      .prepare(`SELECT DISTINCT challenge_id FROM submissions WHERE user_id = ? AND is_correct = 1`)
      .all(user.id) as Array<{ challenge_id: number }>;
    subs.forEach((s) => solvedIds.add(s.challenge_id));
  }

  return NextResponse.json({
    labs: challenges.map((c) => ({
      ...c,
      solved: solvedIds.has(Number(c.id)),
    })),
  });
}
