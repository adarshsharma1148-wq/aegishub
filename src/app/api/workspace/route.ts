import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ensureWorkspaceTables } from "@/lib/workspaceDb";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  ensureWorkspaceTables(db);

  // Seed starter items once if user has zero tasks & zero notes
  const taskCount = (db.prepare(`SELECT COUNT(*) AS c FROM workspace_tasks WHERE user_id = ?`).get(user.id) as { c: number }).c;
  const noteCount = (db.prepare(`SELECT COUNT(*) AS c FROM workspace_notes WHERE user_id = ?`).get(user.id) as { c: number }).c;
  if (taskCount === 0 && noteCount === 0) {
    const dom = user.primary_domain || "cybersecurity";
    db.prepare(`INSERT INTO workspace_tasks (user_id, domain, title, due_time, priority, status) VALUES (?, ?, ?, ?, ?, ?)`).run(
      user.id,
      dom,
      `Complete today's ${dom} daily challenge`,
      "18:00",
      "high",
      "todo"
    );
    db.prepare(`INSERT INTO workspace_notes (user_id, folder, domain, title, content) VALUES (?, ?, ?, ?, ?)`).run(
      user.id,
      "Study Journal",
      dom,
      `${dom.toUpperCase()} Key Takeaways`,
      "Capture commands, architecture patterns, and interview notes here."
    );
    const bookmarkByDomain: Record<string, { title: string; url: string }> = {
      "ai-ml": { title: "PyTorch Official Tutorials", url: "https://pytorch.org/tutorials/" },
      "devops": { title: "Kubernetes Official Documentation", url: "https://kubernetes.io/docs/" },
      "software-development": { title: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
      "fullstack": { title: "Next.js App Router Docs", url: "https://nextjs.org/docs" },
      "cybersecurity": { title: "OWASP Cheat Sheet Series", url: "https://cheatsheetseries.owasp.org/" },
    };
    const bm = bookmarkByDomain[dom] || bookmarkByDomain["software-development"];
    db.prepare(`INSERT INTO workspace_bookmarks (user_id, domain, title, url) VALUES (?, ?, ?, ?)`).run(
      user.id,
      dom,
      bm.title,
      bm.url
    );
  }

  const tasks = db.prepare(`SELECT * FROM workspace_tasks WHERE user_id = ? ORDER BY id DESC`).all(user.id);
  const notes = db.prepare(`SELECT * FROM workspace_notes WHERE user_id = ? ORDER BY updated_at DESC, id DESC`).all(user.id);
  const bookmarks = db.prepare(`SELECT * FROM workspace_bookmarks WHERE user_id = ? ORDER BY id DESC`).all(user.id);

  return NextResponse.json({ tasks, notes, bookmarks });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const db = getDb();
  ensureWorkspaceTables(db);

  if (body.kind === "task") {
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "Task title required" }, { status: 400 });
    const priority = ["low", "medium", "high"].includes(body.priority) ? body.priority : "medium";
    const res = db
      .prepare(`INSERT INTO workspace_tasks (user_id, domain, title, due_time, priority) VALUES (?, ?, ?, ?, ?)`)
      .run(user.id, String(body.domain || user.primary_domain || "general"), title, String(body.dueTime || ""), priority);
    return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
  }

  if (body.kind === "note") {
    const title = String(body.title || "").trim();
    const content = String(body.content || "").trim();
    if (!title || !content) return NextResponse.json({ error: "Title and content required" }, { status: 400 });
    const res = db
      .prepare(`INSERT INTO workspace_notes (user_id, folder, domain, title, content) VALUES (?, ?, ?, ?, ?)`)
      .run(user.id, String(body.folder || "General").trim(), String(body.domain || user.primary_domain || "general"), title, content);
    return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
  }

  if (body.kind === "bookmark") {
    const title = String(body.title || "").trim();
    const url = String(body.url || "").trim();
    if (!title || !/^https?:\/\/.+/i.test(url)) {
      return NextResponse.json({ error: "Valid title and http/https URL required" }, { status: 400 });
    }
    const res = db
      .prepare(`INSERT INTO workspace_bookmarks (user_id, domain, title, url) VALUES (?, ?, ?, ?)`)
      .run(user.id, String(body.domain || user.primary_domain || "general"), title, url);
    return NextResponse.json({ id: Number(res.lastInsertRowid) }, { status: 201 });
  }

  return NextResponse.json({ error: "Unknown workspace item kind" }, { status: 400 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const db = getDb();
  ensureWorkspaceTables(db);

  if (body.kind === "task") {
    const status = ["todo", "in_progress", "done"].includes(body.status) ? body.status : "done";
    db.prepare(`UPDATE workspace_tasks SET status = ? WHERE id = ? AND user_id = ?`).run(status, Number(body.id), user.id);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported update" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { kind, id } = await req.json();
  const db = getDb();
  ensureWorkspaceTables(db);

  if (kind === "task") db.prepare(`DELETE FROM workspace_tasks WHERE id = ? AND user_id = ?`).run(Number(id), user.id);
  else if (kind === "note") db.prepare(`DELETE FROM workspace_notes WHERE id = ? AND user_id = ?`).run(Number(id), user.id);
  else if (kind === "bookmark") db.prepare(`DELETE FROM workspace_bookmarks WHERE id = ? AND user_id = ?`).run(Number(id), user.id);
  else return NextResponse.json({ error: "Unknown kind" }, { status: 400 });

  return NextResponse.json({ ok: true });
}
