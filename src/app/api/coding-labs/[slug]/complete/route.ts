import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(_req: Request, context: { params: Promise<{ slug: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to save your coding lab badge" }, { status: 401 });
  }

  const { slug } = await context.params;
  const db = getDb();
  const lab = db.prepare(`SELECT id, title, badge_name FROM coding_labs WHERE slug = ?`).get(slug) as
    | { id: number; title: string; badge_name: string }
    | undefined;

  if (!lab) {
    return NextResponse.json({ error: "Coding lab not found" }, { status: 404 });
  }

  const existing = db.prepare(`SELECT 1 FROM lab_completions WHERE user_id = ? AND lab_id = ?`).get(user.id, lab.id);
  if (!existing) {
    db.prepare(`INSERT INTO lab_completions (user_id, lab_id, badge_name) VALUES (?, ?, ?)`).run(
      user.id,
      lab.id,
      lab.badge_name
    );
    logAudit(db, user.id, "coding_lab.badge", "coding_lab", lab.id, `Earned badge "${lab.badge_name}" on ${lab.title}`);
  }

  return NextResponse.json({ ok: true, badge: lab.badge_name });
}
