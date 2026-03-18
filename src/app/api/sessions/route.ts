import { NextRequest, NextResponse } from "next/server";
import { createSession, listSessions, deleteSession, addMessage } from "@/lib/db";
import { getTemplate } from "@/lib/templates";
import { buildSystemPrompt } from "@/lib/agents";

export async function GET() {
  try {
    const sessions = listSessions();
    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("List sessions error:", error);
    return NextResponse.json({ error: "Failed to list sessions" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { templateId, formData } = await request.json();

    const template = getTemplate(templateId);
    if (!template) {
      return NextResponse.json({ error: `Unknown template: ${templateId}` }, { status: 400 });
    }

    const title = template.title;
    const session = createSession(templateId, title, formData);

    const systemPrompt = buildSystemPrompt(template.agents, template.outputInstructions, template.id);
    addMessage(session.id, "system", systemPrompt);

    const fieldSummary = template.fields
      .map((field) => {
        const value = formData[field.id];
        if (!value || (Array.isArray(value) && value.length === 0)) return null;
        const displayValue = Array.isArray(value) ? value.join(", ") : value;
        return `- **${field.label}**: ${displayValue}`;
      })
      .filter(Boolean)
      .join("\n");

    const initialPrompt = `Here is the client's context:\n\n${fieldSummary}\n\nPlease produce the full deliverable based on this information.`;
    addMessage(session.id, "user", initialPrompt);

    return NextResponse.json({ session, initialPrompt });
  } catch (error) {
    console.error("Create session error:", error);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { sessionId } = await request.json();
    deleteSession(sessionId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete session error:", error);
    return NextResponse.json({ error: "Failed to delete session" }, { status: 500 });
  }
}
