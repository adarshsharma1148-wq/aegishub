import { getDb } from "@/lib/db";
import { RoleHomeClient } from "@/components/RoleHomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = getDb();
  const stats = {
    programs: (db.prepare(`SELECT COUNT(*) AS c FROM programs WHERE status = 'active'`).get() as { c: number }).c,
    labs: (db.prepare(`SELECT COUNT(*) AS c FROM challenges`).get() as { c: number }).c,
    orgs: (db.prepare(`SELECT COUNT(*) AS c FROM organizations WHERE verified = 1`).get() as { c: number }).c,
    rewards: (db.prepare(`SELECT COALESCE(SUM(amount), 0) AS s FROM rewards`).get() as { s: number }).s,
    alerts: (db.prepare(`SELECT COUNT(*) AS c FROM soc_alerts`).get() as { c: number }).c,
  };

  return <RoleHomeClient stats={stats} />;
}
