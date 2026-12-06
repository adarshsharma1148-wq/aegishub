import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, logAudit, recalculateLeaderboard } from "@/lib/db";
import { SESSION_COOKIE, signToken } from "@/lib/auth";

const ALLOWED_PHONE_EMAIL_HOST = "user.phone.email";

interface PhoneEmailPayload {
  user_country_code?: string;
  user_phone_number?: string;
  user_first_name?: string;
  user_last_name?: string;
}

function validatePhoneEmailUrl(rawUrl: unknown): URL | null {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return null;
    if (parsed.hostname !== ALLOWED_PHONE_EMAIL_HOST) return null;
    if (!parsed.pathname || parsed.pathname === "/" || parsed.pathname.includes("..")) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const verifiedUrl = validatePhoneEmailUrl(body?.user_json_url);
    if (!verifiedUrl) {
      return NextResponse.json(
        { error: "Invalid verification URL. Must be an HTTPS user.phone.email URL." },
        { status: 400 }
      );
    }

    // Fetch verified phone payload directly from Phone.email servers (never trust browser-supplied phone data)
    const providerRes = await fetch(verifiedUrl.toString(), {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!providerRes.ok) {
      return NextResponse.json(
        { error: "Failed to verify phone token with Phone.email." },
        { status: 502 }
      );
    }

    const payload = (await providerRes.json()) as PhoneEmailPayload;
    const rawCountry = String(payload.user_country_code || "").trim();
    const rawPhone = String(payload.user_phone_number || "").replace(/\s+/g, "");

    if (!rawPhone || !/^\d{6,15}$/.test(rawPhone)) {
      return NextResponse.json(
        { error: "Phone.email response did not include a valid phone number." },
        { status: 422 }
      );
    }

    const normalizedCountry = rawCountry.startsWith("+") ? rawCountry : rawCountry ? `+${rawCountry}` : "";
    const fullPhone = `${normalizedCountry}${rawPhone}`;

    const db = getDb();
    let user = db
      .prepare(
        `SELECT id, email, name, role, rank, trust_level, nda_signed, identity_verified, primary_domain, secondary_domains, phone
         FROM users WHERE phone = ?`
      )
      .get(fullPhone) as
      | {
          id: number;
          email: string;
          name: string;
          role: string;
          rank: number;
          trust_level: string;
          nda_signed: number;
          identity_verified: number;
          primary_domain: string | null;
          secondary_domains: string;
          phone: string | null;
        }
      | undefined;

    if (!user) {
      const firstName = String(payload.user_first_name || "").trim();
      const lastName = String(payload.user_last_name || "").trim();
      const displayName = [firstName, lastName].filter(Boolean).join(" ") || `Learner ${rawPhone.slice(-4)}`;
      const syntheticEmail = `phone_${fullPhone.replace(/[^0-9]/g, "")}@phone.aegishub.local`;
      const randomPasswordHash = bcrypt.hashSync(crypto.randomBytes(24).toString("hex"), 10);

      const insertRes = db
        .prepare(
          `INSERT INTO users (email, password_hash, name, role, identity_verified, phone)
           VALUES (?, ?, ?, 'student', 1, ?)`
        )
        .run(syntheticEmail, randomPasswordHash, displayName, fullPhone);

      const newUserId = Number(insertRes.lastInsertRowid);
      recalculateLeaderboard(db);
      logAudit(db, newUserId, "auth.phone_register", "user", newUserId, `Registered via Phone.email (${fullPhone})`);

      user = db
        .prepare(
          `SELECT id, email, name, role, rank, trust_level, nda_signed, identity_verified, primary_domain, secondary_domains, phone
           FROM users WHERE id = ?`
        )
        .get(newUserId) as typeof user;
    } else {
      logAudit(db, user.id, "auth.phone_login", "user", user.id, `Signed in via Phone.email (${fullPhone})`);
    }

    if (!user) {
      return NextResponse.json({ error: "Failed to load authenticated user." }, { status: 500 });
    }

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
    console.error("Phone.email auth error:", err);
    return NextResponse.json({ error: "Phone verification failed. Please try again." }, { status: 500 });
  }
}
