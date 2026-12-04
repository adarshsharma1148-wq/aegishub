import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, logAudit } from "@/lib/db";
import { generateOtpCode, hashOtp, sendOtpEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const { mode, email, password, name } = await req.json();
    const purpose = mode === "signup" ? "signup" : "login";
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const db = getDb();

    if (purpose === "login") {
      const user = db
        .prepare(`SELECT id, email, password_hash FROM users WHERE email = ?`)
        .get(normalizedEmail) as { id: number; email: string; password_hash: string } | undefined;

      if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
        logAudit(db, null, "auth.otp_login_failed", "user", null, `Invalid password for ${normalizedEmail}`);
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }
    } else {
      if (!name || String(password).length < 8) {
        return NextResponse.json({ error: "Name and password (min 8 chars) are required" }, { status: 400 });
      }
      const exists = db.prepare(`SELECT id FROM users WHERE email = ?`).get(normalizedEmail);
      if (exists) {
        return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
      }
    }

    const code = generateOtpCode();
    const codeHash = hashOtp(code);

    db.prepare(`UPDATE otp_codes SET used = 1 WHERE email = ? AND purpose = ? AND used = 0`).run(normalizedEmail, purpose);
    db.prepare(
      `INSERT INTO otp_codes (email, code_hash, purpose, expires_at)
       VALUES (?, ?, ?, datetime('now', '+5 minutes'))`
    ).run(normalizedEmail, codeHash, purpose);

    const { deliveredVia } = await sendOtpEmail(normalizedEmail, code, purpose);
    logAudit(db, null, "auth.otp_sent", "otp", null, `Sent ${purpose} OTP to ${normalizedEmail} via ${deliveredVia}`);

    return NextResponse.json({
      ok: true,
      deliveredVia,
      ...(deliveredVia === "dev_preview" ? { devPreviewOtp: code } : {}),
    });
  } catch (err) {
    console.error("OTP send error:", err);
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
  }
}
