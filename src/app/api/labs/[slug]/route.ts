import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(_req: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const db = getDb();
  const user = await getSessionUser();

  const challenge = db
    .prepare(
      `SELECT id, slug, title, module, domain, difficulty, description, scenario, lab_image, base_points, hints, artifacts_json
       FROM challenges WHERE slug = ?`
    )
    .get(slug) as Record<string, unknown> | undefined;

  if (!challenge) {
    return NextResponse.json({ error: "Practice lab not found" }, { status: 404 });
  }

  let bestSubmission = null;
  if (user) {
    bestSubmission =
      db
        .prepare(
          `SELECT is_correct, points_awarded, hints_used, time_taken_sec, submitted_at
           FROM submissions WHERE user_id = ? AND challenge_id = ? AND is_correct = 1
           ORDER BY points_awarded DESC LIMIT 1`
        )
        .get(user.id, Number(challenge.id)) ?? null;
  }

  const artifacts = JSON.parse(String(challenge.artifacts_json || "{}"));
  return NextResponse.json({
    lab: {
      id: challenge.id,
      slug: challenge.slug,
      title: challenge.title,
      module: challenge.module,
      difficulty: challenge.difficulty,
      description: challenge.description,
      scenario: challenge.scenario,
      lab_image: challenge.lab_image,
      base_points: challenge.base_points,
      hints: JSON.parse(String(challenge.hints || "[]")),
      files: artifacts.files || [],
      availableCommands: Object.keys(artifacts.terminalCommands || {}),
      networkPolicy: {
        isolated: true,
        outboundTraffic: "BLOCKED",
        autoDestroyMinutes: 30,
      },
      bestSubmission,
    },
  });
}
