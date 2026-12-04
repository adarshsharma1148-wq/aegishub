import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (user.role !== "company" && user.role !== "admin")) {
    return NextResponse.json({ error: "Company or Admin role required" }, { status: 403 });
  }

  const db = getDb();
  const orgs = db
    .prepare(
      user.role === "admin"
        ? `SELECT * FROM organizations ORDER BY created_at DESC`
        : `SELECT * FROM organizations WHERE owner_user_id = ? ORDER BY created_at DESC`
    )
    .all(...(user.role === "admin" ? [] : [user.id])) as Array<{ id: number }>;

  const orgIds = orgs.map((o) => o.id);
  const assets =
    orgIds.length > 0
      ? db
          .prepare(`SELECT * FROM assets WHERE org_id IN (${orgIds.map(() => "?").join(",")}) ORDER BY created_at DESC`)
          .all(...orgIds)
      : [];

  const programs =
    orgIds.length > 0
      ? db
          .prepare(`SELECT * FROM programs WHERE org_id IN (${orgIds.map(() => "?").join(",")}) ORDER BY created_at DESC`)
          .all(...orgIds)
      : [];

  return NextResponse.json({ organizations: orgs, assets, programs });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "company" && user.role !== "admin")) {
    return NextResponse.json({ error: "Company or Admin role required" }, { status: 403 });
  }

  const body = await req.json();
  const db = getDb();

  if (body.action === "create_org") {
    const { name, domain, industry } = body;
    if (!name || !domain) {
      return NextResponse.json({ error: "Organization name and domain are required" }, { status: 400 });
    }
    const res = db
      .prepare(`INSERT INTO organizations (owner_user_id, name, domain, industry, verified) VALUES (?, ?, ?, ?, 0)`)
      .run(user.id, String(name).trim(), String(domain).trim().toLowerCase(), String(industry || "Technology").trim());
    const orgId = Number(res.lastInsertRowid);
    logAudit(db, user.id, "org.created", "organization", orgId, `Onboarded org ${name} (${domain})`);
    return NextResponse.json({ id: orgId }, { status: 201 });
  }

  if (body.action === "add_asset") {
    const { orgId, type, value, verificationMethod } = body;
    if (!orgId || !type || !value) {
      return NextResponse.json({ error: "orgId, type, and value are required" }, { status: 400 });
    }
    const token = `aegis-verify=${crypto.randomBytes(6).toString("hex")}`;
    const res = db
      .prepare(
        `INSERT INTO assets (org_id, type, value, ownership_verified, verification_method, verification_token)
         VALUES (?, ?, ?, 0, ?, ?)`
      )
      .run(Number(orgId), type, String(value).trim().toLowerCase(), verificationMethod || "dns_txt", token);
    const assetId = Number(res.lastInsertRowid);
    logAudit(db, user.id, "asset.added", "asset", assetId, `Added ${type} asset ${value} (pending verification)`);
    return NextResponse.json({ id: assetId, verification_token: token }, { status: 201 });
  }

  if (body.action === "verify_asset") {
    const { assetId } = body;
    const asset = db.prepare(`SELECT * FROM assets WHERE id = ?`).get(Number(assetId)) as
      | { id: number; org_id: number; value: string }
      | undefined;
    if (!asset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }
    db.prepare(`UPDATE assets SET ownership_verified = 1 WHERE id = ?`).run(asset.id);
    db.prepare(`UPDATE organizations SET verified = 1 WHERE id = ?`).run(asset.org_id);
    logAudit(db, user.id, "asset.verified", "asset", asset.id, `Verified ownership of ${asset.value}`);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
