import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const { command } = await req.json();
  const cmd = String(command || "").trim();

  const db = getDb();
  const challenge = db
    .prepare(`SELECT artifacts_json, lab_image FROM challenges WHERE slug = ?`)
    .get(slug) as { artifacts_json: string; lab_image: string } | undefined;

  if (!challenge) {
    return NextResponse.json({ error: "Lab not found" }, { status: 404 });
  }

  if (!cmd) {
    return NextResponse.json({ output: "" });
  }

  // Block outbound network simulation
  if (/^(ping|wget|nc|nmap)\s+https?:\/\/|8\.8\.8\.8|1\.1\.1\.1/i.test(cmd)) {
    return NextResponse.json({
      output: `[SANDBOX POLICY] Outbound egress traffic is BLOCKED in ${challenge.lab_image}. Only internal lab artifacts are reachable.`,
    });
  }

  const artifacts = JSON.parse(challenge.artifacts_json || "{}");
  const commands = (artifacts.terminalCommands || {}) as Record<string, string>;

  if (commands[cmd]) {
    return NextResponse.json({ output: commands[cmd] });
  }

  if (cmd === "clear") {
    return NextResponse.json({ output: "__CLEAR__" });
  }

  if (cmd === "whoami") {
    return NextResponse.json({ output: "sandbox-analyst (uid=1000, isolated-net=true)" });
  }

  return NextResponse.json({
    output: `Command not recognized in sandbox: "${cmd}". Type "help" to list available lab commands.`,
  });
}
