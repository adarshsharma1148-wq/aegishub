import { NextResponse } from "next/server";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  ALL_LEARN_CATEGORIES,
  ensureLearnTables,
  getCategoryBySlug,
  LEARN_PATHS,
  LearnPathSlug,
  resolveLearnPath,
} from "@/lib/learnCatalog";

export async function GET(req: Request) {
  const user = await getSessionUser();
  const db = getDb();
  ensureLearnTables(db);

  const url = new URL(req.url);
  const rawPath = url.searchParams.get("path") || "all";
  const pathFilter: LearnPathSlug | "all" =
    rawPath === "all" ? "all" : resolveLearnPath(rawPath);
  const categorySlug = (url.searchParams.get("category") || "").trim();
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const levelFilter = (url.searchParams.get("level") || "all").trim();
  const statusFilter = (url.searchParams.get("status") || "all").trim();

  const visitsMap = new Map<string, { last_visited_at: string; visit_count: number; last_module_id: string }>();
  const completionsMap = new Map<string, Set<string>>();

  if (user) {
    const visits = db
      .prepare(
        `SELECT path_slug, category_slug, last_visited_at, visit_count, last_module_id
         FROM learn_category_visits WHERE user_id = ?`
      )
      .all(user.id) as Array<{
      path_slug: string;
      category_slug: string;
      last_visited_at: string;
      visit_count: number;
      last_module_id: string;
    }>;
    for (const v of visits) {
      visitsMap.set(`${v.path_slug}:${v.category_slug}`, v);
    }

    const comps = db
      .prepare(
        `SELECT path_slug, category_slug, module_id FROM learn_module_completions WHERE user_id = ?`
      )
      .all(user.id) as Array<{ path_slug: string; category_slug: string; module_id: string }>;
    for (const c of comps) {
      const key = `${c.path_slug}:${c.category_slug}`;
      if (!completionsMap.has(key)) completionsMap.set(key, new Set());
      completionsMap.get(key)!.add(c.module_id);
    }
  }

  const enriched = ALL_LEARN_CATEGORIES.map((cat) => {
    const key = `${cat.pathSlug}:${cat.slug}`;
    const visit = visitsMap.get(key);
    const doneSet = completionsMap.get(key) || new Set<string>();
    const completedModules = cat.modules.filter((m) => doneSet.has(m.id)).length;
    const totalModules = cat.modules.length;

    let status: "not_started" | "in_progress" | "completed" = "not_started";
    if (completedModules >= totalModules && totalModules > 0) {
      status = "completed";
    } else if (completedModules > 0 || Boolean(visit)) {
      status = "in_progress";
    }

    return {
      slug: cat.slug,
      title: cat.title,
      pathSlug: cat.pathSlug,
      level: cat.level,
      summary: cat.summary,
      totalModules,
      completedModules,
      status,
      visited: Boolean(visit),
      lastVisitedAt: visit?.last_visited_at ?? null,
      lastModuleId: visit?.last_module_id || null,
    };
  });

  const filtered = enriched.filter((c) => {
    if (pathFilter !== "all" && c.pathSlug !== pathFilter) return false;
    if (levelFilter !== "all" && c.level !== levelFilter) return false;
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (q) {
      const hay = `${c.title} ${c.summary} ${c.pathSlug}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  let categoryDetail = null;
  if (categorySlug && pathFilter !== "all") {
    const cat = getCategoryBySlug(pathFilter, categorySlug);
    if (cat) {
      const key = `${cat.pathSlug}:${cat.slug}`;
      const visit = visitsMap.get(key);
      const doneSet = completionsMap.get(key) || new Set<string>();
      const completedModuleIds = Array.from(doneSet);
      const completedCount = cat.modules.filter((m) => doneSet.has(m.id)).length;
      const status =
        completedCount >= cat.modules.length
          ? "completed"
          : completedCount > 0 || Boolean(visit)
          ? "in_progress"
          : "not_started";

      const nextIncomplete = cat.modules.find((m) => !doneSet.has(m.id));
      const resumeModuleId = visit?.last_module_id || nextIncomplete?.id || cat.modules[0]?.id || null;

      categoryDetail = {
        ...cat,
        status,
        visited: Boolean(visit),
        lastVisitedAt: visit?.last_visited_at ?? null,
        visitCount: visit?.visit_count ?? 0,
        completedModuleIds,
        resumeModuleId,
      };
    }
  }

  return NextResponse.json({
    paths: LEARN_PATHS,
    categories: filtered,
    categoryDetail,
    authenticated: Boolean(user),
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to save learning progress." }, { status: 401 });
  }

  const body = await req.json();
  const action = String(body.action || "");
  const pathSlug = resolveLearnPath(String(body.pathSlug || ""));
  const categorySlug = String(body.categorySlug || "").trim();
  const cat = getCategoryBySlug(pathSlug, categorySlug);

  if (!cat) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  const db = getDb();
  ensureLearnTables(db);

  if (action === "visit") {
    const moduleId = String(body.moduleId || "").trim();
    const existing = db
      .prepare(`SELECT visit_count FROM learn_category_visits WHERE user_id = ? AND path_slug = ? AND category_slug = ?`)
      .get(user.id, pathSlug, categorySlug) as { visit_count: number } | undefined;

    if (!existing) {
      db.prepare(
        `INSERT INTO learn_category_visits (user_id, path_slug, category_slug, last_module_id)
         VALUES (?, ?, ?, ?)`
      ).run(user.id, pathSlug, categorySlug, moduleId);
      logAudit(db, user.id, "learn.category_opened", "learn_category", null, `${pathSlug}:${categorySlug}`);
    } else {
      db.prepare(
        `UPDATE learn_category_visits
         SET last_visited_at = datetime('now'),
             visit_count = visit_count + 1,
             last_module_id = CASE WHEN ? != '' THEN ? ELSE last_module_id END
         WHERE user_id = ? AND path_slug = ? AND category_slug = ?`
      ).run(moduleId, moduleId, user.id, pathSlug, categorySlug);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === "toggle_module") {
    const moduleId = String(body.moduleId || "").trim();
    if (!cat.modules.some((m) => m.id === moduleId)) {
      return NextResponse.json({ error: "Module not found" }, { status: 404 });
    }

    // Ensure visit row exists & save last_module_id for resume
    db.prepare(
      `INSERT INTO learn_category_visits (user_id, path_slug, category_slug, last_module_id)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, path_slug, category_slug) DO UPDATE SET
         last_visited_at = datetime('now'),
         last_module_id = excluded.last_module_id`
    ).run(user.id, pathSlug, categorySlug, moduleId);

    const exists = db
      .prepare(
        `SELECT 1 FROM learn_module_completions WHERE user_id = ? AND path_slug = ? AND category_slug = ? AND module_id = ?`
      )
      .get(user.id, pathSlug, categorySlug, moduleId);

    if (exists) {
      db.prepare(
        `DELETE FROM learn_module_completions WHERE user_id = ? AND path_slug = ? AND category_slug = ? AND module_id = ?`
      ).run(user.id, pathSlug, categorySlug, moduleId);
      return NextResponse.json({ ok: true, completed: false });
    } else {
      db.prepare(
        `INSERT INTO learn_module_completions (user_id, path_slug, category_slug, module_id) VALUES (?, ?, ?, ?)`
      ).run(user.id, pathSlug, categorySlug, moduleId);
      db.prepare(`UPDATE users SET points = points + 5 WHERE id = ?`).run(user.id);
      recalculateLeaderboard(db);
      logAudit(db, user.id, "learn.module_completed", "learn_module", null, `${pathSlug}:${categorySlug}:${moduleId}`);
      return NextResponse.json({ ok: true, completed: true, pointsAwarded: 5 });
    }
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
