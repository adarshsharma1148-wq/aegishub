import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensurePhase4Tables } from "@/lib/projectCentreDb";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const projectId = Number(url.searchParams.get("projectId") || 0);
  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  const db = getDb();
  ensurePhase4Tables(db);
  const tasks = db.prepare(`SELECT * FROM project_tasks WHERE project_id = ? ORDER BY id ASC`).all(projectId);
  return NextResponse.json({ tasks });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId, title, milestone } = await req.json();
  if (!projectId || !title) {
    return NextResponse.json({ error: "projectId and title are required" }, { status: 400 });
  }

  const db = getDb();
  ensurePhase4Tables(db);
  const res = db
    .prepare(`INSERT INTO project_tasks (project_id, user_id, title, milestone, status) VALUES (?, ?, ?, ?, 'todo')`)
    .run(Number(projectId), user.id, String(title).trim().slice(0, 120), String(milestone || "MVP").trim().slice(0, 40));

  return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, status } = await req.json();
  if (!id || !["todo", "in_progress", "done"].includes(status)) {
    return NextResponse.json({ error: "Valid task id and status required" }, { status: 400 });
  }

  const db = getDb();
  ensurePhase4Tables(db);
  db.prepare(`UPDATE project_tasks SET status = ? WHERE id = ? AND user_id = ?`).run(status, Number(id), user.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  const db = getDb();
  ensurePhase4Tables(db);
  db.prepare(`DELETE FROM project_tasks WHERE id = ? AND user_id = ?`).run(Number(id), user.id);
  return NextResponse.json({ ok: true });
}
