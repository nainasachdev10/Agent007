"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/templates";
import { CATEGORY_ICONS } from "@/lib/icons";
import { LayoutDashboard, Clock, ChevronDown, ChevronRight, Trash2 } from "lucide-react";

interface SessionEntry {
  id: string;
  template_id: string;
  title: string;
  updated_at: string;
}

export default function Sidebar() {
  const pathname = usePathname();
  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetch("/api/sessions")
      .then((r) => r.json())
      .then((d) => setSessions(d.sessions || []))
      .catch(() => {});
  }, [pathname]);

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    return `${Math.floor(hrs / 24)}d`;
  }

  async function deleteSession(id: string) {
    await fetch("/api/sessions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: id }),
    });
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <aside className="w-60 min-h-screen border-r border-border flex flex-col bg-black">
      <div className="p-5 border-b border-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 border border-border flex items-center justify-center text-[11px] font-mono text-white font-bold">
            A/
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white leading-tight tracking-tight">
              Agent007
            </h1>
            <p className="text-[11px] text-muted-foreground leading-tight">
              marketing agents
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 text-[12px] overflow-y-auto">
        <Link
          href="/"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-sm transition-colors font-mono ${
            pathname === "/"
              ? "text-white bg-white/5 border-l-2 border-white"
              : "text-muted-foreground hover:text-white hover:bg-white/[0.03]"
          }`}
        >
          <LayoutDashboard size={14} />
          dashboard
        </Link>

        <div className="pt-4 pb-1.5 px-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
            agents
          </p>
        </div>

        {CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.id];
          return (
            <Link
              key={cat.id}
              href={`/category/${cat.id}`}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-sm transition-colors font-mono ${
                pathname === `/category/${cat.id}`
                  ? "text-white bg-white/5 border-l-2 border-white"
                  : "text-muted-foreground hover:text-white hover:bg-white/[0.03]"
              }`}
            >
              {Icon && <Icon size={14} />}
              {cat.label.toLowerCase()}
            </Link>
          );
        })}

        {sessions.length > 0 && (
          <>
            <div className="pt-5 pb-1.5 px-3">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-1.5 text-[10px] text-muted-foreground uppercase tracking-[0.2em] hover:text-white transition-colors w-full"
              >
                <Clock size={10} />
                history ({sessions.length})
                {showHistory ? <ChevronDown size={10} className="ml-auto" /> : <ChevronRight size={10} className="ml-auto" />}
              </button>
            </div>

            {showHistory &&
              sessions.slice(0, 20).map((s) => (
                <div
                  key={s.id}
                  className={`group flex items-center gap-1 px-3 py-1.5 rounded-sm transition-colors font-mono ${
                    pathname === `/session/${s.id}`
                      ? "text-white bg-white/5 border-l-2 border-white"
                      : "text-muted-foreground hover:text-white hover:bg-white/[0.03]"
                  }`}
                >
                  <Link
                    href={`/session/${s.id}`}
                    className="flex-1 min-w-0 flex flex-col"
                  >
                    <span className="truncate text-[11px]">{s.title.toLowerCase()}</span>
                    <span className="text-[9px] opacity-50">{timeAgo(s.updated_at)}</span>
                  </Link>
                  <button
                    onClick={(e) => { e.preventDefault(); deleteSession(s.id); }}
                    className="opacity-0 group-hover:opacity-50 hover:!opacity-100 transition-opacity"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-border">
        <p className="text-[10px] text-muted-foreground text-center font-mono opacity-40">
          powered by agency agents
        </p>
      </div>
    </aside>
  );
}
