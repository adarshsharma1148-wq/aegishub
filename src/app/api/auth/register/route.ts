import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { SESSION_COOKIE, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password, name, role, skills, bio } = await req.json();
    if (!email || !password || !name) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    const allowedRoles = ["researcher", "student", "company"];
    const safeRole = allowedRoles.includes(role) ? role : "student";
    const normalizedEmail = String(email).trim().toLowerCase();

    const db = getDb();
    const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(normalizedEmail);
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const hash = bcrypt.hashSync(String(password), 10);
    const result = db
      .prepare(
        `INSERT INTO users (email, password_hash, name, role, skills, bio) VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        normalizedEmail,
        hash,
        String(name).trim(),
        safeRole,
        String(skills || "").trim(),
        String(bio || "").trim()
      );

    const userId = Number(result.lastInsertRowid);
    if (safeRole === "researcher" || safeRole === "student") {
      recalculateLeaderboard(db);
    }
    logAudit(db, userId, "auth.register", "user", userId, `Registered new ${safeRole} account`);

    const token = signToken(userId);
    const res = NextResponse.json(
      {
        user: {
          id: userId,
          email: normalizedEmail,
          name: String(name).trim(),
          role: safeRole,
          rank: 0,
          trust_level: "standard",
        },
      },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
