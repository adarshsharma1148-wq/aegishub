import { NextResponse } from "next/server";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to submit answers and earn points" }, { status: 401 });
  }

  const { id } = await context.params;
  const qid = Number(id);
  const { answer } = await req.json();
  const submitted = String(answer || "").trim();

  const db = getDb();
  const q = db.prepare(`SELECT * FROM questions WHERE id = ? AND approved = 1`).get(qid) as
    | { id: number; title: string; answer_text: string; explanation: string; points: number }
    | undefined;

  if (!q) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const isCorrect = submitted.toLowerCase() === q.answer_text.trim().toLowerCase();
  if (!isCorrect) {
    logAudit(db, user.id, "question.wrong", "question", qid, `Wrong attempt on "${q.title}"`);
    return NextResponse.json({ isCorrect: false, pointsAwarded: 0, message: "Incorrect answer. Check the hint and try again!" });
  }

  const existing = db.prepare(`SELECT 1 FROM question_solves WHERE user_id = ? AND question_id = ?`).get(user.id, qid);
  if (!existing) {
    db.prepare(`INSERT INTO question_solves (user_id, question_id, points_awarded) VALUES (?, ?, ?)`).run(
      user.id,
      qid,
      q.points
    );
    recalculateLeaderboard(db);
    logAudit(db, user.id, "question.solved", "question", qid, `Solved "${q.title}" (+${q.points} pts)`);
    return NextResponse.json({
      isCorrect: true,
      pointsAwarded: q.points,
      explanation: q.explanation,
      message: `Correct! +${q.points} points awarded.`,
    });
  }

  return NextResponse.json({
    isCorrect: true,
    pointsAwarded: 0,
    explanation: q.explanation,
    message: "Correct! (Points already earned on first solve.)",
  });
}
