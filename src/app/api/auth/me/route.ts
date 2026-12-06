import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const db = getDb();

  if (body.action === "sign_nda") {
    db.prepare(`UPDATE users SET nda_signed = 1 WHERE id = ?`).run(user.id);
    logAudit(db, user.id, "trust.nda_signed", "user", user.id, "User signed platform Mutual NDA & Safe Harbor");
  } else if (body.action === "verify_identity") {
    db.prepare(`UPDATE users SET identity_verified = 1 WHERE id = ?`).run(user.id);
    logAudit(db, user.id, "trust.identity_verified", "user", user.id, "User completed KYC identity check");
  } else {
    db.prepare(`UPDATE users SET skills = ?, bio = ? WHERE id = ?`).run(
      String(body.skills ?? user.skills),
      String(body.bio ?? user.bio),
      user.id
    );
  }

  const updated = db
    .prepare(
      `SELECT id, email, name, role, rank, trust_level, nda_signed, identity_verified, skills, bio, primary_domain, secondary_domains FROM users WHERE id = ?`
    )
    .get(user.id);
  return NextResponse.json({ user: updated });
}
