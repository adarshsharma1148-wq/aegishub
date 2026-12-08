"use client";

import { useEffect, useState, useCallback } from "react";
import { FolderGit2, Heart, MessageSquare, ExternalLink, Plus, Kanban, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedSwitchTabs } from "@/components/ui/DesignSystem";

interface ProjectItem {
  id: number;
  title: string;
  summary: string;
  repo_url: string;
  tags: string;
  author_name: string;
  domain_name: string;
  domain_slug: string;
  like_count: number;
  liked: boolean;
  comments: Array<{ id: number; author_name: string; body: string }>;
}

interface DomainOpt {
  id: number;
  slug: string;
  name: string;
  short_name: string;
}

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [domains, setDomains] = useState<DomainOpt[]>([]);
  const [domainFilter, setDomainFilter] = useState("");
  const [commentText, setCommentText] = useState<Record<number, string>>({});

  // Create form
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [domainId, setDomainId] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [tags, setTags] = useState("");
  const [msg, setMsg] = useState("");
  const [openKanban, setOpenKanban] = useState<number | null>(null);
  const [kanbanTasks, setKanbanTasks] = useState<Array<{ id: number; title: string; milestone: string; status: string }>>([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [kanbanMsg, setKanbanMsg] = useState("");

  async function loadKanban(pid: number) {
    setKanbanMsg("");
    const res = await fetch(`/api/project-tasks?projectId=${pid}`, { cache: "no-store" });
    if (res.ok) setKanbanTasks((await res.json()).tasks || []);
  }

  async function addKanbanTask(pid: number, e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setKanbanMsg("");
    const res = await fetch("/api/project-tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: pid, title: newTaskTitle }),
    });
    if (!res.ok) {
      const d = await res.json();
      setKanbanMsg(d.error || "Sign in to add Kanban tasks.");
      return;
    }
    setNewTaskTitle("");
    await loadKanban(pid);
  }

  async function moveKanbanTask(pid: number, taskId: number, status: string) {
    setKanbanMsg("");
    const res = await fetch("/api/project-tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: taskId, status }),
    });
    if (!res.ok) {
      const d = await res.json();
      setKanbanMsg(d.error || "Sign in to move Kanban tasks.");
      return;
    }
    await loadKanban(pid);
  }

  async function deleteKanbanTask(pid: number, taskId: number) {
    setKanbanMsg("");
    const res = await fetch("/api/project-tasks", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: taskId }),
    });
    if (!res.ok) {
      const d = await res.json();
      setKanbanMsg(d.error || "Sign in to delete Kanban tasks.");
      return;
    }
    await loadKanban(pid);
  }

  const loadProjects = useCallback(async () => {
    const q = domainFilter ? `?domain=${encodeURIComponent(domainFilter)}` : "";
    const res = await fetch(`/api/projects${q}`, { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setProjects(d.projects || []);
      setDomains(d.domains || []);
      if (d.domains?.[0] && !domainId) setDomainId(String(d.domains[0].id));
    }
  }, [domainFilter, domainId]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function publishProject(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, summary, domainId, repoUrl, tags }),
    });
    const d = await res.json();
    if (!res.ok) {
      setMsg(d.error || "Failed to publish");
    } else {
      setTitle("");
      setSummary("");
      setRepoUrl("");
      setTags("");
      setMsg("Project published!");
      await loadProjects();
    }
  }

  async function toggleLike(pid: number) {
    await fetch(`/api/projects/${pid}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "like" }),
    });
    await loadProjects();
  }

  async function addComment(pid: number, e: React.FormEvent) {
    e.preventDefault();
    const body = commentText[pid] || "";
    if (!body.trim()) return;
    await fetch(`/api/projects/${pid}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "comment", body }),
    });
    setCommentText((prev) => ({ ...prev, [pid]: "" }));
    await loadProjects();
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FolderGit2 className="h-6 w-6 text-emerald-400" />
          Student Projects &amp; Community Showcase
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Share projects you built across all 5 engineering domains, get feedback, and showcase your portfolio to hiring companies.
        </p>
      </div>

      {/* Filter pills */}
      <AnimatedSwitchTabs
        layoutId="projects-domain-filter"
        active={domainFilter || "all"}
        onChange={(next) => setDomainFilter(next === "all" ? "" : next)}
        tabs={[
          { id: "all", label: "All Domains" },
          ...domains.map((d) => ({ id: d.slug, label: d.short_name })),
        ]}
      />

      {/* Publish Project */}
      {user && (
        <form onSubmit={publishProject} className="glass-card rounded-2xl p-6 space-y-4">
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Plus className="h-4 w-4 text-emerald-400" /> Post Your Project
          </div>
          {msg && <div className="text-xs text-emerald-300">{msg}</div>}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project Title"
              className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
            />
            <select
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
            >
              {domains.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Describe what you built and the architecture..."
            className="w-full rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
            />
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags (e.g. python, nextjs, docker)"
              className="rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
            />
          </div>
          <button type="submit" className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400">
            Publish Project
          </button>
        </form>
      )}

      {/* Projects List */}
      <div className="space-y-4">
        {projects.map((p) => (
          <div key={p.id} className="glass-card rounded-2xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">{p.title}</h2>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-300">
                  {p.domain_name}
                </span>
              </div>
              <span className="text-xs text-slate-400">by {p.author_name}</span>
            </div>
            <p className="text-sm text-slate-300">{p.summary}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                {p.repo_url && (
                  <a href={p.repo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-400 hover:underline">
                    <ExternalLink className="h-3.5 w-3.5" /> Repository
                  </a>
                )}
                <span>Tags: {p.tags || "none"}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (openKanban === p.id) setOpenKanban(null);
                    else {
                      setOpenKanban(p.id);
                      loadKanban(p.id);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                >
                  <Kanban className="h-3.5 w-3.5" /> {openKanban === p.id ? "Hide Kanban" : "Kanban Board"}
                </button>
                <button
                  onClick={() => toggleLike(p.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold ${
                    p.liked ? "border-rose-500/40 bg-rose-500/15 text-rose-300" : "border-white/15 bg-white/[0.04] backdrop-blur-md text-slate-300"
                  }`}
                >
                  <Heart className="h-3.5 w-3.5" /> {p.like_count}
                </button>
              </div>
            </div>

            {openKanban === p.id && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4 space-y-3">
                <form onSubmit={(e) => addKanbanTask(p.id, e)} className="flex gap-2">
                  <input
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Add milestone task..."
                    className="flex-1 rounded-lg border border-white/10 bg-white/[0.05] backdrop-blur-md px-3 py-1.5 text-xs text-white"
                  />
                  <button type="submit" className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400">
                    + Task
                  </button>
                </form>
                {kanbanMsg && (
                  <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
                    {kanbanMsg} (<a href="/login" className="underline text-amber-300">Sign in</a>)
                  </div>
                )}
                <div className="grid gap-3 md:grid-cols-3">
                  {[
                    { key: "todo", label: "To Do", next: "in_progress", nextLabel: "Start" },
                    { key: "in_progress", label: "In Progress", next: "done", nextLabel: "Done" },
                    { key: "done", label: "Done", next: "todo", nextLabel: "Reopen" },
                  ].map((col) => (
                    <div key={col.key} className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-3 space-y-2">
                      <div className="text-[11px] font-bold uppercase text-slate-400">{col.label}</div>
                      {kanbanTasks
                        .filter((t) => t.status === col.key)
                        .map((t) => (
                          <div key={t.id} className="rounded-lg border border-white/10 bg-white/[0.04] backdrop-blur-md p-2.5 text-xs space-y-1.5">
                            <div className="text-white font-medium">{t.title}</div>
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => moveKanbanTask(p.id, t.id, col.next)}
                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 hover:underline"
                              >
                                {col.nextLabel} <ArrowRight className="h-2.5 w-2.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteKanbanTask(p.id, t.id)}
                                className="text-[10px] text-rose-400 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {p.comments.length > 0 && (
              <div className="space-y-1.5 border-t border-white/10 pt-3">
                {p.comments.map((c) => (
                  <div key={c.id} className="text-xs text-slate-300">
                    <strong className="text-white">{c.author_name}:</strong> {c.body}
                  </div>
                ))}
              </div>
            )}

            {user && (
              <form onSubmit={(e) => addComment(p.id, e)} className="flex gap-2 pt-1">
                <input
                  value={commentText[p.id] || ""}
                  onChange={(e) => setCommentText((prev) => ({ ...prev, [p.id]: e.target.value }))}
                  placeholder="Write a comment..."
                  className="flex-1 rounded-lg border border-white/15 bg-white/[0.04] backdrop-blur-md px-3 py-1.5 text-xs text-white"
                />
                <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-white hover:bg-slate-700">
                  <MessageSquare className="h-3.5 w-3.5" /> Comment
                </button>
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
