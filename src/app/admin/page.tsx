"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Lock, ShieldCheck, ScrollText, Users, Server, RefreshCw, Download, Search } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedLoader, Surface } from "@/components/ui/DesignSystem";
import { DomainMetricsChart } from "@/components/ui/DomainCharts";

interface AdminData {
  stats: {
    totalUsers: number;
    activePrograms: number;
    totalReports: number;
    paidRewards: number;
    openAlerts: number;
    totalLogs: number;
    totalLabs: number;
  };
  serverHealth: {
    nodeVersion: string;
    env: string;
    uptimeSec: number;
    memoryMb: number;
    dbPath: string;
    dbSizeKb: number;
  };
  users: Array<{
    id: number;
    email: string;
    name: string;
    role: string;
    rank: number;
    trust_level: string;
    nda_signed: number;
    identity_verified: number;
  }>;
  auditLogs: Array<{
    id: number;
    actor_name: string | null;
    actor_role: string | null;
    action: string;
    target_type: string;
    details: string;
    created_at: string;
  }>;
}

const LOG_CATEGORIES = ["all", "auth", "lab", "report", "scope", "soc", "hire", "org", "program", "admin", "trust"];

export default function AdminConsolePage() {
  const { user } = useAuth();
  const [data, setData] = useState<AdminData | null>(null);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const loadAdmin = useCallback(async () => {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (search.trim()) params.set("q", search.trim());
    const res = await fetch(`/api/admin?${params.toString()}`, { cache: "no-store" });
    if (res.ok) setData(await res.json());
  }, [category, search]);

  useEffect(() => {
    if (user?.role === "admin") loadAdmin();
  }, [user, loadAdmin]);

  useEffect(() => {
    if (!autoRefresh || user?.role !== "admin") return;
    const t = setInterval(() => loadAdmin(), 5000);
    return () => clearInterval(t);
  }, [autoRefresh, user, loadAdmin]);

  async function vetUser(userId: number) {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "vet_user", targetId: userId }),
    });
    await loadAdmin();
  }

  function exportLogsJson() {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data.auditLogs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aegishub-audit-logs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="glass-card rounded-xl p-6 text-sm text-slate-300">
        Admin role required.{" "}
        <Link href="/login" className="text-amber-400 underline">Switch to Platform Admin demo account</Link>.
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-card rounded-2xl p-10">
        <AnimatedLoader label="Loading admin governance telemetry..." />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Lock className="h-6 w-6 text-amber-400" />
            Admin Governance &amp; Server Logs Console
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Live server telemetry, researcher KYC/NDA vetting, and filterable security audit logs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRefresh((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              autoRefresh
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-white/15 bg-white/[0.05] backdrop-blur-md text-slate-400"
            }`}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${autoRefresh ? "animate-spin" : ""}`} />
            Live Logs: {autoRefresh ? "ON (5s)" : "PAUSED"}
          </button>
          <button
            onClick={exportLogsJson}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
        </div>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
        {[
          { label: "Total Users", val: data.stats.totalUsers },
          { label: "Active Programs", val: data.stats.activePrograms },
          { label: "Domain Labs", val: data.stats.totalLabs },
          { label: "Total Reports", val: data.stats.totalReports },
          { label: "Rewards Issued", val: `$${data.stats.paidRewards.toLocaleString()}` },
          { label: "Total Log Events", val: data.stats.totalLogs },
        ].map((s) => (
          <div key={s.label} className="glass-card rounded-xl p-4">
            <div className="text-xl font-bold text-white">{s.val}</div>
            <div className="text-xs text-slate-400">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Platform Analytics Chart */}
      <Surface className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Live Platform Entity Distribution</h2>
            <p className="text-xs text-slate-400">Real-time counts from platform database</p>
          </div>
        </div>
        <DomainMetricsChart
          accentHex="#f59e0b"
          height={180}
          data={[
            { name: "Users", value: data.stats.totalUsers },
            { name: "Programs", value: data.stats.activePrograms },
            { name: "Labs", value: data.stats.totalLabs },
            { name: "Reports", value: data.stats.totalReports },
            { name: "Alerts", value: data.stats.openAlerts },
            { name: "Logs", value: data.stats.totalLogs },
          ]}
        />
      </Surface>

      {/* Server Runtime Telemetry */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-cyan-300 mb-3">
          <Server className="h-4 w-4" /> Server Runtime &amp; Storage Telemetry
        </div>
        <div className="grid gap-3 text-xs sm:grid-cols-5">
          <div className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3">
            <div className="text-slate-400">Runtime</div>
            <div className="font-mono font-semibold text-white mt-0.5">{data.serverHealth.nodeVersion} ({data.serverHealth.env})</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3">
            <div className="text-slate-400">Uptime</div>
            <div className="font-mono font-semibold text-emerald-400 mt-0.5">{data.serverHealth.uptimeSec}s</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3">
            <div className="text-slate-400">Memory RSS</div>
            <div className="font-mono font-semibold text-white mt-0.5">{data.serverHealth.memoryMb} MB</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3">
            <div className="text-slate-400">SQLite DB Size</div>
            <div className="font-mono font-semibold text-white mt-0.5">{data.serverHealth.dbSizeKb} KB</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3">
            <div className="text-slate-400">Open SOC Alerts</div>
            <div className="font-mono font-semibold text-amber-300 mt-0.5">{data.stats.openAlerts}</div>
          </div>
        </div>
      </div>

      {/* Immutable Security & Server Audit Logs */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-amber-400" /> Live Security &amp; Server Audit Logs ({data.auditLogs.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search action, actor, or details..."
              className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md pl-8 pr-3 py-1.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors ${
                category === cat
                  ? "bg-amber-500 text-slate-950"
                  : "border border-white/10 bg-white/[0.04] backdrop-blur-md text-slate-400 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {data.auditLogs.length === 0 ? (
            <div className="text-xs text-slate-500 py-4">No log events match this filter.</div>
          ) : (
            data.auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[10px] text-slate-500">#{log.id}</span>
                  <code className="rounded bg-amber-500/15 px-1.5 py-0.5 text-amber-300">{log.action}</code>
                  <span className="text-slate-200">{log.details}</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  {log.actor_name ? `${log.actor_name} (${log.actor_role})` : "System"} • {log.created_at}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* User Trust Management */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Users className="h-4 w-4 text-cyan-400" /> User Vetting &amp; Trust Levels
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 text-[11px] uppercase text-slate-400">
              <tr>
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Rank</th>
                <th className="py-2 pr-4">Trust</th>
                <th className="py-2 pr-4">KYC / NDA</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-white">{u.name}</div>
                    <div className="text-[11px] text-slate-500">{u.email}</div>
                  </td>
                  <td className="py-3 pr-4 uppercase text-cyan-300">{u.role}</td>
                  <td className="py-3 pr-4 font-mono text-emerald-400">{u.rank}</td>
                  <td className="py-3 pr-4 uppercase text-slate-300">{u.trust_level}</td>
                  <td className="py-3 pr-4 text-slate-400">
                    {u.identity_verified ? "KYC ✓" : "KYC ✗"} • {u.nda_signed ? "NDA ✓" : "NDA ✗"}
                  </td>
                  <td className="py-3 text-right">
                    {u.trust_level !== "vetted" ? (
                      <button
                        onClick={() => vetUser(u.id)}
                        className="inline-flex items-center gap-1 rounded bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" /> Vet &amp; Approve
                      </button>
                    ) : (
                      <span className="text-[11px] text-emerald-400">Vetted</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
