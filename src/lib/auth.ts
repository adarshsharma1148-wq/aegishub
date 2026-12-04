import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";

const SESSION_COOKIE = "aegishub_session";
const SECRET = process.env.AUTH_SECRET || "aegishub-proposal-v2-dev-secret-key";

export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: "researcher" | "student" | "company" | "admin";
  rank: number;
  trust_level: "standard" | "verified" | "vetted";
  nda_signed: number;
  identity_verified: number;
  skills: string;
  bio: string;
  primary_domain: string | null;
  secondary_domains: string;
}

export function signToken(userId: number): string {
  const payload = `${userId}.${Date.now()}`;
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userIdStr, ts, sig] = parts;
  const payload = `${userIdStr}.${ts}`;
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return null;
    }
  } catch {
    return null;
  }
  const id = Number(userIdStr);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const userId = verifyToken(token);
  if (!userId) return null;

  const db = getDb();
  const user = db
    .prepare(
      `SELECT id, email, name, role, rank, trust_level, nda_signed, identity_verified, skills, bio, primary_domain, secondary_domains FROM users WHERE id = ?`
    )
    .get(userId) as SessionUser | undefined;
  return user ?? null;
}

export { SESSION_COOKIE };
