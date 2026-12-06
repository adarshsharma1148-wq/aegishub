"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Trash2, Plus, StickyNote, Bookmark, CalendarClock, ExternalLink } from "lucide-react";
import { CAREER_DOMAIN_LIST, CareerDomainSlug, isValidCareerDomain } from "@/lib/domainWorkspaces";
import { useAuth } from "@/components/AuthProvider";
import { AnimatedSwitchTabs } from "@/components/ui/DesignSystem";

interface TaskItem {
  id: number;
  domain: string;
  title: string;
  due_time: string;
  priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "done";
}

interface NoteItem {
  id: number;
  folder: string;
  domain: string;
  title: string;
  content: string;
  updated_at: string;
}

interface BookmarkItem {
  id: number;
  domain: string;
  title: string;
  url: string;
}

export default function PersonalWorkspacePage() {
  const { user, loading: authLoading } = useAuth();
  const [selectedDomain, setSelectedDomain] = useState<CareerDomainSlug>("ai-ml");
  const [tab, setTab] = useState<"tasks" | "notes" | "bookmarks">("tasks");
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [search, setSearch] = useState("");

  // Task form
  const [taskTitle, setTaskTitle] = useState("");
  const [dueTime, setDueTime] = useState("18:00");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  // Note form
  const [noteFolder, setNoteFolder] = useState("Study Journal");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");

  // Bookmark form
  const [bmTitle, setBmTitle] = useState("");
  const [bmUrl, setBmUrl] = useState("");

  const loadWorkspace = useCallback(async () => {
    const res = await fetch("/api/workspace", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      setTasks(d.tasks || []);
      setNotes(d.notes || []);
      setBookmarks(d.bookmarks || []);
    }
  }, []);

  useEffect(() => {
    if (isValidCareerDomain(user?.primary_domain)) {
      setSelectedDomain(user!.primary_domain as CareerDomainSlug);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadWorkspace();
  }, [user, loadWorkspace]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "task", domain: selectedDomain, title: taskTitle, dueTime, priority }),
    });
    if (res.ok) {
      setTaskTitle("");
      await loadWorkspace();
    }
  }

  async function toggleTask(t: TaskItem) {
    const nextStatus = t.status === "done" ? "todo" : "done";
    await fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "task", id: t.id, status: nextStatus }),
    });
    await loadWorkspace();
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "note", domain: selectedDomain, folder: noteFolder, title: noteTitle, content: noteContent }),
    });
    if (res.ok) {
      setNoteTitle("");
      setNoteContent("");
      await loadWorkspace();
    }
  }

  async function addBookmark(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "bookmark", domain: selectedDomain, title: bmTitle, url: bmUrl }),
    });
    if (res.ok) {
      setBmTitle("");
      setBmUrl("");
      await loadWorkspace();
    }
  }

  async function deleteItem(kind: "task" | "note" | "bookmark", id: number) {
    await fetch("/api/workspace", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id }),
    });
    await loadWorkspace();
  }

  if (!authLoading && !user) {
    return (
      <div className="glass-card rounded-2xl p-6 text-sm text-slate-300">
        Please <Link href="/login" className="text-emerald-400 underline">sign in</Link> to open your Personal Technical Workspace.
      </div>
    );
  }

  const domainTasks = tasks.filter((t) => t.domain === selectedDomain);
  const domainNotes = notes.filter((n) => n.domain === selectedDomain);
  const domainBookmarks = bookmarks.filter((b) => b.domain === selectedDomain);

  const filteredNotes = domainNotes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.folder.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 pb-16"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Personal Technical Workspace</h1>
          <p className="text-sm text-slate-400">
            Strictly scoped to your selected course/domain — zero items from other domains.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value as CareerDomainSlug)}
            className="glass-pill rounded-xl px-3.5 py-2 text-xs font-semibold text-white bg-white/[0.04] backdrop-blur-md focus:outline-none"
          >
            {CAREER_DOMAIN_LIST.map((d) => (
              <option key={d.slug} value={d.slug} className="bg-white/[0.04] backdrop-blur-md text-white">
                Course: {d.title}
              </option>
            ))}
          </select>
          <Link
            href={`/dashboard/${selectedDomain}`}
            className="glass-pill rounded-xl px-4 py-2 text-xs font-semibold text-emerald-300"
          >
            Dashboard →
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <AnimatedSwitchTabs
        layoutId="workspace-tabs"
        active={tab}
        onChange={(next) => setTab(next)}
        tabs={[
          { id: "tasks", label: `Tasks & Daily Planner (${domainTasks.length})`, icon: <CalendarClock className="h-3.5 w-3.5" /> },
          { id: "notes", label: `Technical Notes (${domainNotes.length})`, icon: <StickyNote className="h-3.5 w-3.5" /> },
          { id: "bookmarks", label: `Bookmarks (${domainBookmarks.length})`, icon: <Bookmark className="h-3.5 w-3.5" /> },
        ]}
      />

      {/* TASKS & PLANNER */}
      {tab === "tasks" && (
        <div className="space-y-5">
          <form onSubmit={addTask} className="glass-card rounded-2xl p-5 flex flex-wrap gap-2.5 items-center">
            <input
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add a study task or engineering goal..."
              className="flex-1 min-w-[200px] rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2 text-xs text-white"
            />
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
              className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3 py-2 text-xs text-white"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <button type="submit" className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400">
              <Plus className="h-3.5 w-3.5" /> Add Task
            </button>
          </form>

          <div className="space-y-2.5">
            {domainTasks.length === 0 ? (
              <div className="glass-card rounded-2xl p-6 text-center text-xs text-slate-400">No tasks in {selectedDomain} yet. Add one above!</div>
            ) : (
              domainTasks.map((t) => (
                <div key={t.id} className="glass-card rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                  <button onClick={() => toggleTask(t)} className="flex items-center gap-3 text-left flex-1">
                    {t.status === "done" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-500 shrink-0" />
                    )}
                    <div>
                      <div className={`text-sm font-medium ${t.status === "done" ? "line-through text-slate-500" : "text-white"}`}>
                        {t.title}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {t.due_time && `Due ${t.due_time} • `}Priority: <span className="uppercase">{t.priority}</span> • {t.domain}
                      </div>
                    </div>
                  </button>
                  <button onClick={() => deleteItem("task", t.id)} className="text-slate-500 hover:text-rose-400 p-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* NOTES & FOLDERS */}
      {tab === "notes" && (
        <div className="space-y-5">
          <form onSubmit={addNote} className="glass-card rounded-2xl p-5 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note Title (e.g. Kubernetes RBAC Cheatsheet)"
                className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2 text-xs text-white"
              />
              <input
                value={noteFolder}
                onChange={(e) => setNoteFolder(e.target.value)}
                placeholder="Folder (e.g. Study Journal, Interview Prep)"
                className="rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2 text-xs text-white"
              />
            </div>
            <textarea
              required
              rows={3}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write technical notes, commands, or code snippets..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2 text-xs text-white"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400">
              <Plus className="h-3.5 w-3.5" /> Save Note
            </button>
          </form>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes by title, folder, or content..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2 text-xs text-white"
          />

          <div className="grid gap-4 md:grid-cols-2">
            {filteredNotes.map((n) => (
              <div key={n.id} className="glass-card rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                    {n.folder}
                  </span>
                  <button onClick={() => deleteItem("note", n.id)} className="text-slate-500 hover:text-rose-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="text-base font-bold text-white">{n.title}</h3>
                <p className="text-xs text-slate-300 whitespace-pre-line">{n.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BOOKMARKS */}
      {tab === "bookmarks" && (
        <div className="space-y-5">
          <form onSubmit={addBookmark} className="glass-card rounded-2xl p-5 flex flex-wrap gap-2.5">
            <input
              required
              value={bmTitle}
              onChange={(e) => setBmTitle(e.target.value)}
              placeholder="Resource Title"
              className="flex-1 min-w-[180px] rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2 text-xs text-white"
            />
            <input
              required
              type="url"
              value={bmUrl}
              onChange={(e) => setBmUrl(e.target.value)}
              placeholder="https://..."
              className="flex-1 min-w-[200px] rounded-xl border border-white/10 bg-white/[0.04] backdrop-blur-md px-3.5 py-2 text-xs text-white"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950">
              <Plus className="h-3.5 w-3.5" /> Save Bookmark
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            {domainBookmarks.length === 0 ? (
              <div className="glass-card rounded-2xl p-6 text-center text-xs text-slate-400 sm:col-span-2">
                No bookmarks saved for {selectedDomain} yet.
              </div>
            ) : (
              domainBookmarks.map((b) => (
              <div key={b.id} className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3">
                <a href={b.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:underline truncate">
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" /> {b.title}
                </a>
                <button onClick={() => deleteItem("bookmark", b.id)} className="text-slate-500 hover:text-rose-400">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}
