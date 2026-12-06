"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, ShieldCheck, Plus, Bug, CheckCircle2, Globe } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Surface } from "@/components/ui/DesignSystem";

interface Org {
  id: number;
  name: string;
  domain: string;
  industry: string;
  verified: number;
}

interface Asset {
  id: number;
  org_id: number;
  type: string;
  value: string;
  ownership_verified: number;
  verification_method: string;
  verification_token: string;
}

interface CompanyReport {
  id: number;
  title: string;
  program_title: string;
  asset_value: string;
  severity: string;
  status: string;
  reporter_name: string;
  proof: string;
  suggested_fix: string;
  reward_amount: number | null;
}

export default function CompanyHubPage() {
  const { user } = useAuth();
  const [orgs, setOrgs] = useState<Org[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [reports, setReports] = useState<CompanyReport[]>([]);
  const [msg, setMsg] = useState("");

  // Org form
  const [orgName, setOrgName] = useState("");
  const [orgDomain, setOrgDomain] = useState("");
  const [orgIndustry, setOrgIndustry] = useState("FinTech");

  // Asset form
  const [assetOrgId, setAssetOrgId] = useState("");
  const [assetType, setAssetType] = useState<"domain" | "app" | "api">("domain");
  const [assetValue, setAssetValue] = useState("");

  // Program form
  const [progOrgId, setProgOrgId] = useState("");
  const [progTitle, setProgTitle] = useState("");
  const [progDesc, setProgDesc] = useState("");
  const [progMode, setProgMode] = useState<"bounty" | "pentest" | "soc">("bounty");
  const [progDomain, setProgDomain] = useState<"cybersec" | "fullstack" | "software" | "devops" | "aiml">("cybersec");
  const [progScope, setProgScope] = useState("");
  const [progVis, setProgVis] = useState<"public" | "private">("public");

  async function loadAll() {
    const [cRes, rRes] = await Promise.all([
      fetch("/api/company", { cache: "no-store" }),
      fetch("/api/reports", { cache: "no-store" }),
    ]);
    if (cRes.ok) {
      const cData = await cRes.json();
      setOrgs(cData.organizations || []);
      setAssets(cData.assets || []);
      if (cData.organizations?.[0]) {
        const firstId = String(cData.organizations[0].id);
        setAssetOrgId((prev) => prev || firstId);
        setProgOrgId((prev) => prev || firstId);
      }
    }
    if (rRes.ok) {
      const rData = await rRes.json();
      setReports(rData.reports || []);
    }
  }

  useEffect(() => {
    if (user?.role === "company" || user?.role === "admin") loadAll();
  }, [user]);

  async function createOrg(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_org", name: orgName, domain: orgDomain, industry: orgIndustry }),
    });
    const d = await res.json();
    if (res.ok) {
      setOrgName("");
      setOrgDomain("");
      setMsg("Organization onboarded! Now add and verify an asset.");
      await loadAll();
    } else setMsg(d.error);
  }

  async function addAsset(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_asset", orgId: assetOrgId, type: assetType, value: assetValue }),
    });
    const d = await res.json();
    if (res.ok) {
      setAssetValue("");
      setMsg(`Asset added with token ${d.verification_token}. Click Verify Ownership once DNS/file is placed.`);
      await loadAll();
    } else setMsg(d.error);
  }

  async function verifyAsset(assetId: number) {
    await fetch("/api/company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify_asset", assetId }),
    });
    setMsg("Asset ownership verified via DNS/well-known check!");
    await loadAll();
  }

  async function createProgram(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const scopeArr = progScope
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch("/api/programs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orgId: progOrgId,
        title: progTitle,
        description: progDesc,
        mode: progMode,
        domain: progDomain,
        scope: scopeArr,
        visibility: progVis,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setProgTitle("");
      setProgDesc("");
      setProgScope("");
      setMsg("Program launched and live in /programs!");
      await loadAll();
    } else setMsg(d.error);
  }

  async function triageReport(reportId: number, status: string) {
    await fetch(`/api/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setMsg(`Report #${reportId} updated to ${status.toUpperCase()} (points & reward recalculated).`);
    await loadAll();
  }

  if (!user || (user.role !== "company" && user.role !== "admin")) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 text-sm text-slate-300">
        Company or Admin role required.{" "}
        <Link href="/login" className="text-cyan-400 underline">Switch to NovaPay Company demo account</Link>.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Building2 className="h-6 w-6 text-cyan-400" />
          Company Security Hub
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Onboard organizations, verify asset ownership, launch Bounty/Pentest/SOC programs, and triage reports.
        </p>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {msg}
        </div>
      )}

      {/* Assets & Ownership Verification */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Surface className="p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Globe className="h-4 w-4 text-cyan-400" /> Verified Assets &amp; DNS/File Checks
          </h2>
          <div className="space-y-2.5">
            {assets.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] uppercase text-cyan-300">{a.type}</span>
                    <code className="text-xs font-semibold text-white">{a.value}</code>
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-slate-500">
                    {a.verification_method}: {a.verification_token}
                  </div>
                </div>
                {a.ownership_verified ? (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-1 text-[10px] font-semibold text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                ) : (
                  <button
                    onClick={() => verifyAsset(a.id)}
                    className="rounded-lg bg-cyan-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
                  >
                    Verify DNS
                  </button>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={addAsset} className="grid gap-2 border-t border-white/10 pt-4 sm:grid-cols-4">
            <select
              value={assetOrgId}
              onChange={(e) => setAssetOrgId(e.target.value)}
              className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-2 py-2 text-xs text-white"
            >
              {orgs.map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
            </select>
            <select
              value={assetType}
              onChange={(e) => setAssetType(e.target.value as "domain" | "app" | "api")}
              className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-2 py-2 text-xs text-white"
            >
              <option value="domain">Domain</option>
              <option value="api">API</option>
              <option value="app">App</option>
            </select>
            <input
              required
              value={assetValue}
              onChange={(e) => setAssetValue(e.target.value)}
              placeholder="auth.novapay.io"
              className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-2 py-2 text-xs text-white"
            />
            <button type="submit" className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">
              + Add Asset
            </button>
          </form>
        </Surface>

        {/* Launch Program & Onboard Org */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-emerald-400" /> Launch Security Program
            </h2>
            <form onSubmit={createProgram} className="space-y-3">
              <div className="grid gap-2 sm:grid-cols-3">
                <select
                  value={progOrgId}
                  onChange={(e) => setProgOrgId(e.target.value)}
                  className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                >
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
                <select
                  value={progDomain}
                  onChange={(e) => setProgDomain(e.target.value as "cybersec" | "fullstack" | "software" | "devops" | "aiml")}
                  className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                >
                  <option value="cybersec">Cybersecurity</option>
                  <option value="fullstack">Fullstack Dev</option>
                  <option value="software">Software Dev</option>
                  <option value="devops">DevOps &amp; Cloud</option>
                  <option value="aiml">AI &amp; ML</option>
                </select>
                <select
                  value={progMode}
                  onChange={(e) => setProgMode(e.target.value as "bounty" | "pentest" | "soc")}
                  className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
                >
                  <option value="bounty">Bounty / Challenge</option>
                  <option value="pentest">Audit / Pentest</option>
                  <option value="soc">SOC / Ops Support</option>
                </select>
              </div>
              <input
                required
                value={progTitle}
                onChange={(e) => setProgTitle(e.target.value)}
                placeholder="Program Title"
                className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
              />
              <input
                required
                value={progScope}
                onChange={(e) => setProgScope(e.target.value)}
                placeholder="In-scope domains (comma-separated, e.g. api.novapay.io, *.novapay.io)"
                className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
              />
              <textarea
                required
                rows={2}
                value={progDesc}
                onChange={(e) => setProgDesc(e.target.value)}
                placeholder="Scope description & objectives..."
                className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
              />
              <div className="flex items-center justify-between">
                <select
                  value={progVis}
                  onChange={(e) => setProgVis(e.target.value as "public" | "private")}
                  className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-1.5 text-xs text-white"
                >
                  <option value="public">Public Program</option>
                  <option value="private">Private (Vetted + NDA)</option>
                </select>
                <button type="submit" className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400">
                  Publish Program
                </button>
              </div>
            </form>
          </div>

          <form onSubmit={createOrg} className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 flex flex-wrap gap-2 items-center">
            <input
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="New Org Name"
              className="flex-1 min-w-[120px] rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-1.5 text-xs text-white"
            />
            <input
              required
              value={orgDomain}
              onChange={(e) => setOrgDomain(e.target.value)}
              placeholder="domain.com"
              className="flex-1 min-w-[120px] rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-1.5 text-xs text-white"
            />
            <input
              value={orgIndustry}
              onChange={(e) => setOrgIndustry(e.target.value)}
              placeholder="Industry"
              className="w-28 rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-1.5 text-xs text-white"
            />
            <button type="submit" className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700">
              Onboard Org
            </button>
          </form>
        </div>
      </div>

      {/* Incoming Vulnerability Reports Triage */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Bug className="h-5 w-5 text-emerald-400" /> Incoming Reports &amp; Triage Queue
        </h2>
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r.id} className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="mr-2 rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                    {r.severity}
                  </span>
                  <span className="text-sm font-bold text-white">{r.title}</span>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {r.program_title} • Asset: <code>{r.asset_value}</code> • Reporter: {r.reporter_name}
                  </div>
                </div>
                <span className="rounded bg-slate-800 px-2.5 py-1 text-[10px] font-semibold uppercase text-emerald-300">
                  {r.status}
                </span>
              </div>
              <div className="rounded bg-white/[0.05] backdrop-blur-md p-2.5 font-mono text-[11px] text-slate-300">
                <strong>PoC:</strong> {r.proof}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["triaged", "accepted", "fixed", "duplicate", "rejected"].map((st) => (
                  <button
                    key={st}
                    onClick={() => triageReport(r.id, st)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors ${
                      r.status === st
                        ? "bg-emerald-500 text-slate-950"
                        : "border border-white/15 bg-white/[0.05] backdrop-blur-md text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    Mark {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
