import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, logAudit } from "@/lib/db";
import { SESSION_COOKIE, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const db = getDb();
    const user = db
      .prepare(`SELECT id, email, password_hash, name, role, rank, trust_level, nda_signed, identity_verified, primary_domain, secondary_domains FROM users WHERE email = ?`)
      .get(String(email).trim().toLowerCase()) as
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

    if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    logAudit(db, user.id, "auth.login", "user", user.id, `Logged in as ${user.role}`);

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
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
