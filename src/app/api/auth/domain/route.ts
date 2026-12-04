import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { isValidCareerDomain } from "@/lib/domainWorkspaces";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { primaryDomain, secondaryDomains } = await req.json();
  if (!isValidCareerDomain(primaryDomain)) {
    return NextResponse.json({ error: "Invalid primary domain selected" }, { status: 400 });
  }

  const safeSecondary = Array.isArray(secondaryDomains)
    ? secondaryDomains.filter((d) => isValidCareerDomain(d) && d !== primaryDomain)
    : [];

  const db = getDb();
  db.prepare(`UPDATE users SET primary_domain = ?, secondary_domains = ? WHERE id = ?`).run(
    primaryDomain,
    JSON.stringify(safeSecondary),
    user.id
  );

  logAudit(
    db,
    user.id,
    "domain.selected",
    "user",
    user.id,
    `Primary domain set to ${primaryDomain} (secondary: ${safeSecondary.join(",") || "none"})`
  );

  return NextResponse.json({
    ok: true,
    primaryDomain,
    secondaryDomains: safeSecondary,
    redirectTo: `/dashboard/${primaryDomain}`,
  });
}
