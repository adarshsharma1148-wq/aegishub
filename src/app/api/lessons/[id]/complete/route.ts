import { NextResponse } from "next/server";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(_req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to complete lessons and earn points" }, { status: 401 });
  }

  const { id } = await context.params;
  const lessonId = Number(id);
  const db = getDb();

  const lesson = db.prepare(`SELECT id, title, points FROM lessons WHERE id = ?`).get(lessonId) as
    | { id: number; title: string; points: number }
    | undefined;
  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const existing = db
    .prepare(`SELECT 1 FROM lesson_completions WHERE user_id = ? AND lesson_id = ?`)
    .get(user.id, lessonId);

  if (existing) {
    return NextResponse.json({ ok: true, alreadyCompleted: true, pointsAwarded: 0, message: "Lesson already completed." });
  }

  db.prepare(`INSERT INTO lesson_completions (user_id, lesson_id) VALUES (?, ?)`).run(user.id, lessonId);
  recalculateLeaderboard(db);
  logAudit(db, user.id, "lesson.completed", "lesson", lessonId, `Completed "${lesson.title}" (+${lesson.points} pts)`);

  return NextResponse.json({
    ok: true,
    alreadyCompleted: false,
    pointsAwarded: lesson.points,
    message: `Lesson completed! +${lesson.points} points awarded.`,
  });
}
