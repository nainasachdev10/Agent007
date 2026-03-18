"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import AgentChat from "@/components/AgentChat";
import { ArrowLeft, Loader2 } from "lucide-react";

interface SessionData {
  id: string;
  template_id: string;
  title: string;
}

interface MessageData {
  role: "user" | "assistant" | "system";
  content: string;
}

export default function SessionPage() {
  const params = useParams();
  const sessionId = params.id as string;
  const [session, setSession] = useState<SessionData | null>(null);
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/sessions/${sessionId}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setSession(data.session);
        setMessages(data.messages || []);
      } catch {
        setSession(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen gap-2 text-[13px] font-mono text-muted-foreground">
        <Loader2 size={14} className="animate-spin" />
        loading session...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center h-screen font-mono gap-4">
        <p className="text-[13px] text-muted-foreground">session not found</p>
        <Link href="/" className="flex items-center gap-1.5 text-[12px] text-white hover:underline">
          <ArrowLeft size={12} />
          back to dashboard
        </Link>
      </div>
    );
  }

  const assistantMessages = messages.filter((m) => m.role !== "system");
  const lastAssistant = assistantMessages.filter((m) => m.role === "assistant").pop();
  const agents = messages.find((m) => m.role === "system")?.content.match(/=== Agent: (.*?) ===/g)?.map((m) => m.replace("=== Agent: ", "").replace(" ===", "") + ".mdc") || [];

  return (
    <div className="max-w-3xl mx-auto px-6 py-8 font-mono h-screen flex flex-col">
      <div className="flex items-center gap-2 text-[12px] text-muted-foreground mb-4">
        <Link href="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft size={12} />
          home
        </Link>
        <span>/</span>
        <span>history</span>
        <span>/</span>
        <span className="text-white">{session.title.toLowerCase()}</span>
      </div>

      <div className="flex-1 border border-border flex flex-col min-h-0">
        <div className="border-b border-border px-5 py-3 flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-white" />
          <span className="text-[12px] text-white">{session.title.toLowerCase()}</span>
          <span className="text-[11px] text-muted-foreground">resumed session</span>
        </div>
        <AgentChat
          sessionId={sessionId}
          initialAssistantMessage={lastAssistant?.content}
          agentNames={agents}
        />
      </div>
    </div>
  );
}
