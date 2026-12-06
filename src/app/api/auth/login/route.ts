import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, logAudit } from "@/lib/db";
import { SESSION_COOKIE, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawIdentifier = String(body.identifier || body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!rawIdentifier || !password) {
      return NextResponse.json({ error: "Name/email and password are required" }, { status: 400 });
    }

    const db = getDb();
    const user = db
      .prepare(
        `SELECT id, email, password_hash, name, role, rank, trust_level, nda_signed, identity_verified, primary_domain, secondary_domains
         FROM users WHERE LOWER(email) = ? OR LOWER(name) = ?`
      )
      .get(rawIdentifier, rawIdentifier) as
      | {
          id: number;
          email: string;
          password_hash: string;
          name: string;
          role: string;
          rank: number;
          trust_level: string;
          nda_signed: number;
          identity_verified: number;
          primary_domain: string | null;
          secondary_domains: string;
        }
      | undefined;

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    logAudit(db, user.id, "auth.login", "user", user.id, `Logged in as ${user.name}`);

    const token = signToken(user.id);
    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        rank: user.rank,
        trust_level: user.trust_level,
        nda_signed: user.nda_signed,
        identity_verified: user.identity_verified,
        primary_domain: user.primary_domain,
        secondary_domains: user.secondary_domains,
      },
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
