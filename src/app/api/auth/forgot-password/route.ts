import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, logAudit } from "@/lib/db";
import { generateOtpCode, hashOtp, sendOtpEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const { action, email, code, newPassword } = await req.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const db = getDb();
    const user = db.prepare(`SELECT id, email FROM users WHERE email = ?`).get(normalizedEmail) as
      | { id: number; email: string }
      | undefined;

    if (action === "send") {
      if (!user) {
        return NextResponse.json({ error: "No account found with this email" }, { status: 404 });
      }
      const otp = generateOtpCode();
      db.prepare(`UPDATE otp_codes SET used = 1 WHERE email = ? AND purpose = 'login' AND used = 0`).run(normalizedEmail);
      db.prepare(
        `INSERT INTO otp_codes (email, code_hash, purpose, expires_at) VALUES (?, ?, 'login', datetime('now', '+5 minutes'))`
      ).run(normalizedEmail, hashOtp(otp));

      const { deliveredVia } = await sendOtpEmail(normalizedEmail, otp, "login");
      logAudit(db, user.id, "auth.reset_otp_sent", "user", user.id, `Password reset OTP sent via ${deliveredVia}`);
      return NextResponse.json({
        ok: true,
        deliveredVia,
        ...(deliveredVia === "dev_preview" ? { devPreviewOtp: otp } : {}),
      });
    }

    if (action === "reset") {
      if (!user || !code || !newPassword || String(newPassword).length < 8) {
        return NextResponse.json({ error: "Valid OTP and new password (min 8 chars) required" }, { status: 400 });
      }
      const otpRow = db
        .prepare(
          `SELECT * FROM otp_codes
           WHERE email = ? AND purpose = 'login' AND used = 0 AND expires_at > datetime('now')
           ORDER BY id DESC LIMIT 1`
        )
        .get(normalizedEmail) as { id: number; code_hash: string; attempts: number } | undefined;

      if (!otpRow || otpRow.attempts >= 5 || hashOtp(String(code)) !== otpRow.code_hash) {
        if (otpRow) db.prepare(`UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?`).run(otpRow.id);
        return NextResponse.json({ error: "Invalid or expired OTP code" }, { status: 401 });
      }

      db.prepare(`UPDATE otp_codes SET used = 1 WHERE id = ?`).run(otpRow.id);
      const hash = bcrypt.hashSync(String(newPassword), 10);
      db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(hash, user.id);
      logAudit(db, user.id, "auth.password_reset", "user", user.id, "Password reset via OTP");
      return NextResponse.json({ ok: true, message: "Password updated. You can now sign in." });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
