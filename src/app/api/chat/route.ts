import { NextRequest, NextResponse } from "next/server";
import { getSession, getMessages, addMessage } from "@/lib/db";
import { chatWithAgents, type ChatMessage } from "@/lib/llm";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, message } = await request.json();

    if (!sessionId || !message) {
      return NextResponse.json({ error: "Missing sessionId or message" }, { status: 400 });
    }

    const session = getSession(sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (message !== "__initial__") {
      addMessage(sessionId, "user", message);
    }

    const dbMessages = getMessages(sessionId);

    const chatMessages: ChatMessage[] = dbMessages.map((m) => ({
      role: m.role as "system" | "user" | "assistant",
      content: m.content,
    }));

    const response = await chatWithAgents(chatMessages);

    addMessage(sessionId, "assistant", response);

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Chat error:", error);
    const msg = error instanceof Error ? error.message : "An unexpected error occurred";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
