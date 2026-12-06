"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bot, X, Send, Sparkles, ArrowUpRight } from "lucide-react";
import { useAuth } from "./AuthProvider";

interface ChatMsg {
  sender: "ai" | "user";
  text: string;
  links?: Array<{ label: string; href: string }>;
}

export function AegisAiWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      sender: "ai",
      text: "Hi! I'm **AegisAI**, trained on AegisHub. Ask me anything about roles, scoring, scope checks, labs, or company verification.",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const quickPrompts =
    user?.role === "company"
      ? ["How do I verify my domain?", "How do I triage & pay rewards?", "How do I hire talent?"]
      : user?.role === "admin"
      ? ["How does user vetting work?", "Where are audit logs?", "Explain the scoring formula"]
      : user?.primary_domain && user.primary_domain !== "cybersecurity"
      ? [`Suggest a ${user.primary_domain} project`, "Explain my skill matrix", "How do Code Labs work?"]
      : ["How do I unlock private programs?", "Explain the scoring formula", "How do Practice Labs work?"];

  async function askAi(questionText: string) {
    const q = questionText.trim();
    if (!q || sending) return;
    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: q }]);
    setSending(true);
    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { sender: "ai", text: data.answer, links: data.links }]);
    } catch {
      setMessages((prev) => [...prev, { sender: "ai", text: "Connection hiccup — please try again." }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="glass-pill glass-border-animated group flex items-center gap-2.5 rounded-full px-4 py-3 text-xs font-semibold text-white transition-all duration-300 hover:scale-105"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
          </span>
          <Bot className="h-4 w-4 text-cyan-300" />
          <span>Ask AegisAI</span>
        </button>
      ) : (
        <div className="glass-card glass-border-animated flex h-[470px] w-[350px] sm:w-[390px] flex-col overflow-hidden rounded-2xl animate-fade-up">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] backdrop-blur-xl px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">AegisAI Assistant</div>
                <div className="text-[10px] text-cyan-300">Project-Trained • Instant Answers</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed whitespace-pre-line ${
                    m.sender === "user"
                      ? "bg-gradient-to-b from-white to-slate-200 text-slate-950 font-medium shadow-sm"
                      : "glass-pill text-slate-200"
                  }`}
                >
                  {m.text}
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/10 pt-2">
                      {m.links.map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-md bg-cyan-500/15 border border-cyan-400/25 px-2 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 transition-colors"
                        >
                          {l.label} <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-white/[0.03] px-3 py-2">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                onClick={() => askAi(qp)}
                className="glass-pill whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] text-slate-200"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAi(input);
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-white/[0.04] p-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AegisAI..."
              className="flex-1 bg-transparent px-2 py-1 text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending}
              className="rounded-lg bg-gradient-to-b from-white to-slate-200 p-2 text-slate-950 hover:to-white disabled:opacity-50 transition-all"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
