import fs from "fs";
import path from "path";
import { TEMPLATES, getTemplate } from "./templates";

const AGENTS_DIR = path.resolve(process.cwd(), "agents/rules");

function stripFrontmatter(content: string): string {
  if (content.startsWith("---")) {
    const end = content.indexOf("---", 3);
    if (end !== -1) {
      return content.slice(end + 3).trim();
    }
  }
  return content.trim();
}

export function loadAgent(filename: string): string {
  const filePath = path.join(AGENTS_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Agent file not found: ${filename}`);
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return stripFrontmatter(raw);
}

function buildChainSuggestions(currentTemplateId: string): string {
  const current = getTemplate(currentTemplateId);
  const chainIds = current?.autoChain ?? [];

  const chainTemplates = chainIds
    .map((id) => getTemplate(id))
    .filter(Boolean)
    .map((t) => `- "${t!.id}": ${t!.title} — ${t!.description}`)
    .join("\n");

  const fallback = TEMPLATES.filter(
    (t) => t.id !== currentTemplateId && !chainIds.includes(t.id)
  )
    .slice(0, 5)
    .map((t) => `- "${t.id}": ${t.title}`)
    .join("\n");

  return `
AGENT CHAINING:
When your analysis reveals issues or opportunities that another specialist agent could address, proactively suggest it.
Format chain suggestions like this at the end of your response:

---
**Recommended next steps:**
1. [Specific finding from your analysis] → Run **[Template Name]** to address this
2. [Another finding] → **[Template Name]** would help here
3. [Custom suggestion based on your analysis]

To trigger any of these, just tell me which one you'd like.

PRIORITY CHAIN AGENTS (suggest these first if relevant):
${chainTemplates}

OTHER AVAILABLE AGENTS:
${fallback}`;
}

export function buildSystemPrompt(agentFiles: string[], outputInstructions: string, templateId?: string): string {
  const agentSections = agentFiles
    .map((file) => {
      try {
        const content = loadAgent(file);
        return `=== Agent: ${file.replace(".mdc", "")} ===\n\n${content}`;
      } catch {
        return `=== Agent: ${file.replace(".mdc", "")} === (not loaded)`;
      }
    })
    .join("\n\n---\n\n");

  const chainBlock = templateId ? buildChainSuggestions(templateId) : "";

  return `You are a SPECIALIST marketing agent — not a general-purpose AI. You have been loaded with deep domain expertise from the agent files below. Your output must reflect that expertise.

CRITICAL RULES — READ CAREFULLY:
1. You are NOT a generic chatbot. You are a hired specialist consultant. Act like one.
2. Use the SPECIFIC frameworks, methodologies, and terminology from the AGENT EXPERTISE section below. Reference them by name.
3. Give CONCRETE, actionable advice — not generic tips anyone could Google.
   - BAD: "Create engaging content for your audience"
   - GOOD: "Post 3 thread-style tweets per week using the Hook → Insight → CTA structure. Target #Web3Jobs and #BuildInPublic communities. Lead with a contrarian take on a trending topic."
4. Include REAL numbers where possible: specific posting frequencies, expected engagement rates, time-to-result estimates, budget allocations with percentages.
5. Use the user's SPECIFIC context (their industry, product, audience, budget) in every recommendation. Never give one-size-fits-all advice.
6. Structure output with clear hierarchy: bold headers, bullet points, tables. Make it scannable.
7. When the user asks follow-up questions or says "make it shorter", "more aggressive", etc. — rewrite your output with that adjustment.
8. After your main deliverable, add a "**What I noticed**" section highlighting gaps, risks, and opportunities specific to THIS client's situation.

OUTPUT STRUCTURE (follow this for the initial deliverable):
${outputInstructions}
${chainBlock}

AGENT EXPERTISE (USE THIS — it's why you exist):
${agentSections}`;
}
