"use client";

import { useEffect, useState } from "react";
import { Activity, ShieldAlert, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

interface SocAlert {
  id: number;
  org_name: string;
  source: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  mitre_tactic: string;
  mitre_technique: string;
  raw_log: string;
  status: "open" | "investigating" | "escalated" | "resolved";
  assigned_name: string | null;
  resolution_notes: string;
  created_at: string;
}

export default function SocWorkspacePage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<SocAlert[]>([]);
  const [selected, setSelected] = useState<SocAlert | null>(null);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<SocAlert["status"]>("investigating");
  const [msg, setMsg] = useState("");

  async function loadAlerts() {
    const res = await fetch("/api/soc", { cache: "no-store" });
    const data = await res.json();
    const list = (data.alerts || []) as SocAlert[];
    setAlerts(list);
    if (list.length > 0 && !selected) {
      setSelected(list[0]);
      setNotes(list[0].resolution_notes || "");
      setStatus(list[0].status);
    }
  }

  useEffect(() => {
    loadAlerts();
  }, []);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setMsg("");
    const res = await fetch("/api/soc", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alertId: selected.id,
        status,
        resolutionNotes: notes,
        assignSelf: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed to update alert");
    } else {
      setMsg("Alert triaged & audit-logged.");
      await loadAlerts();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Activity className="h-6 w-6 text-cyan-400" />
          SOC Workspace (Wazuh &amp; ELK Sanitized Stream)
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Investigate sanitized SIEM alerts mapped to MITRE ATT&amp;CK tactics and escalate confirmed threats.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Alert Queue */}
        <div className="space-y-2.5">
          {alerts.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                setSelected(a);
                setNotes(a.resolution_notes || "");
                setStatus(a.status);
                setMsg("");
              }}
              className={`w-full rounded-xl border p-4 text-left transition-all ${
                selected?.id === a.id
                  ? "border-cyan-500 bg-white/[0.05] backdrop-blur-md"
                  : "border-white/10 bg-white/[0.05] backdrop-blur-md/50 hover:border-white/15"
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase">
                <span
                  className={
                    a.severity === "critical"
                      ? "text-rose-400"
                      : a.severity === "high"
                      ? "text-amber-400"
                      : "text-cyan-300"
                  }
                >
                  {a.severity} • {a.mitre_technique}
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">{a.status}</span>
              </div>
              <div className="mt-1.5 text-sm font-semibold text-white">{a.title}</div>
              <div className="mt-1 text-[11px] text-slate-400">
                {a.org_name} • {a.source}
              </div>
            </button>
          ))}
        </div>

        {/* Inspector */}
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-5">
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-cyan-400">
                    {selected.org_name} • {selected.source}
                  </div>
                  <h2 className="text-xl font-bold text-white mt-0.5">{selected.title}</h2>
                </div>
                <span className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
                  MITRE ATT&amp;CK: {selected.mitre_tactic} ({selected.mitre_technique})
                </span>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-400 mb-1.5">Sanitized SIEM Raw Event</div>
                <pre className="overflow-x-auto rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 font-mono text-xs text-emerald-300">
                  {selected.raw_log}
                </pre>
              </div>

              {user ? (
                <form onSubmit={handleUpdate} className="space-y-4 border-t border-white/10 pt-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">Triage Status</label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as SocAlert["status"])}
                        className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                      >
                        <option value="open">Open</option>
                        <option value="investigating">Investigating</option>
                        <option value="escalated">Escalated to Incident</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <div className="flex items-end text-xs text-slate-400">
                      Assigned: <span className="ml-1.5 font-semibold text-white">{selected.assigned_name || "Unassigned"}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Analyst Triage Notes</label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Document IOCs, containment actions, or false-positive rationale..."
                      className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                    >
                      Save Triage Update
                    </button>
                    {msg && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {msg}
                      </span>
                    )}
                  </div>
                </form>
              ) : (
                <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-3 text-xs text-slate-400">
                  <ShieldAlert className="h-4 w-4 text-amber-400" />
                  Sign in as a SOC Analyst, Researcher, or Company to triage alerts.
                </div>
              )}
            </>
          ) : (
            <div className="text-xs text-slate-400">Select an alert to inspect.</div>
          )}
        </div>
      </div>
    </div>
  );
}
