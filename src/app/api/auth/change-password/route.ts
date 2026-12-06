import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSessionUser } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { currentPassword, newPassword } = await req.json();
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return NextResponse.json(
      { error: "Current password and a new password of at least 8 characters are required." },
      { status: 400 }
    );
  }

  const db = getDb();
  const row = db.prepare(`SELECT password_hash FROM users WHERE id = ?`).get(user.id) as
    | { password_hash: string }
    | undefined;

  if (!row || !bcrypt.compareSync(String(currentPassword), row.password_hash)) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  }

  const nextHash = bcrypt.hashSync(String(newPassword), 10);
  db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(nextHash, user.id);
  logAudit(db, user.id, "auth.password_changed", "user", user.id, "User updated account password");

  return NextResponse.json({ ok: true, message: "Password updated successfully." });
}
