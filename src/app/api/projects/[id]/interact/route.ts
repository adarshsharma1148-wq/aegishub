import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to interact with projects" }, { status: 401 });
  }

  const { id } = await context.params;
  const pid = Number(id);
  const { action, body } = await req.json();
  const db = getDb();

  if (!db.prepare(`SELECT id FROM projects WHERE id = ?`).get(pid)) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (action === "like") {
    const exists = db.prepare(`SELECT 1 FROM project_likes WHERE user_id = ? AND project_id = ?`).get(user.id, pid);
    if (exists) {
      db.prepare(`DELETE FROM project_likes WHERE user_id = ? AND project_id = ?`).run(user.id, pid);
    } else {
      db.prepare(`INSERT INTO project_likes (user_id, project_id) VALUES (?, ?)`).run(user.id, pid);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === "comment") {
    const text = String(body || "").trim().slice(0, 400);
    if (!text) {
      return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
    }
    db.prepare(`INSERT INTO project_comments (project_id, user_id, body) VALUES (?, ?, ?)`).run(pid, user.id, text);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
