"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Send, Copy, Check, Download, ArrowRight, Terminal, Loader2, Bot, User, RefreshCw } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  phase: string;
}

const REFINE_ACTIONS = [
  { label: "Shorter", prompt: "Make it shorter and more concise." },
  { label: "More detail", prompt: "Expand with more specific details, examples, and data." },
  { label: "More aggressive", prompt: "Rewrite with bolder, more ambitious recommendations." },
  { label: "Add metrics", prompt: "Add specific KPIs, benchmarks, and success metrics." },
  { label: "As table", prompt: "Reorganize key information into markdown tables." },
];

export default function OpenChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [phase, setPhase] = useState<string>("routing");
  const [copied, setCopied] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(content: string) {
    if (!content.trim() || loading) return;

    const userMsg: Message = { role: "user", content: content.trim(), phase };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/auto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: content.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (data.sessionId) setSessionId(data.sessionId);
      const newPhase = data.phase || phase;
      setPhase(newPhase);

      setMessages((prev) => [...prev, { role: "assistant", content: data.response, phase: newPhase }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `**Error:** ${err instanceof Error ? err.message : "Something went wrong."}`, phase },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function copyMessage(index: number, content: string) {
    navigator.clipboard.writeText(content);
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  }

  function downloadMessage(content: string) {
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "agent-output.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const QUICK_STARTS = [
    { label: "Audit my Google Ads", desc: "Full PPC audit with fixes" },
    { label: "SEO content plan", desc: "Keywords + content calendar" },
    { label: "Social media launch", desc: "Multi-channel campaign" },
    { label: "Generate ad copy", desc: "Multi-platform creatives" },
    { label: "Growth strategy", desc: "Experiments + funnel" },
    { label: "LinkedIn thought leadership", desc: "Content + profile" },
    { label: "Outbound sales sequences", desc: "Email + LinkedIn" },
    { label: "China market entry", desc: "WeChat, Douyin, RED" },
  ];

  const isInAgentPhase = phase === "agent";
  const lastAssistantIdx = messages.reduce((acc, m, i) => (m.role === "assistant" ? i : acc), -1);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {/* Phase indicator */}
        <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground font-mono pb-3 border-b border-border">
          <div className={`w-2 h-2 rounded-full ${
            loading ? "animate-pulse-slow bg-white" : 
            phase === "agent" ? "bg-white" : "bg-white/40"
          }`} />
          <span>
            {phase === "routing" && "ready — describe what you need"}
            {phase === "intake" && "gathering a few details"}
            {phase === "agent" && "specialist agent active"}
          </span>
        </div>

        {/* Empty state */}
        {messages.length === 0 && (
          <div className="py-6 animate-fade-in">
            <p className="text-sm text-muted-foreground mb-5">
              quick start, or type anything below
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUICK_STARTS.map((qs) => (
                <button
                  key={qs.label}
                  onClick={() => sendMessage(qs.label)}
                  className="group text-left px-4 py-3 border border-border hover:border-white/40 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-mono text-white">{qs.label.toLowerCase()}</span>
                    <ArrowRight size={12} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-[11px] text-muted-foreground">{qs.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, i) => (
          <div key={i} className={`animate-fade-in ${msg.role === "user" ? "flex justify-end" : ""}`}>
            {msg.role === "user" ? (
              <div className="max-w-[80%] flex gap-3 items-start">
                <div className="px-4 py-2.5 border border-border text-[13px] font-mono text-white">
                  {msg.content}
                </div>
                <div className="w-7 h-7 border border-border flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User size={12} className="text-muted-foreground" />
                </div>
              </div>
            ) : (
              <div className="relative group">
                <div className="flex items-center gap-2 mb-3 text-[11px] text-muted-foreground font-mono">
                  <div className="w-7 h-7 border border-border flex items-center justify-center">
                    <Bot size={12} />
                  </div>
                  <span>
                    {msg.phase === "agent" ? "specialist agent" : msg.phase === "intake" ? "gathering info" : "routing"}
                  </span>
                </div>
                <div className="text-[13px] font-mono markdown-result pl-10">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                </div>
                <div className="mt-3 pl-10 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => copyMessage(i, msg.content)}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono border border-border text-muted-foreground hover:text-white hover:border-white/40 transition-colors"
                  >
                    {copied === i ? <Check size={10} /> : <Copy size={10} />}
                    {copied === i ? "copied" : "copy"}
                  </button>
                  {msg.phase === "agent" && (
                    <button
                      onClick={() => downloadMessage(msg.content)}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono border border-border text-muted-foreground hover:text-white hover:border-white/40 transition-colors"
                    >
                      <Download size={10} />
                      download
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Loading */}
        {loading && (
          <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground font-mono animate-fade-in">
            <div className="w-7 h-7 border border-border flex items-center justify-center">
              <Loader2 size={12} className="animate-spin" />
            </div>
            <span>
              {phase === "routing" && "finding the right agent"}
              {phase === "intake" && "processing"}
              {phase === "agent" && "agents producing deliverable"}
            </span>
            <span className="flex gap-0.5 ml-1">
              <span className="typing-dot w-1 h-1 rounded-full bg-white" />
              <span className="typing-dot w-1 h-1 rounded-full bg-white" />
              <span className="typing-dot w-1 h-1 rounded-full bg-white" />
            </span>
          </div>
        )}

        {/* Refine actions — only in agent phase */}
        {!loading && isInAgentPhase && lastAssistantIdx >= 0 && messages[lastAssistantIdx]?.phase === "agent" && (
          <div className="pt-2 pl-10 animate-fade-in">
            <p className="text-[11px] text-muted-foreground font-mono mb-2.5">refine output</p>
            <div className="flex flex-wrap gap-1.5">
              {REFINE_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  onClick={() => sendMessage(action.prompt)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono border border-border text-muted-foreground hover:text-white hover:border-white/40 transition-colors"
                >
                  <RefreshCw size={9} />
                  {action.label.toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border p-4">
        <div className="flex items-end gap-3">
          <div className="flex-shrink-0 pt-2">
            <Terminal size={14} className="text-muted-foreground" />
          </div>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              phase === "agent"
                ? "ask follow-ups, refine, or request changes..."
                : phase === "intake"
                ? "answer the question above..."
                : "describe what you need..."
            }
            rows={1}
            disabled={loading}
            className="flex-1 bg-black text-[13px] font-mono text-white placeholder:text-muted-foreground/50 resize-none border-none outline-none disabled:opacity-50"
            style={{ minHeight: "2rem", maxHeight: "8rem" }}
            onInput={(e) => {
              const t = e.target as HTMLTextAreaElement;
              t.style.height = "auto";
              t.style.height = Math.min(t.scrollHeight, 128) + "px";
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="flex items-center justify-center w-8 h-8 border border-border text-white hover:bg-white hover:text-black disabled:opacity-20 transition-colors flex-shrink-0"
          >
            <Send size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
