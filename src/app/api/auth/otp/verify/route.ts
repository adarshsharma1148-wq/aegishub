import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { SESSION_COOKIE, signToken } from "@/lib/auth";
import { hashOtp } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const { mode, email, code, password, name, role, skills } = await req.json();
    const purpose = mode === "signup" ? "signup" : "login";
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const submittedCode = String(code || "").trim();

    if (!normalizedEmail || !submittedCode) {
      return NextResponse.json({ error: "Email and 6-digit OTP are required" }, { status: 400 });
    }

    const db = getDb();
    const otpRow = db
      .prepare(
        `SELECT * FROM otp_codes
         WHERE email = ? AND purpose = ? AND used = 0 AND expires_at > datetime('now')
         ORDER BY id DESC LIMIT 1`
      )
      .get(normalizedEmail, purpose) as
      | { id: number; code_hash: string; attempts: number }
      | undefined;

    if (!otpRow) {
      return NextResponse.json({ error: "OTP expired or not found. Request a new code." }, { status: 400 });
    }
    if (otpRow.attempts >= 5) {
      return NextResponse.json({ error: "Too many wrong OTP attempts. Request a new code." }, { status: 429 });
    }

    if (hashOtp(submittedCode) !== otpRow.code_hash) {
      db.prepare(`UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?`).run(otpRow.id);
      logAudit(db, null, "auth.otp_invalid", "otp", otpRow.id, `Invalid OTP attempt for ${normalizedEmail}`);
      return NextResponse.json({ error: "Invalid OTP code. Please check and try again." }, { status: 401 });
    }

    db.prepare(`UPDATE otp_codes SET used = 1 WHERE id = ?`).run(otpRow.id);

    let user:
      | { id: number; email: string; name: string; role: string; rank: number; trust_level: string; primary_domain: string | null }
      | undefined;

    if (purpose === "login") {
      user = db
        .prepare(`SELECT id, email, name, role, rank, trust_level, primary_domain FROM users WHERE email = ?`)
        .get(normalizedEmail) as typeof user;
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      logAudit(db, user.id, "auth.otp_login_success", "user", user.id, `OTP verified login (${user.role})`);
    } else {
      const allowedRoles = ["researcher", "student", "company"];
      const safeRole = allowedRoles.includes(role) ? role : "student";
      const hash = bcrypt.hashSync(String(password), 10);
      const res = db
        .prepare(
          `INSERT INTO users (email, password_hash, name, role, identity_verified, skills, bio)
           VALUES (?, ?, ?, ?, 1, ?, '')`
        )
        .run(normalizedEmail, hash, String(name || normalizedEmail).trim(), safeRole, String(skills || "").trim());

      const userId = Number(res.lastInsertRowid);
      if (safeRole === "researcher" || safeRole === "student") {
        recalculateLeaderboard(db);
      }
      user = {
        id: userId,
        email: normalizedEmail,
        name: String(name || normalizedEmail).trim(),
        role: safeRole,
        rank: 0,
        trust_level: "standard",
        primary_domain: null,
      };
      logAudit(db, userId, "auth.otp_signup_success", "user", userId, `OTP verified signup (${safeRole})`);
    }

    const token = signToken(user.id);
    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("OTP verify error:", err);
    return NextResponse.json({ error: "OTP verification failed" }, { status: 500 });
  }
}
