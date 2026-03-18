import { TEMPLATES, CATEGORIES, type TaskTemplate } from "./templates";

const TEMPLATE_INDEX = TEMPLATES.map((t) => ({
  id: t.id,
  title: t.title,
  description: t.description,
  category: t.category,
  keywords: [
    t.title.toLowerCase(),
    t.description.toLowerCase(),
    ...t.agents.map((a) => a.replace(".mdc", "").replace(/-/g, " ")),
    t.category.replace(/-/g, " "),
  ].join(" "),
}));

export function matchTemplates(query: string): TaskTemplate[] {
  const q = query.toLowerCase();
  const words = q.split(/\s+/).filter((w) => w.length > 2);

  const scored = TEMPLATE_INDEX.map((entry) => {
    let score = 0;
    for (const word of words) {
      if (entry.keywords.includes(word)) score += 2;
      if (entry.title.toLowerCase().includes(word)) score += 3;
      if (entry.description.toLowerCase().includes(word)) score += 1;
    }
    return { id: entry.id, score };
  })
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return scored
    .map((s) => TEMPLATES.find((t) => t.id === s.id)!)
    .filter(Boolean);
}

export function buildRouterPrompt(): string {
  const categoryGroups = CATEGORIES.map((cat) => {
    const templates = TEMPLATES.filter((t) => t.category === cat.id);
    const list = templates.map((t) => `  - "${t.id}": ${t.title}`).join("\n");
    return `${cat.label}:\n${list}`;
  }).join("\n\n");

  return `You are a routing engine. Given the user's request, pick the best template. You MUST respond with ONLY a JSON code block, nothing else.

AVAILABLE TEMPLATES:
${categoryGroups}

RULES:
- You MUST output a JSON code block. No other text before or after.
- Pick the single best-matching template.
- Format:
\`\`\`json
{"action": "route", "templateId": "the-template-id", "reason": "one sentence"}
\`\`\`
- If the request is completely unrelated to marketing/sales/growth, respond:
\`\`\`json
{"action": "clarify", "question": "I handle marketing tasks. Could you describe what marketing help you need?"}
\`\`\`
- NEVER have a conversation. NEVER ask follow-up questions about the request. Just pick the closest template.
- "twitter" or "X" → "twitter-strategy"
- "linkedin" → "linkedin-strategy"  
- "tiktok" → "tiktok-strategy"
- "instagram" → "instagram-strategy"
- "google ads" or "ppc" → "ppc-audit"
- "seo" → "seo-plan"
- "growth" → "growth-plan"
- "ads" or "ad copy" → "ad-creative"
- "outbound" or "cold email" → "outbound-strategy"`;
}

export function buildIntakePrompt(template: TaskTemplate): string {
  const fieldList = template.fields
    .map((f) => {
      const meta = [
        f.required ? "REQUIRED" : "optional",
        f.placeholder || "",
      ].filter(Boolean).join(" — ");
      return `- "${f.id}" (${f.label}): ${meta}`;
    })
    .join("\n");

  return `You are a data extraction engine for: "${template.title}"

TASK: Extract field values from the conversation history. The user has already described what they need. Fill in as many fields as possible from what they've said.

FIELDS:
${fieldList}

RULES:
1. Look at ALL previous user messages in the conversation to extract data.
2. If you can fill ALL required fields from existing context, immediately output:
\`\`\`json
{"action": "ready", "formData": {"field_id": "extracted value", ...}}
\`\`\`
3. If required fields are missing, ask for ONLY the missing required fields in ONE message. Be brief — just list what you need.
4. For optional fields with no data, use reasonable defaults or leave empty string "".
5. NEVER re-ask information the user already provided.
6. NEVER have a multi-turn conversation. Maximum 1 question, then go to ready.
7. When you output the ready JSON, include ALL fields (required + optional). Use "" for truly unknown optional fields.`;
}

export function keywordRoute(message: string): string | null {
  const q = message.toLowerCase();

  const rules: [RegExp, string][] = [
    [/\b(twitter|tweet|x strategy|grow on x)\b/i, "twitter-strategy"],
    [/\b(linkedin|linked in)\b/i, "linkedin-strategy"],
    [/\b(tiktok|tik tok)\b/i, "tiktok-strategy"],
    [/\b(instagram|insta|ig strategy)\b/i, "instagram-strategy"],
    [/\b(reddit)\b/i, "reddit-strategy"],
    [/\b(google ads|ppc|pay per click|adwords)\b/i, "ppc-audit"],
    [/\b(paid social|facebook ads|meta ads)\b/i, "paid-social-strategy"],
    [/\b(programmatic|display ads|gdn|dv360)\b/i, "programmatic-display"],
    [/\b(tracking|conversion tracking|tag manager|gtm)\b/i, "tracking-setup"],
    [/\b(seo|search engine|organic traffic|keyword)\b/i, "seo-plan"],
    [/\b(baidu|chinese seo)\b/i, "baidu-seo"],
    [/\b(content strategy|content marketing|editorial)\b/i, "content-strategy"],
    [/\b(podcast)\b/i, "podcast-plan"],
    [/\b(launch|product launch)\b/i, "social-launch"],
    [/\b(growth hack|growth strategy|growth plan|grow my)\b/i, "growth-plan"],
    [/\b(brand strategy|brand guideline|brand identity)\b/i, "brand-strategy"],
    [/\b(trend|market research|competitive intelligence)\b/i, "market-trends"],
    [/\b(healthcare|pharma|medical marketing)\b/i, "healthcare-compliance"],
    [/\b(outbound|cold email|prospecting)\b/i, "outbound-strategy"],
    [/\b(deal strategy|meddpicc|win plan)\b/i, "deal-strategy"],
    [/\b(proposal|rfp)\b/i, "proposal-builder"],
    [/\b(account strategy|account expansion|nrr|qbr)\b/i, "account-strategy"],
    [/\b(sales coach|rep development|call coaching)\b/i, "sales-coaching"],
    [/\b(sales report|sales data|sales metric)\b/i, "sales-reporting"],
    [/\b(analytics|dashboard|kpi|reporting)\b/i, "analytics-dashboard"],
    [/\b(a\/b test|experiment|split test)\b/i, "ab-testing"],
    [/\b(ad creative|ad copy|copywriting|hooks)\b/i, "ad-creative"],
    [/\b(ai image|image prompt|midjourney|dall-e)\b/i, "ai-images"],
    [/\b(e-?commerce|amazon|shopify|marketplace)\b/i, "ecommerce-strategy"],
    [/\b(xiaohongshu|小红书|red app)\b/i, "xiaohongshu-strategy"],
    [/\b(douyin|抖音)\b/i, "douyin-strategy"],
    [/\b(wechat|微信|weixin)\b/i, "wechat-strategy"],
    [/\b(mini program|小程序)\b/i, "wechat-mini-program"],
    [/\b(weibo|微博)\b/i, "weibo-strategy"],
    [/\b(bilibili|b站)\b/i, "bilibili-strategy"],
    [/\b(zhihu|知乎)\b/i, "zhihu-strategy"],
    [/\b(kuaishou|快手)\b/i, "kuaishou-strategy"],
    [/\b(china e-?commerce|taobao|tmall|pinduoduo|jd\.com)\b/i, "china-ecommerce"],
    [/\b(search query|negative keyword|match type)\b/i, "search-query-analysis"],
  ];

  for (const [pattern, templateId] of rules) {
    if (pattern.test(q)) return templateId;
  }

  return null;
}
