import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  const db = getDb();
  const user = await getSessionUser();
  const url = new URL(req.url);
  const domainSlug = url.searchParams.get("domain") || "";

  let query = `
    SELECT p.*, u.name AS author_name, u.role AS author_role, d.name AS domain_name, d.slug AS domain_slug,
      (SELECT COUNT(*) FROM project_likes pl WHERE pl.project_id = p.id) AS like_count
    FROM projects p
    JOIN users u ON u.id = p.user_id
    JOIN domains d ON d.id = p.domain_id
  `;
  const params: string[] = [];
  if (domainSlug) {
    query += ` WHERE d.slug = ?`;
    params.push(domainSlug);
  }
  query += ` ORDER BY p.created_at DESC`;

  const rows = db.prepare(query).all(...params) as Array<Record<string, unknown>>;
  const likedSet = new Set<number>();
  if (user) {
    (db.prepare(`SELECT project_id FROM project_likes WHERE user_id = ?`).all(user.id) as Array<{ project_id: number }>).forEach(
      (r) => likedSet.add(r.project_id)
    );
  }

  const projects = rows.map((p) => {
    const comments = db
      .prepare(
        `SELECT pc.*, u.name AS author_name FROM project_comments pc JOIN users u ON u.id = pc.user_id WHERE pc.project_id = ? ORDER BY pc.created_at ASC`
      )
      .all(Number(p.id));
    return {
      ...p,
      liked: likedSet.has(Number(p.id)),
      comments,
    };
  });

  const domains = db.prepare(`SELECT id, slug, name, short_name FROM domains ORDER BY sort_order ASC`).all();
  const ideas = db
    .prepare(`SELECT pi.*, d.name AS domain_name, d.slug AS domain_slug FROM project_ideas pi JOIN domains d ON d.id = pi.domain_id ORDER BY d.sort_order ASC`)
    .all();

  return NextResponse.json({ projects, domains, ideas });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to publish a project" }, { status: 401 });
  }

  const { title, summary, domainId, repoUrl, tags } = await req.json();
  if (!title || !summary || !domainId) {
    return NextResponse.json({ error: "Title, summary, and domain are required" }, { status: 400 });
  }

  const safeUrl = String(repoUrl || "").trim();
  if (safeUrl && !/^https?:\/\/.+/i.test(safeUrl)) {
    return NextResponse.json({ error: "Repository URL must start with http:// or https://" }, { status: 400 });
  }

  const db = getDb();
  const res = db
    .prepare(`INSERT INTO projects (user_id, domain_id, title, summary, repo_url, tags) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(user.id, Number(domainId), String(title).trim().slice(0, 100), String(summary).trim().slice(0, 600), safeUrl, String(tags || "").trim());

  const pid = Number(res.lastInsertRowid);
  logAudit(db, user.id, "project.created", "project", pid, `Published project "${title}"`);
  return NextResponse.json({ id: pid }, { status: 201 });
}
