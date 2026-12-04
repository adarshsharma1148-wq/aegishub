import { NextResponse } from "next/server";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { calculatePracticePoints, hashFlag } from "@/lib/security";

export async function POST(req: Request, context: { params: Promise<{ slug: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to submit lab flags and earn points" }, { status: 401 });
  }

  const { slug } = await context.params;
  const { flag, hintsUsed, timeTakenSec } = await req.json();

  if (!flag) {
    return NextResponse.json({ error: "Flag is required" }, { status: 400 });
  }

  const db = getDb();
  const challenge = db
    .prepare(`SELECT id, title, flag_hash, base_points FROM challenges WHERE slug = ?`)
    .get(slug) as { id: number; title: string; flag_hash: string; base_points: number } | undefined;

  if (!challenge) {
    return NextResponse.json({ error: "Lab not found" }, { status: 404 });
  }

  const submittedHash = hashFlag(String(flag));
  const isCorrect = submittedHash === challenge.flag_hash;

  const pointsAwarded = isCorrect
    ? calculatePracticePoints({
        basePoints: challenge.base_points,
        timeTakenSec: Number(timeTakenSec || 180),
        hintsUsed: Number(hintsUsed || 0),
      })
    : 0;

  db.prepare(
    `INSERT INTO submissions (user_id, challenge_id, is_correct, points_awarded, hints_used, time_taken_sec)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(user.id, challenge.id, isCorrect ? 1 : 0, pointsAwarded, Number(hintsUsed || 0), Number(timeTakenSec || 180));

  if (isCorrect) {
    recalculateLeaderboard(db);
    logAudit(db, user.id, "lab.solved", "challenge", challenge.id, `Solved "${challenge.title}" (+${pointsAwarded} pts)`);
  }

  return NextResponse.json({
    isCorrect,
    pointsAwarded,
    message: isCorrect
      ? `Flag verified! You earned ${pointsAwarded} practice points.`
      : "Incorrect flag. Inspect the lab artifacts and try again.",
  });
}
