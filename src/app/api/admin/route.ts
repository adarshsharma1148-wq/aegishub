import fs from "node:fs";
import { NextResponse } from "next/server";
import { getDb, logAudit, DB_PATH } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }

  const db = getDb();
  const url = new URL(req.url);
  const category = (url.searchParams.get("category") || "all").trim().toLowerCase();
  const search = (url.searchParams.get("q") || "").trim().toLowerCase();

  let logQuery = `
    SELECT a.*, u.name AS actor_name, u.role AS actor_role, u.email AS actor_email
    FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_user_id
    WHERE 1=1
  `;
  const params: string[] = [];

  if (category && category !== "all") {
    logQuery += ` AND LOWER(a.action) LIKE ?`;
    params.push(`${category}.%`);
  }
  if (search) {
    logQuery += ` AND (LOWER(a.action) LIKE ? OR LOWER(a.details) LIKE ? OR LOWER(COALESCE(u.name, '')) LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  logQuery += ` ORDER BY a.id DESC LIMIT 250`;

  const auditLogs = db.prepare(logQuery).all(...params);

  const users = db
    .prepare(
      `SELECT id, email, name, role, rank, trust_level, nda_signed, identity_verified, created_at
       FROM users ORDER BY id ASC`
    )
    .all();

  const organizations = db
    .prepare(
      `SELECT o.*, u.email AS owner_email,
        (SELECT COUNT(*) FROM assets a WHERE a.org_id = o.id AND a.ownership_verified = 1) AS verified_assets
       FROM organizations o JOIN users u ON u.id = o.owner_user_id ORDER BY o.created_at DESC`
    )
    .all();

  const stats = {
    totalUsers: (db.prepare(`SELECT COUNT(*) AS c FROM users`).get() as { c: number }).c,
    activePrograms: (db.prepare(`SELECT COUNT(*) AS c FROM programs WHERE status = 'active'`).get() as { c: number }).c,
    totalReports: (db.prepare(`SELECT COUNT(*) AS c FROM reports`).get() as { c: number }).c,
    paidRewards: (db.prepare(`SELECT COALESCE(SUM(amount), 0) AS s FROM rewards`).get() as { s: number }).s,
    openAlerts: (db.prepare(`SELECT COUNT(*) AS c FROM soc_alerts WHERE status != 'resolved'`).get() as { c: number }).c,
    totalLogs: (db.prepare(`SELECT COUNT(*) AS c FROM audit_logs`).get() as { c: number }).c,
    totalLabs: (db.prepare(`SELECT COUNT(*) AS c FROM challenges`).get() as { c: number }).c,
  };

  let dbSizeKb = 0;
  try {
    dbSizeKb = Math.round(fs.statSync(DB_PATH).size / 1024);
  } catch {
    dbSizeKb = 0;
  }

  const mem = process.memoryUsage();
  const serverHealth = {
    nodeVersion: process.version,
    env: process.env.NODE_ENV || "development",
    uptimeSec: Math.round(process.uptime()),
    memoryMb: Math.round(mem.rss / (1024 * 1024)),
    dbPath: DB_PATH,
    dbSizeKb,
  };

  return NextResponse.json({ auditLogs, users, organizations, stats, serverHealth });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin role required" }, { status: 403 });
  }

  const { action, targetId } = await req.json();
  const db = getDb();

  if (action === "verify_org") {
    db.prepare(`UPDATE organizations SET verified = 1 WHERE id = ?`).run(Number(targetId));
    logAudit(db, user.id, "admin.verify_org", "organization", Number(targetId), `Admin verified org #${targetId}`);
    return NextResponse.json({ ok: true });
  }

  if (action === "vet_user") {
    db.prepare(`UPDATE users SET identity_verified = 1, nda_signed = 1, trust_level = 'vetted' WHERE id = ?`).run(
      Number(targetId)
    );
    logAudit(db, user.id, "admin.vet_user", "user", Number(targetId), `Admin vetted user #${targetId}`);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
