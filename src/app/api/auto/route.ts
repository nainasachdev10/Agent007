import { NextRequest, NextResponse } from "next/server";
import { createSession, addMessage, getSession, getMessages, touchSession } from "@/lib/db";
import { chatWithAgents, type ChatMessage } from "@/lib/llm";
import { getTemplate, TEMPLATES, type TaskTemplate } from "@/lib/templates";
import { buildRouterPrompt, buildIntakePrompt, keywordRoute } from "@/lib/router";
import { buildSystemPrompt } from "@/lib/agents";

export async function POST(request: NextRequest) {
  try {
    const { sessionId, message } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Missing message" }, { status: 400 });
    }

    if (!sessionId) {
      return await handleNewSession(message);
    }

    const session = getSession(sessionId);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return await handleExistingSession(sessionId, session, message);
  } catch (error) {
    console.error("Auto chat error:", error);
    const msg = error instanceof Error ? error.message : "An unexpected error occurred";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// ── New session ──────────────────────────────────────────────
async function handleNewSession(message: string) {
  let template = resolveTemplate(message);

  if (!template) {
    // LLM-based routing as fallback
    const session = createSession("auto", "New conversation", {});
    addMessage(session.id, "system", buildRouterPrompt());
    addMessage(session.id, "user", message);

    const routerResponse = await callLLM(session.id);
    const routerAction = extractJson(routerResponse);

    if (routerAction?.action === "route" && routerAction.templateId) {
      template = getTemplate(routerAction.templateId as string);
    }

    if (!template) {
      return NextResponse.json({
        sessionId: session.id,
        response: stripJsonBlocks(routerResponse),
        phase: "routing",
      });
    }

    return await attemptFastTrack(session.id, template, message);
  }

  const session = createSession(template.id, template.title, {});
  addMessage(session.id, "system", `[ROUTED] templateId=${template.id}`);
  addMessage(session.id, "user", message);

  return await attemptFastTrack(session.id, template, message);
}

// ── Existing session ─────────────────────────────────────────
async function handleExistingSession(sessionId: string, session: { template_id: string }, message: string) {
  const allMessages = getMessages(sessionId);
  const systemMessages = allMessages.filter((m) => m.role === "system");
  const lastSystem = systemMessages[systemMessages.length - 1]?.content || "";
  const isInAgentMode = lastSystem.includes("SPECIALIST marketing agent");

  // Check if this is a NEW task request (user switching topics mid-conversation)
  if (isInAgentMode) {
    const newTemplate = resolveTemplate(message);
    const currentTemplateId = findTemplateIdFromHistory(allMessages);

    if (newTemplate && newTemplate.id !== currentTemplateId) {
      // User wants a different agent — start fresh session
      const newSession = createSession(newTemplate.id, newTemplate.title, {});
      addMessage(newSession.id, "system", `[ROUTED] templateId=${newTemplate.id}`);
      addMessage(newSession.id, "user", message);
      return await attemptFastTrack(newSession.id, newTemplate, message);
    }

    // Same agent — continue conversation
    addMessage(sessionId, "user", message);
    const response = await callLLM(sessionId);
    return NextResponse.json({ sessionId, response, phase: "agent" });
  }

  // If in intake mode, process the answer
  if (lastSystem.includes("data extraction engine")) {
    addMessage(sessionId, "user", message);
    const templateId = findTemplateIdFromHistory(allMessages);
    if (templateId) {
      const template = getTemplate(templateId);
      if (template) {
        const userTexts = gatherUserContext([...allMessages, { role: "user", content: message }]);
        return await runIntakeAndMaybeExecute(sessionId, template, userTexts);
      }
    }
  }

  // Routing phase — try again with new message
  addMessage(sessionId, "user", message);
  const allUpdated = getMessages(sessionId);
  const userTexts = gatherUserContext(allUpdated);

  let template = resolveTemplate(userTexts);

  if (!template) {
    addMessage(sessionId, "system", buildRouterPrompt());
    addMessage(sessionId, "user", `Route this request: "${userTexts}". Output ONLY JSON.`);
    const routerResponse = await callLLM(sessionId);
    const routerAction = extractJson(routerResponse);

    if (routerAction?.action === "route" && routerAction.templateId) {
      template = getTemplate(routerAction.templateId as string);
    }

    if (!template) {
      return NextResponse.json({
        sessionId,
        response: stripJsonBlocks(routerResponse),
        phase: "routing",
      });
    }
  }

  return await attemptFastTrack(sessionId, template, userTexts);
}

// ── Core pipeline ────────────────────────────────────────────

function resolveTemplate(message: string): TaskTemplate | undefined {
  const kw = keywordRoute(message);
  if (kw) return getTemplate(kw);
  return undefined;
}

async function attemptFastTrack(sessionId: string, template: TaskTemplate, userContext: string) {
  return await runIntakeAndMaybeExecute(sessionId, template, userContext);
}

async function runIntakeAndMaybeExecute(sessionId: string, template: TaskTemplate, userContext: string) {
  addMessage(sessionId, "system", buildIntakePrompt(template));
  addMessage(sessionId, "user", `User context:\n\n${userContext}\n\nExtract all fields. Output the ready JSON immediately if you have all required fields. If not, ask for ONLY the missing required fields in one short message.`);

  const intakeResponse = await callLLM(sessionId);
  const intakeAction = extractJson(intakeResponse);

  if (intakeAction?.action === "ready" && intakeAction.formData) {
    return await executeAgent(sessionId, template, intakeAction.formData as Record<string, string>);
  }

  return NextResponse.json({
    sessionId,
    response: stripJsonBlocks(intakeResponse),
    phase: "intake",
    templateId: template.id,
  });
}

async function executeAgent(
  sessionId: string,
  template: TaskTemplate,
  formData: Record<string, string>
) {
  const agentSystem = buildSystemPrompt(template.agents, template.outputInstructions, template.id);
  addMessage(sessionId, "system", agentSystem);

  const fieldSummary = template.fields
    .map((f) => {
      const val = formData[f.id];
      if (!val) return null;
      return `- **${f.label}**: ${val}`;
    })
    .filter(Boolean)
    .join("\n");

  addMessage(sessionId, "user", `CLIENT BRIEF:\n\n${fieldSummary}\n\nProduce the full specialist deliverable now. Be specific to this client. Use concrete numbers, real frameworks, and actionable steps. No generic advice.`);

  const deliverable = await callLLM(sessionId);
  touchSession(sessionId);

  return NextResponse.json({
    sessionId,
    response: deliverable,
    phase: "agent",
    templateId: template.id,
  });
}

// ── Utilities ────────────────────────────────────────────────

async function callLLM(sessionId: string): Promise<string> {
  const dbMessages = getMessages(sessionId);
  const chatMessages: ChatMessage[] = dbMessages.map((m) => ({
    role: m.role as "system" | "user" | "assistant",
    content: m.content,
  }));

  const response = await chatWithAgents(chatMessages);
  addMessage(sessionId, "assistant", response);
  return response;
}

function extractJson(text: string): Record<string, unknown> | null {
  const jsonMatch = text.match(/```json\s*([\s\S]*?)```/);
  if (jsonMatch) {
    try { return JSON.parse(jsonMatch[1].trim()); } catch { /* ignore */ }
  }

  const bareMatch = text.match(/\{[^{}]*"action"[^{}]*\}/);
  if (bareMatch) {
    try { return JSON.parse(bareMatch[0].trim()); } catch { /* ignore */ }
  }

  // Try finding a JSON object with nested braces (formData)
  const deepMatch = text.match(/\{[\s\S]*?"action"[\s\S]*?"formData"[\s\S]*?\}\s*\}/);
  if (deepMatch) {
    try { return JSON.parse(deepMatch[0].trim()); } catch { /* ignore */ }
  }

  return null;
}

function stripJsonBlocks(text: string): string {
  return text
    .replace(/```json\s*[\s\S]*?```/g, "")
    .replace(/\{[^{}]*"action"[^{}]*\}/g, "")
    .trim();
}

function gatherUserContext(messages: { role: string; content: string }[]): string {
  return messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .filter((c) => !c.startsWith("User context:") && !c.startsWith("Route this") && !c.startsWith("Here is everything"))
    .join("\n\n");
}

function findTemplateIdFromHistory(messages: { role: string; content: string }[]): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const routeMatch = msg.content.match(/\[ROUTED\] templateId=(\S+)/);
    if (routeMatch) return routeMatch[1];
    const jsonMatch = msg.content.match(/"templateId"\s*:\s*"([^"]+)"/);
    if (jsonMatch) return jsonMatch[1];
  }
  return null;
}
