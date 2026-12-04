import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

const SLUG_TO_PROGRAM_DOMAIN: Record<string, string> = {
  "cybersecurity": "cybersec",
  "web-development": "fullstack",
  "programming-fundamentals": "software",
  "data-structures-algorithms": "software",
  "databases-sql": "fullstack",
  "systems-networking": "software",
  "cloud-devops": "devops",
  "ai-machine-learning": "aiml",
};

export async function GET(_req: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const db = getDb();
  const user = await getSessionUser();

  const domain = db.prepare(`SELECT * FROM domains WHERE slug = ?`).get(slug) as Record<string, unknown> | undefined;
  if (!domain) {
    return NextResponse.json({ error: "Domain not found" }, { status: 404 });
  }
  const domId = Number(domain.id);

  const lessonsRaw = db
    .prepare(`SELECT * FROM lessons WHERE domain_id = ? ORDER BY sort_order ASC`)
    .all(domId) as Array<Record<string, unknown>>;
  const questionsRaw = db
    .prepare(`SELECT * FROM questions WHERE domain_id = ? AND approved = 1 ORDER BY id ASC`)
    .all(domId) as Array<Record<string, unknown>>;
  const ideas = db.prepare(`SELECT * FROM project_ideas WHERE domain_id = ?`).all(domId);
  const codingLabRaw = db
    .prepare(`SELECT * FROM coding_labs WHERE domain_id = ? ORDER BY sort_order ASC LIMIT 1`)
    .get(domId) as Record<string, unknown> | undefined;

  const doneLessonIds = new Set<number>();
  const solvedQIds = new Set<number>();
  let labBadgeEarned = false;

  if (user) {
    (db.prepare(`SELECT lesson_id FROM lesson_completions WHERE user_id = ?`).all(user.id) as Array<{ lesson_id: number }>).forEach(
      (r) => doneLessonIds.add(r.lesson_id)
    );
    (db.prepare(`SELECT question_id FROM question_solves WHERE user_id = ?`).all(user.id) as Array<{ question_id: number }>).forEach(
      (r) => solvedQIds.add(r.question_id)
    );
    if (codingLabRaw) {
      labBadgeEarned = Boolean(
        db.prepare(`SELECT 1 FROM lab_completions WHERE user_id = ? AND lab_id = ?`).get(user.id, Number(codingLabRaw.id))
      );
    }
  }

  const progDomain = SLUG_TO_PROGRAM_DOMAIN[slug] || "cybersec";
  const programs = (
    db
      .prepare(
        `SELECT p.id, p.title, p.description, p.mode, p.reward_table, o.name AS org_name
         FROM programs p JOIN organizations o ON o.id = p.org_id
         WHERE p.domain = ? AND p.status = 'active'`
      )
      .all(progDomain) as Array<Record<string, unknown>>
  ).map((p) => ({ ...p, reward_table: JSON.parse(String(p.reward_table || "{}")) }));

  const interactiveLabs = db
    .prepare(`SELECT id, slug, title, difficulty, description, base_points FROM challenges WHERE domain = ?`)
    .all(progDomain);

  return NextResponse.json({
    domain,
    lessons: lessonsRaw.map((l) => ({ ...l, completed: doneLessonIds.has(Number(l.id)) })),
    questions: questionsRaw.map((q) => {
      const solved = solvedQIds.has(Number(q.id));
      return {
        id: q.id,
        title: q.title,
        qtype: q.qtype,
        prompt: q.prompt,
        options: JSON.parse(String(q.options_json || "[]")),
        hint: q.hint,
        points: q.points,
        solved,
        explanation: solved ? q.explanation : null,
      };
    }),
    codingLab: codingLabRaw
      ? {
          ...codingLabRaw,
          test_cases: JSON.parse(String(codingLabRaw.test_cases_json || "[]")),
          completed: labBadgeEarned,
        }
      : null,
    ideas,
    programs,
    interactiveLabs,
  });
}
