import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { CareerDomainSlug, isValidCareerDomain } from "@/lib/domainWorkspaces";
import { DOMAIN_JOB_ROLES, DOMAIN_ROADMAPS, DOMAIN_SKILLS, ensurePhase3Tables } from "@/lib/roadmapDb";

export async function GET(req: Request) {
  const user = await getSessionUser();
  const url = new URL(req.url);
  const rawDom = url.searchParams.get("domain") || user?.primary_domain || "cybersecurity";
  const domain: CareerDomainSlug = isValidCareerDomain(rawDom) ? rawDom : "cybersecurity";
  const requestedGoal = (url.searchParams.get("goal") || "").trim();

  const db = getDb();
  ensurePhase3Tables(db);

  const jobRoles = DOMAIN_JOB_ROLES[domain];
  let config = {
    experience_level: "beginner",
    career_goal: jobRoles[0].role,
    hours_per_week: 8,
  };
  const completedIds = new Set<string>();
  const latestAssessments = new Map<string, { score_pct: number; level_achieved: string }>();
  let practicalLabCount = 0;

  if (user) {
    const cfg = db
      .prepare(`SELECT experience_level, career_goal, hours_per_week FROM roadmap_configs WHERE user_id = ? AND domain = ?`)
      .get(user.id, domain) as typeof config | undefined;
    if (cfg) config = cfg;

    const doneRows = db
      .prepare(`SELECT milestone_id FROM roadmap_milestone_completions WHERE user_id = ? AND domain = ?`)
      .all(user.id, domain) as Array<{ milestone_id: string }>;
    doneRows.forEach((r) => completedIds.add(r.milestone_id));

    const assessRows = db
      .prepare(
        `SELECT skill_id, score_pct, level_achieved FROM skill_assessments
         WHERE user_id = ? AND domain = ? ORDER BY id ASC`
      )
      .all(user.id, domain) as Array<{ skill_id: string; score_pct: number; level_achieved: string }>;
    assessRows.forEach((a) => latestAssessments.set(a.skill_id, { score_pct: a.score_pct, level_achieved: a.level_achieved }));

    practicalLabCount =
      (db.prepare(`SELECT COUNT(DISTINCT challenge_id) AS c FROM submissions WHERE user_id = ? AND is_correct = 1`).get(user.id) as { c: number }).c +
      (db.prepare(`SELECT COUNT(*) AS c FROM lab_completions WHERE user_id = ?`).get(user.id) as { c: number }).c;
  }

  const activeGoal = requestedGoal || config.career_goal || jobRoles[0].role;
  const matchedRole = jobRoles.find((r) => r.role === activeGoal) || jobRoles[0];
  config = { ...config, career_goal: matchedRole.role };

  const allMilestones = DOMAIN_ROADMAPS[domain];
  const roleMilestoneSet = new Set(matchedRole.milestoneIds);
  const roleMilestones = matchedRole.milestoneIds
    .map((id) => allMilestones.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const milestones = (roleMilestones.length > 0 ? roleMilestones : allMilestones).map((m) => {
    const completed = completedIds.has(m.id);
    const unlocked =
      m.prerequisites.filter((p) => roleMilestoneSet.has(p)).every((p) => completedIds.has(p)) ||
      config.experience_level !== "beginner";
    const recommendedWeeks = Math.max(1, Math.ceil(m.estimatedHours / Math.max(2, config.hours_per_week)));
    return { ...m, completed, unlocked, recommendedWeeks };
  });

  const skills = DOMAIN_SKILLS[domain].map((s) => {
    const assess = latestAssessments.get(s.id);
    // Combine assessment score + practical lab achievements (not lessons alone!)
    const baseScore = assess ? assess.score_pct : 0;
    const practicalBoost = Math.min(20, practicalLabCount * 5);
    const combinedScore = Math.min(100, baseScore > 0 ? Math.round(baseScore * 0.8 + practicalBoost) : practicalBoost);
    const computedLevel =
      combinedScore >= 75 ? "advanced" : combinedScore >= 40 ? "intermediate" : "beginner";

    return {
      id: s.id,
      name: s.name,
      dependsOn: s.dependsOn,
      assessed: Boolean(assess),
      assessmentScore: assess?.score_pct ?? null,
      combinedScore,
      level: assess ? computedLevel : practicalLabCount > 0 ? "beginner" : "unassessed",
      quiz: s.quiz.map((q) => ({ prompt: q.prompt, options: q.options })),
    };
  });

  const knowledgeGaps = skills
    .filter((s) => !s.assessed || s.combinedScore < 60)
    .map((s) => ({
      skillId: s.id,
      skillName: s.name,
      reason: !s.assessed ? "No skill assessment completed yet" : `Combined practical & quiz score is ${s.combinedScore}% (target 75%+)`,
    }));

  return NextResponse.json({
    domain,
    config,
    jobRoles,
    activeRole: matchedRole,
    milestones,
    skills,
    knowledgeGaps,
    practicalLabCount,
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to update your roadmap" }, { status: 401 });
  }

  const body = await req.json();
  const domain: CareerDomainSlug = isValidCareerDomain(body.domain) ? body.domain : "cybersecurity";
  const db = getDb();
  ensurePhase3Tables(db);

  if (body.action === "toggle_milestone") {
    const milestoneId = String(body.milestoneId || "");
    const exists = db
      .prepare(`SELECT 1 FROM roadmap_milestone_completions WHERE user_id = ? AND domain = ? AND milestone_id = ?`)
      .get(user.id, domain, milestoneId);
    if (exists) {
      db.prepare(`DELETE FROM roadmap_milestone_completions WHERE user_id = ? AND domain = ? AND milestone_id = ?`).run(
        user.id,
        domain,
        milestoneId
      );
    } else {
      db.prepare(`INSERT INTO roadmap_milestone_completions (user_id, domain, milestone_id) VALUES (?, ?, ?)`).run(
        user.id,
        domain,
        milestoneId
      );
      logAudit(db, user.id, "roadmap.milestone_done", "roadmap", null, `${domain}:${milestoneId}`);
    }
    return NextResponse.json({ ok: true });
  }

  const exp = ["beginner", "intermediate", "advanced"].includes(body.experienceLevel) ? body.experienceLevel : "beginner";
  const hours = Math.max(2, Math.min(60, Number(body.hoursPerWeek || 8)));
  const goal = String(body.careerGoal || "").trim().slice(0, 120);

  db.prepare(
    `INSERT INTO roadmap_configs (user_id, domain, experience_level, career_goal, hours_per_week, updated_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, domain) DO UPDATE SET
       experience_level = excluded.experience_level,
       career_goal = excluded.career_goal,
       hours_per_week = excluded.hours_per_week,
       updated_at = datetime('now')`
  ).run(user.id, domain, exp, goal, hours);

  logAudit(db, user.id, "roadmap.updated", "roadmap", null, `${domain} (${exp}, ${hours}h/wk)`);
  return NextResponse.json({ ok: true });
}
