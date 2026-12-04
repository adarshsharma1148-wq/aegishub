import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canAccessPrivateProgram } from "@/lib/security";

export async function GET(req: Request) {
  const db = getDb();
  const user = await getSessionUser();
  const url = new URL(req.url);
  const mode = url.searchParams.get("mode");
  const domain = url.searchParams.get("domain");

  let query = `
    SELECT p.*, o.name AS org_name, o.domain AS org_domain, o.verified AS org_verified,
      (SELECT COUNT(*) FROM reports r WHERE r.program_id = p.id) AS report_count
    FROM programs p
    JOIN organizations o ON o.id = p.org_id
    WHERE 1=1
  `;
  const params: string[] = [];
  if (mode && ["bounty", "pentest", "soc"].includes(mode)) {
    query += ` AND p.mode = ?`;
    params.push(mode);
  }
  if (domain && ["cybersec", "fullstack", "software", "devops", "aiml"].includes(domain)) {
    query += ` AND p.domain = ?`;
    params.push(domain);
  }
  query += ` ORDER BY p.created_at DESC`;

  const rows = db.prepare(query).all(...params) as Array<Record<string, unknown>>;

  const programs = rows.map((row) => {
    const isPrivate = row.visibility === "private";
    let access = { allowed: true, reasons: [] as string[] };
    if (isPrivate) {
      if (!user) {
        access = { allowed: false, reasons: ["Sign in required for private programs"] };
      } else {
        const member = db
          .prepare(`SELECT status FROM program_members WHERE program_id = ? AND user_id = ?`)
          .get(Number(row.id), user.id) as { status: string } | undefined;
        if (member?.status === "active") {
          access = { allowed: true, reasons: [] };
        } else {
          access = canAccessPrivateProgram(user, Number(row.min_rank));
        }
      }
    }
    return {
      ...row,
      scope: JSON.parse(String(row.scope || "[]")),
      out_of_scope: JSON.parse(String(row.out_of_scope || "[]")),
      reward_table: JSON.parse(String(row.reward_table || "{}")),
      access,
    };
  });

  return NextResponse.json({ programs });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "company" && user.role !== "admin")) {
    return NextResponse.json({ error: "Company or Admin role required" }, { status: 403 });
  }

  const body = await req.json();
  const { orgId, title, description, mode, domain, scope, outOfScope, rules, rewardTable, visibility, minRank } = body;
  const safeDomain = ["cybersec", "fullstack", "software", "devops", "aiml"].includes(domain) ? domain : "cybersec";

  if (!orgId || !title || !description || !mode || !Array.isArray(scope) || scope.length === 0) {
    return NextResponse.json({ error: "Missing required program fields" }, { status: 400 });
  }

  const db = getDb();
  const org = db.prepare(`SELECT * FROM organizations WHERE id = ?`).get(Number(orgId)) as
    | { id: number; owner_user_id: number; verified: number }
    | undefined;
  if (!org || (user.role !== "admin" && org.owner_user_id !== user.id)) {
    return NextResponse.json({ error: "Organization not found or unauthorized" }, { status: 403 });
  }

  const verifiedAssets = db
    .prepare(`SELECT COUNT(*) AS c FROM assets WHERE org_id = ? AND ownership_verified = 1`)
    .get(org.id) as { c: number };
  if (verifiedAssets.c === 0) {
    return NextResponse.json(
      { error: "Authorization first: verify ownership of at least one asset before launching a program." },
      { status: 400 }
    );
  }

  const res = db
    .prepare(
      `INSERT INTO programs (org_id, title, description, mode, domain, scope, out_of_scope, rules, reward_table, visibility, min_rank)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      org.id,
      String(title).trim(),
      String(description).trim(),
      mode,
      safeDomain,
      JSON.stringify(scope),
      JSON.stringify(outOfScope || []),
      String(rules || "Standard Safe Harbor & Responsible Disclosure rules apply.").trim(),
      JSON.stringify(rewardTable || { critical: 2500, high: 1000, medium: 400, low: 100 }),
      visibility === "private" ? "private" : "public",
      Number(minRank || 0)
    );

  const programId = Number(res.lastInsertRowid);
  logAudit(db, user.id, "program.created", "program", programId, `Created ${mode} program: ${title}`);

  return NextResponse.json({ id: programId }, { status: 201 });
}
