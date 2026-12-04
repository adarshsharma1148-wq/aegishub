import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const user = await getSessionUser();
  const domains = db.prepare(`SELECT * FROM domains ORDER BY sort_order ASC`).all() as Array<Record<string, unknown>>;

  const enriched = domains.map((d) => {
    const domId = Number(d.id);
    const totalLessons = (db.prepare(`SELECT COUNT(*) AS c FROM lessons WHERE domain_id = ?`).get(domId) as { c: number }).c;
    const totalQuestions = (db.prepare(`SELECT COUNT(*) AS c FROM questions WHERE domain_id = ? AND approved = 1`).get(domId) as { c: number }).c;
    let doneLessons = 0;
    let doneQuestions = 0;
    if (user) {
      doneLessons = (
        db
          .prepare(`SELECT COUNT(*) AS c FROM lesson_completions lc JOIN lessons l ON l.id = lc.lesson_id WHERE lc.user_id = ? AND l.domain_id = ?`)
          .get(user.id, domId) as { c: number }
      ).c;
      doneQuestions = (
        db
          .prepare(`SELECT COUNT(*) AS c FROM question_solves qs JOIN questions q ON q.id = qs.question_id WHERE qs.user_id = ? AND q.domain_id = ?`)
          .get(user.id, domId) as { c: number }
      ).c;
    }
    const pct = Math.round(((doneLessons + doneQuestions) / Math.max(1, totalLessons + totalQuestions)) * 100);
    return {
      ...d,
      totalLessons,
      totalQuestions,
      doneLessons,
      doneQuestions,
      progressPct: pct,
    };
  });

  return NextResponse.json({ domains: enriched });
}
