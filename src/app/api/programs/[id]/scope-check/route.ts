import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { checkTargetScope } from "@/lib/security";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const { target } = await req.json();
  const db = getDb();
  const user = await getSessionUser();

  const program = db.prepare(`SELECT id, scope, out_of_scope FROM programs WHERE id = ?`).get(Number(id)) as
    | { id: number; scope: string; out_of_scope: string }
    | undefined;
  if (!program) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  const result = checkTargetScope(
    String(target || ""),
    JSON.parse(program.scope || "[]"),
    JSON.parse(program.out_of_scope || "[]")
  );

  if (!result.inScope) {
    logAudit(
      db,
      user?.id ?? null,
      "scope.blocked",
      "program",
      program.id,
      `Out-of-scope check flagged target "${target}": ${result.reason}`
    );
  }

  return NextResponse.json(result);
}
