import { NextResponse } from "next/server";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { isValidCareerDomain } from "@/lib/domainWorkspaces";
import { DAILY_CHALLENGES, ensurePhase4Tables } from "@/lib/projectCentreDb";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  const url = new URL(req.url);
  const rawDom = url.searchParams.get("domain") || user?.primary_domain || "";
  const activeDomain = isValidCareerDomain(rawDom) ? rawDom : "";

  const db = getDb();
  ensurePhase4Tables(db);
  const today = todayIso();

  const completedIds = new Set<string>();
  let totalCompleted = 0;

  if (user) {
    const rows = db
      .prepare(`SELECT challenge_id FROM daily_challenge_completions WHERE user_id = ? AND challenge_date = ?`)
      .all(user.id, today) as Array<{ challenge_id: string }>;
    rows.forEach((r) => completedIds.add(r.challenge_id));
    totalCompleted = (
      db.prepare(`SELECT COUNT(*) AS c FROM daily_challenge_completions WHERE user_id = ?`).get(user.id) as { c: number }
    ).c;
  }

  const filtered = activeDomain ? DAILY_CHALLENGES.filter((c) => c.domain === activeDomain) : DAILY_CHALLENGES;

  const challenges = filtered.map((c) => {
    const completed = completedIds.has(c.id);
    return {
      id: c.id,
      domain: c.domain,
      title: c.title,
      prompt: c.prompt,
      hint: c.hint,
      points: c.points,
      labHref: c.labHref,
      completed,
      explanation: completed ? c.explanation : null,
    };
  });

  return NextResponse.json({ today, activeDomain, challenges, totalCompleted });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to complete daily challenges" }, { status: 401 });
  }

  const { challengeId, answer } = await req.json();
  const spec = DAILY_CHALLENGES.find((c) => c.id === challengeId);
  if (!spec) {
    return NextResponse.json({ error: "Daily challenge not found" }, { status: 404 });
  }

  const submitted = String(answer || "").trim().toLowerCase();
  if (submitted !== spec.answer.trim().toLowerCase()) {
    return NextResponse.json({ isCorrect: false, message: "Not quite right. Check the hint and try again!" });
  }

  const db = getDb();
  ensurePhase4Tables(db);
  const today = todayIso();

  const existing = db
    .prepare(`SELECT 1 FROM daily_challenge_completions WHERE user_id = ? AND challenge_date = ? AND challenge_id = ?`)
    .get(user.id, today, spec.id);

  if (!existing) {
    try {
      db.prepare(
        `INSERT INTO daily_challenge_completions (user_id, challenge_date, domain, challenge_id, points_awarded)
         VALUES (?, ?, ?, ?, ?)`
      ).run(user.id, today, spec.domain, spec.id, spec.points);
    } catch {
      // Fallback if existing table had 3-column PK (user_id, challenge_date, domain)
      db.prepare(
        `INSERT OR IGNORE INTO daily_challenge_completions (user_id, challenge_date, domain, challenge_id, points_awarded)
         VALUES (?, ?, ?, ?, ?)`
      ).run(user.id, today, `${spec.domain}:${spec.id}`, spec.id, spec.points);
    }
    recalculateLeaderboard(db);
    logAudit(db, user.id, "daily_challenge.solved", "daily_challenge", null, `${spec.id}: +${spec.points} pts`);
  }

  return NextResponse.json({
    isCorrect: true,
    pointsAwarded: existing ? 0 : spec.points,
    explanation: spec.explanation,
    message: existing ? "Already completed today!" : `Challenge solved! +${spec.points} points awarded.`,
  });
}
