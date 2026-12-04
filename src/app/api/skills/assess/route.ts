import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { CareerDomainSlug, isValidCareerDomain } from "@/lib/domainWorkspaces";
import { DOMAIN_SKILLS, ensurePhase3Tables } from "@/lib/roadmapDb";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to take skill assessments" }, { status: 401 });
  }

  const { domain: rawDom, skillId, answers } = await req.json();
  const domain: CareerDomainSlug = isValidCareerDomain(rawDom) ? rawDom : "cybersecurity";
  const skill = DOMAIN_SKILLS[domain].find((s) => s.id === skillId);

  if (!skill || !Array.isArray(answers)) {
    return NextResponse.json({ error: "Valid skillId and answers array required" }, { status: 400 });
  }

  let correct = 0;
  skill.quiz.forEach((q, idx) => {
    if (String(answers[idx] || "").trim() === q.answer) {
      correct += 1;
    }
  });

  const scorePct = Math.round((correct / skill.quiz.length) * 100);
  const levelAchieved = scorePct >= 80 ? "advanced" : scorePct >= 50 ? "intermediate" : "beginner";

  const db = getDb();
  ensurePhase3Tables(db);
  db.prepare(
    `INSERT INTO skill_assessments (user_id, domain, skill_id, skill_name, score_pct, level_achieved)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(user.id, domain, skill.id, skill.name, scorePct, levelAchieved);

  logAudit(db, user.id, "skill.assessed", "skill", null, `${domain}/${skill.name}: ${scorePct}% (${levelAchieved})`);

  return NextResponse.json({
    ok: true,
    correct,
    total: skill.quiz.length,
    scorePct,
    levelAchieved,
  });
}
